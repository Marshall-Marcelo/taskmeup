import type { NewWorkspace } from '@taskmeup/shared';
import {
  createWorkspace,
  createNotice as createNotice_repo,
  getWorkspaceNotices as getWorkspaceNotices_repo,
  validateMembership,
  validateMemberRole,
  getWorkspaceDetails as getWorkspaceDetails_repo,
  getWorkspaces as getWorkspaces_repo,
  getWorkspaceMembers as getWorkspaceMembers_repo,
  getWorkspacePendingInvites as getWorkspacePendingInvites_repo,
  cancelWorkspaceInvite as cancelWorkspaceInvite_repo,
  inviteUser,
  getUserWorkspaceInvites as getUserWorkspaceInvites_repo,
  acceptWorkspaceInvite as acceptWorkspaceInvite_repo,
  denyWorkspaceInvite as denyWorkspaceInvite_repo,
  doesWorkspaceExist as doesWorkspaceExist_repo,
  deleteWorkspace as deleteWorkspace_repo,
  renameWorkspace as renameWorkspace_repo,
  setRoleToMember as setRoleToMember_repo,
  setRoleToModerator as setRoleToModerator_repo,
  removeMember as removeMember_repo,
} from '../repository/workspace.repository.js';
import { v7 } from 'uuid';
import {
  ConflictError,
  NotFoundError,
  UnprocessableEntityError,
} from '@taskmeup/shared';
import type {
  Workspace,
  WorkspaceList,
  WorkspaceMembers,
  WorkspaceInvite,
} from '@taskmeup/shared';
import { parseNotification, parsePendingMembers } from '../utils/parse.js';
import { getNotification } from '../repository/notification.repository.js';
import {
  notifyInviteCancellation,
  sendNotification,
} from '../socket/handlers/notification.handler.js';

export async function createNewWorkspace(
  workspaceName: string,
  userId: string,
) {
  if (!workspaceName || !userId) {
    throw new UnprocessableEntityError('Incomplete data');
  }

  const workspaceId = v7();

  const newWorkspace: NewWorkspace = {
    workspaceId,
    createdBy: userId,
    workspaceName,
  };

  const createdWorkspace = await createWorkspace(newWorkspace);

  const parsedCreatedWorkspace: WorkspaceList = {
    workspaceId: createdWorkspace.workspace_id,
    workspaceName: createdWorkspace.workspace_name,
  };

  return parsedCreatedWorkspace;
}

export async function verifyMembership(userId: string, workspaceId: string) {
  const isValidMember = await validateMembership(userId, workspaceId);

  return isValidMember;
}

export async function verifyWorkspaceRole(userId: string, workspaceId: string) {
  const isValidRole = await validateMemberRole(userId, workspaceId);

  return isValidRole;
}

export async function getWorkspaceDetails(workspaceId: string) {
  const workspace = await getWorkspaceDetails_repo(workspaceId);

  if (!workspace) {
    throw new NotFoundError('Workspace not found');
  }

  const parsedWorkspace: Workspace = {
    workspaceId: workspace.workspace_id,
    createdBy: workspace.created_by,
    workspaceName: workspace.workspace_name,
    createdAt: workspace.created_at,
    updatedAt: workspace.updated_at ?? null,
    isPrimary: workspace.is_primary,
  };

  return parsedWorkspace;
}

export async function getWorkspaces(userId: string) {
  const workspaces = await getWorkspaces_repo(userId);

  const parsedWorkspaces: WorkspaceList[] = workspaces.map((workspace) => ({
    workspaceId: workspace.workspace_id,
    workspaceName: workspace.workspace_name,
    role: workspace.role ?? null,
  }));

  return parsedWorkspaces;
}

export async function createNotice(
  userId: string,
  workspaceId: string,
  noticeContent: string,
) {
  const created = await createNotice_repo(userId, workspaceId, noticeContent, v7());
  if (!created) {
    throw new UnprocessableEntityError('Unable to create notice');
  }
}

export async function getWorkspaceNotices(workspaceId: string) {
  return getWorkspaceNotices_repo(workspaceId);
}

export async function getWorkspaceMembers(workspaceId: string) {
  const workspaceMembers = await getWorkspaceMembers_repo(workspaceId);

  const parsedWorkspaceMembers: WorkspaceMembers[] = workspaceMembers.map(
    (member) => ({
      userId: member.user_id,
      firstName: member.first_name,
      lastName: member.last_name,
      email: member.email,
      role: member.role,
    }),
  );

  return parsedWorkspaceMembers;
}

export async function getWorkspacePendingInvites(workspaceId: string) {
  const pendingInvites = await getWorkspacePendingInvites_repo(workspaceId);

  return parsePendingMembers(pendingInvites);
}

export async function cancelWorkspaceInvite(
  workspaceId: string,
  invitationId: string,
) {
  const userId = await cancelWorkspaceInvite_repo(workspaceId, invitationId);
  if (!userId) {
    throw new NotFoundError('Pending invitation not found');
  }
  notifyInviteCancellation(userId);
}

export async function inviteUserToWorkspace(
  userEmailOrIdInput: string,
  workspaceId: string,
  invitationId: string,
  inviterId: string,
) {
  const createdNotification = await inviteUser(
    userEmailOrIdInput,
    workspaceId,
    invitationId,
    inviterId,
  );

  if (!createdNotification) {
    throw new ConflictError('Error in notification creation');
  }

  const notificationDetails = await getNotification(
    createdNotification?.notification_id,
    createdNotification?.user_id,
  );

  if (!notificationDetails) {
    throw new ConflictError('Error in notification retrieval');
  }

  const parsedNotification = parseNotification(notificationDetails);

  sendNotification(parsedNotification.userId, parsedNotification);

  return true;
}

export async function getUserWorkspaceInvites(
  userId: string,
): Promise<WorkspaceInvite[]> {
  const workspaceInvites = await getUserWorkspaceInvites_repo(userId);

  return workspaceInvites.map((invite) => ({
    invitationId: invite.invitation_id,
    workspaceId: invite.workspace_id,
    createdAt: invite.created_at,
    status: invite.status,
    workspace: invite.workspace,
    invitedBy: invite.invitedBy,
  }));
}

export async function denyWorkspaceInvite(
  invitationId: string,
  userId: string,
) {
  const createdNotification = await denyWorkspaceInvite_repo(
    invitationId,
    userId,
  );

  if (!createdNotification) {
    throw new ConflictError('Error in notification creation');
  }

  const notificationDetails = await getNotification(
    createdNotification?.notification_id,
    createdNotification?.user_id,
  );

  if (!notificationDetails) {
    throw new ConflictError('Error in notification retrieval');
  }

  const parsedNotification = parseNotification(notificationDetails);

  sendNotification(parsedNotification.userId, parsedNotification);

  return;
}

export async function acceptWorkspaceInvite(
  invitationId: string,
  workspaceId: string,
  userId: string,
) {
  const createdNotification = await acceptWorkspaceInvite_repo(
    invitationId,
    workspaceId,
    userId,
  );

  if (!createdNotification) {
    throw new ConflictError('Error in notification creation');
  }

  const notificationDetails = await getNotification(
    createdNotification?.notification_id,
    createdNotification?.user_id,
  );

  if (!notificationDetails) {
    throw new ConflictError('Error in notification retrieval');
  }

  const parsedNotification = parseNotification(notificationDetails);

  sendNotification(parsedNotification.userId, parsedNotification);

  return;
}

export async function doesWorkspaceExist(workspaceId: string) {
  const isExist = await doesWorkspaceExist_repo(workspaceId);

  return isExist;
}

export async function renameWorkspace(
  workspaceId: string,
  workspaceName: string,
) {
  const isRenamed = await renameWorkspace_repo(workspaceName, workspaceId);

  return isRenamed;
}

export async function deleteWorkspace(workspaceId: string) {
  const isDeleted = await deleteWorkspace_repo(workspaceId);

  return isDeleted;
}

export async function setRoleToMember(workspaceId: string, userId: string) {
  const isUpdated = await setRoleToMember_repo(workspaceId, userId);

  return isUpdated;
}

export async function setRoleToModerator(workspaceId: string, userId: string) {
  const isUpdated = await setRoleToModerator_repo(workspaceId, userId);

  return isUpdated;
}

export async function removeMember(
  workspaceId: string,
  memberId: string,
  userId: string,
) {
  const createdNotification = await removeMember_repo(
    workspaceId,
    memberId,
    userId,
  );

  if (!createdNotification) {
    throw new ConflictError('Error in notification creation');
  }

  const notificationDetails = await getNotification(
    createdNotification?.notification_id,
    createdNotification?.user_id,
  );

  if (!notificationDetails) {
    throw new ConflictError('Error in notification retrieval');
  }

  const parsedNotification = parseNotification(notificationDetails);

  sendNotification(parsedNotification.userId, parsedNotification);
  return;
}
