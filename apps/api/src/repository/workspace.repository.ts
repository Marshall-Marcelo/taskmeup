import { pool } from '../configs/db.js';
import type {
  NewWorkspace,
  PendingMember_DB,
  Workspace_DB,
  WorkspaceInvite_DB,
  WorkspaceList_DB,
  WorkspaceMembers_DB,
  WorkspaceNotice,
} from '@taskmeup/shared';
import { NotFoundError, ConflictError } from '@taskmeup/shared';
import { createNotification } from './notification.repository.js';
import { getDisplayUserDetails } from './auth.repository.js';
import { v7 } from 'uuid';

export async function createWorkspace(
  newWorkspace: NewWorkspace,
): Promise<WorkspaceList_DB> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const workspaceResult = await client.query(
      `INSERT INTO workspace(workspace_id, created_by, workspace_name) 
       VALUES ($1, $2, $3)
       RETURNING workspace_id, workspace_name`,
      [
        newWorkspace.workspaceId,
        newWorkspace.createdBy,
        newWorkspace.workspaceName,
      ],
    );

    const createdWorkspace: WorkspaceList_DB = workspaceResult.rows[0];

    await client.query(
      `INSERT INTO workspace_members(workspace_id, user_id, role)
       VALUES ($1, $2, $3)`,
      [createdWorkspace.workspace_id, newWorkspace.createdBy, 'owner'],
    );

    const conversationId = v7();

    await client.query(
      `INSERT INTO conversations(conversation_id, conversation_type, workspace_id, conversation_name, created_by)
       VALUES($1, $2, $3, $4, $5)`,
      [
        conversationId,
        'group',
        newWorkspace.workspaceId,
        newWorkspace.workspaceName,
        newWorkspace.createdBy,
      ],
    );

    await client.query(
      `INSERT INTO conversation_members(conversation_id, user_id, joined_at)
       VALUES($1, $2, NOW())`,
      [conversationId, newWorkspace.createdBy],
    );

    const requestId = v7();

    await client.query(
      `INSERT INTO message_requests(request_id, status, conversation_id)
       VALUES($1, $2, $3)`,
      [requestId, 'accepted', conversationId],
    );

    await client.query('COMMIT');

    return createdWorkspace ?? null;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function validateMembership(userId: string, workspaceId: string) {
  const result = await pool.query(
    `SELECT role FROM workspace_members
     WHERE workspace_id = $1 and user_id = $2`,
    [workspaceId, userId],
  );

  return result.rows[0]?.role ?? null;
}

export async function validateMemberRole(userId: string, workspaceId: string) {
  const result = await pool.query(
    `SELECT role FROM workspace_members
     WHERE workspace_id = $1 and user_id = $2`,
    [workspaceId, userId],
  );

  const role = result.rows[0].role;

  return role ?? null;
}

export async function getWorkspaceDetails(
  workspaceId: string,
): Promise<Workspace_DB | null> {
  const result = await pool.query<Workspace_DB>(
    `SELECT * FROM workspace
     WHERE workspace_id = $1`,
    [workspaceId],
  );

  return result.rows[0] ?? null;
}

export async function getWorkspaces(
  userId: string,
): Promise<WorkspaceList_DB[]> {
  const result = await pool.query<WorkspaceList_DB>(
    `SELECT w.workspace_id, w.workspace_name, wm.role
     FROM workspace_members wm
     INNER JOIN workspace w
     ON w.workspace_id = wm.workspace_id
     WHERE wm.user_id = $1
     ORDER BY w.is_primary DESC, w.created_at ASC`,
    [userId],
  );

  return result.rows;
}

export async function getWorkspaceMembers(
  workspaceId: string,
): Promise<WorkspaceMembers_DB[]> {
  const result = await pool.query<WorkspaceMembers_DB>(
    `SELECT u.user_id, u.first_name, u.last_name, u.email, wm.role FROM workspace_members wm
     INNER JOIN workspace w
     ON w.workspace_id = wm.workspace_id
     INNER JOIN users u
     ON u.user_id = wm.user_id
     WHERE w.workspace_id = $1
     ORDER BY
        CASE wm.role
          WHEN 'owner' THEN 1
          WHEN 'moderator' THEN 2
          WHEN 'member' THEN 3
        END ASC`,
    [workspaceId],
  );

  return result.rows;
}

export async function getWorkspacePendingInvites(
  workspaceId: string,
): Promise<PendingMember_DB[]> {
  const result = await pool.query<PendingMember_DB>(
    `SELECT
       wi.invitation_id,
       u.user_id,
       u.first_name,
       u.last_name,
       u.email,
       wi.created_at
     FROM users u
     INNER JOIN workspace_invitations wi
        ON wi.invited_user_id = u.user_id
     WHERE wi.workspace_id = $1 AND wi.status = 'pending'
     ORDER BY wi.created_at DESC`,
    [workspaceId],
  );

  return result.rows;
}

export async function cancelWorkspaceInvite(
  workspaceId: string,
  invitationId: string,
) {
  const result = await pool.query<{ invited_user_id: string }>(
    `WITH cancelled AS (
       DELETE FROM workspace_invitations
       WHERE workspace_id = $1 AND invitation_id = $2 AND status = 'pending'
       RETURNING invitation_id, invited_user_id
     ), removed_notifications AS (
       DELETE FROM notifications n USING cancelled c
       WHERE n.related_entity_type = 'workspace_invitation'
         AND n.related_entity_id = c.invitation_id
         AND n.user_id = c.invited_user_id
     )
     SELECT invited_user_id FROM cancelled`,
    [workspaceId, invitationId],
  );

  return result.rows[0]?.invited_user_id;
}

export async function inviteUser(
  userEmailOrIdInput: string,
  workspaceId: string,
  invitationId: string,
  inviterId: string,
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userResult = await client.query(
      `SELECT user_id FROM users
       WHERE user_id::text = $1 OR email = $1`,
      [userEmailOrIdInput],
    );

    if (userResult.rows.length === 0) {
      throw new NotFoundError('User does not exist');
    }

    const invitedUserId = userResult.rows[0].user_id;

    if (invitedUserId === inviterId) {
      throw new ConflictError('You cannot invite yourself!');
    }

    const memberCheck = await client.query(
      `SELECT 1 FROM workspace_members
       WHERE user_id = $1 AND workspace_id = $2`,
      [invitedUserId, workspaceId],
    );

    if ((memberCheck.rowCount ?? 0) > 0) {
      throw new ConflictError('User is already a member');
    }

    const doesInviteExist = await client.query(
      `SELECT 1 FROM workspace_invitations
       WHERE workspace_id = $1 AND invited_user_id = $2 AND status != 'denied'`,
      [workspaceId, invitedUserId],
    );

    if ((doesInviteExist.rowCount ?? 0) > 0) {
      throw new ConflictError('Invite already exists');
    }

    await client.query(
      `INSERT INTO workspace_invitations(invitation_id, workspace_id, invited_user_id, invited_by)
       VALUES($1, $2, $3, $4)`,
      [invitationId, workspaceId, invitedUserId, inviterId],
    );

    const inviterDetails = await getDisplayUserDetails(inviterId, client);

    if (!inviterDetails) {
      throw new ConflictError('Error in getting inviter');
    }

    const notification = await createNotification(
      client,
      invitedUserId,
      inviterDetails.userId,
      'workspace_invitation',
      'Workspace Invitation',
      `You have received a workspace invitation from ${inviterDetails.firstName} ${inviterDetails.lastName}`,
      'workspace_invitation',
      invitationId,
    );

    await client.query('COMMIT');
    return notification;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function getUserWorkspaceInvites(
  userId: string,
): Promise<WorkspaceInvite_DB[]> {
  const result = await pool.query<WorkspaceInvite_DB>(
    `SELECT wi.invitation_id, w.workspace_id, wi.status, wi.created_at,
          JSON_BUILD_OBJECT(
            'userId', u.user_id,
            'firstName', u.first_name,
            'lastName', u.last_name
          ) as "invitedBy",
          JSON_BUILD_OBJECT(
            'workspaceId', w.workspace_id,
            'workspaceName', w.workspace_name
          ) as "workspace"
        FROM workspace_invitations wi
        LEFT JOIN workspace w
          ON w.workspace_id = wi.workspace_id
        LEFT JOIN users u
          ON wi.invited_by = u.user_id
        WHERE wi.invited_user_id = $1 AND wi.status = 'pending'
        ORDER BY wi.created_at ASC;
      `,
    [userId],
  );

  return result.rows;
}

export async function denyWorkspaceInvite(
  invitationId: string,
  userId: string,
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const actorFetch = await client.query(
      `UPDATE workspace_invitations SET status = 'denied'
       WHERE invitation_id = $1 AND invited_user_id = $2 AND status = 'pending'
       RETURNING invited_by`,
      [invitationId, userId],
    );
    if (!actorFetch.rowCount) {
      throw new ConflictError('Invitation is no longer pending');
    }

    const actorId = actorFetch.rows[0]?.invited_by;

    const userDetails = await getDisplayUserDetails(userId, client);

    const notification = await createNotification(
      client,
      actorId,
      userId,
      'workspace_invitation',
      'Workspace Invitation Declined',
      `${userDetails.firstName} has declined the workspace invitation`,
      'workspace_invitation',
      invitationId,
    );

    await client.query('COMMIT');

    return notification;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function acceptWorkspaceInvite(
  invitationId: string,
  workspaceId: string,
  userId: string,
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const actorFetch = await client.query(
      `UPDATE workspace_invitations SET status = 'accepted'
       WHERE invitation_id = $1 AND workspace_id = $2
         AND invited_user_id = $3 AND status = 'pending'
       RETURNING invited_by`,
      [invitationId, workspaceId, userId],
    );
    if (!actorFetch.rowCount) {
      throw new ConflictError('Invitation is no longer pending');
    }

    await client.query(
      `INSERT INTO workspace_members(workspace_id, user_id)
       VALUES($1, $2)`,
      [workspaceId, userId],
    );

    const groupConversationFetch = await client.query(
      `SELECT conversation_id FROM conversations
       WHERE workspace_id = $1`,
      [workspaceId],
    );

    const conversationId = groupConversationFetch.rows[0]?.conversation_id;

    await client.query(
      `INSERT INTO conversation_members(conversation_id, user_id, joined_at)
       VALUES ($1, $2, NOW())`,
      [conversationId, userId],
    );

    const actorId = actorFetch.rows[0]?.invited_by;

    const userDetails = await getDisplayUserDetails(userId, client);

    const notification = await createNotification(
      client,
      actorId,
      userId,
      'workspace_invitation',
      'Workspace Invitation Accepted',
      `${userDetails.firstName} has accepted the workspace invitation`,
      'workspace_invitation',
      invitationId,
    );

    await client.query('COMMIT');
    return notification;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function doesWorkspaceExist(workspaceId: string) {
  const result = await pool.query(
    `SELECT 1 FROM workspace
     WHERE workspace_id = $1`,
    [workspaceId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function deleteWorkspace(workspaceId: string) {
  const result = await pool.query(
    `DELETE FROM workspace
     WHERE workspace_id = $1 AND is_primary = FALSE`,
    [workspaceId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function renameWorkspace(
  workspaceName: string,
  workspaceId: string,
) {
  const result = await pool.query(
    `UPDATE workspace
     SET workspace_name = $1
     WHERE workspace_id = $2`,
    [workspaceName, workspaceId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function setRoleToModerator(workspaceId: string, userId: string) {
  const result = await pool.query(
    `UPDATE workspace_members
     SET role = 'moderator'
     WHERE workspace_id = $1 AND user_id = $2`,
    [workspaceId, userId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function setRoleToMember(workspaceId: string, userId: string) {
  const result = await pool.query(
    `UPDATE workspace_members
     SET role = 'member'
     WHERE workspace_id = $1 AND user_id = $2`,
    [workspaceId, userId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function removeMember(
  workspaceId: string,
  memberId: string,
  userId: string,
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await client.query(
      `DELETE FROM workspace_members
      WHERE workspace_id = $1 AND user_id = $2`,
      [workspaceId, memberId],
    );

    await client.query(
      `UPDATE workspace_invitations
       SET status = 'denied'
       WHERE workspace_id = $1 AND invited_user_id = $2`,
      [workspaceId, memberId],
    );

    const groupConversationFetch = await client.query(
      `SELECT conversation_id FROM conversations
       WHERE workspace_id = $1`,
      [workspaceId],
    );

    const conversationId = groupConversationFetch.rows[0]?.conversation_id;

    await client.query(
      `DELETE FROM conversation_members
       WHERE conversation_id = $1 AND user_id = $2`,
      [conversationId, memberId],
    );

    const workspaceDetail = await client.query(
      `SELECT workspace_name FROM workspace
       WHERE workspace_id = $1`,
      [workspaceId],
    );

    const workspaceName = workspaceDetail.rows[0]?.workspace_name;

    if (!workspaceName) {
      throw new ConflictError('Workspace Error');
    }

    const notification = await createNotification(
      client,
      memberId,
      userId,
      'workspace_invitation',
      'Removal from Workspace',
      `You have been removed from ${workspaceName}`,
      'workspace',
      workspaceId,
    );

    await client.query('COMMIT');
    return notification;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function createNotice(
  userId: string,
  workspaceId: string,
  noticeContent: string,
  noticeId: string,
) {
  const result = await pool.query(
    `INSERT INTO workspace_notices(notice_id, workspace_id, created_by, notice_content)
     VALUES ($1, $2, $3, $4)`,
    [noticeId, workspaceId, userId, noticeContent],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function getWorkspaceNotices(
  workspaceId: string,
): Promise<WorkspaceNotice[]> {
  const result = await pool.query<WorkspaceNotice>(
    `SELECT
       wn.notice_id AS "noticeId",
       wn.workspace_id AS "workspaceId",
       JSON_BUILD_OBJECT(
         'userId', u.user_id,
         'firstName', u.first_name,
         'lastName', u.last_name
       ) AS "createdBy",
       wn.notice_content AS "noticeContent",
       wn.created_at AS "createdAt",
       wn.updated_at AS "updatedAt"
     FROM workspace_notices wn
     INNER JOIN users u ON u.user_id = wn.created_by
     WHERE wn.workspace_id = $1
     ORDER BY wn.created_at DESC, wn.notice_id DESC`,
    [workspaceId],
  );

  return result.rows;
}
