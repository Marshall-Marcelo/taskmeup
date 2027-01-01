import { pool } from '../configs/db.js';
import {
  type UserDisplayDetails,
  type Message_DB,
  NotFoundError,
  type DirectConversationPartial,
  type MessageRequest_DB,
  type ConversationListDirect,
  type ConversationListGroup,
} from '@taskmeup/shared';
import { createNotification } from './notification.repository.js';
import { getDisplayUserDetails } from './auth.repository.js';

export async function getUsersForSearch(
  searchInput: string,
  userId: string,
): Promise<UserDisplayDetails[]> {
  const result = await pool.query<UserDisplayDetails>(
    `SELECT 
      user_id AS "userId",
      first_name AS "firstName",
      last_name AS "lastName"
    FROM users
    WHERE CONCAT(first_name, ' ', last_name) ILIKE $1 AND user_id <> $2
    LIMIT 10`,
    [`%${searchInput}%`, userId],
  );

  return result.rows;
}

export async function getDirectConversationId(
  userId: string,
  partnerId: string,
) {
  const result = await pool.query(
    `SELECT cm.conversation_id
     FROM conversation_members cm
     INNER JOIN conversations c
        ON cm.conversation_id = c.conversation_id
     WHERE cm.user_id in ($1, $2) 
        AND c.conversation_type = 'direct'
     GROUP BY cm.conversation_id
     HAVING COUNT(DISTINCT cm.user_id) = 2;
    `,
    [userId, partnerId],
  );

  const conversationId = result.rows[0]?.conversation_id ?? null;

  return conversationId;
}

export async function createDirectConversation(
  userId: string,
  partnerId: string,
  conversationId: string,
) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO conversations(conversation_id, conversation_type)
       VALUES ($1, $2)
       RETURNING conversation_id`,
      [conversationId, 'direct'],
    );

    const createdConversationId = result.rows[0].conversation_id;
    const values: string[] = [];
    const params: string[] = [];

    values.push('($1, $2, NOW())');
    values.push('($3, $4, NOW())');
    params.push(conversationId, userId);
    params.push(conversationId, partnerId);

    await client.query(
      `INSERT INTO conversation_members(conversation_id, user_id, joined_at)
       VALUES ${values.join(', ')}`,
      params,
    );

    await client.query('COMMIT');
    return createdConversationId;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function doesMessageRequestExist(
  userId: string,
  conversationId: string,
) {
  const result = await pool.query(
    `SELECT status FROM message_requests
     WHERE (sender_id = $1 OR recipient_id = $1) AND conversation_id = $2
    `,
    [userId, conversationId],
  );

  return result.rows[0]?.status ?? null;
}

export async function createMessageRequest(
  requestId: string,
  senderId: string,
  recipientId: string,
  conversationId: string,
) {
  const result = await pool.query(
    `INSERT INTO message_requests(request_id, sender_id, recipient_id, conversation_id)
     VALUES ($1, $2, $3, $4)`,
    [requestId, senderId, recipientId, conversationId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function createMessage(
  messageId: string,
  conversationId: string,
  senderId: string,
  messageContent: string,
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO messages(
        message_id,
        conversation_id,
        sender_id,
        message_content
      )
      VALUES ($1, $2, $3, $4)`,
      [messageId, conversationId, senderId, messageContent],
    );

    await client.query(
      `UPDATE conversations
       SET updated_at = NOW()
       WHERE conversation_id = $1`,
      [conversationId],
    );

    await client.query('COMMIT');

    return (result.rowCount ?? 0) > 0;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function getSelectedMessage(
  messageId: string,
): Promise<Message_DB> {
  const result = await pool.query<Message_DB>(
    `SELECT
     m.message_id,
     m.conversation_id,
     m.message_content,
     m.created_at,
     m.updated_at,
     JSON_BUILD_OBJECT(
            'userId', u.user_id,
            'firstName', u.first_name,
            'lastName', u.last_name
     ) as sender
     FROM messages m
     INNER JOIN users u 
        ON u.user_id = m.sender_id
     WHERE m.message_id = $1`,
    [messageId],
  );

  if (!result.rows[0]) {
    throw new NotFoundError('Message not found');
  }

  return result.rows[0];
}

export async function getConversationMessages(
  conversationId: string,
  limit: number,
  cursor?: string,
): Promise<Message_DB[]> {
  const result = await pool.query<Message_DB>(
    `SELECT 
     m.message_id,
     m.conversation_id,
     m.message_content,
     m.created_at,
     m.updated_at,
     JSON_BUILD_OBJECT(
            'userId', u.user_id,
            'firstName', u.first_name,
            'lastName', u.last_name
     ) as sender
     FROM messages m
     INNER JOIN users u
        ON m.sender_id = u.user_id
     WHERE m.conversation_id = $1
       AND ($2::uuid IS NULL OR m.message_id < $2)
     ORDER BY m.created_at DESC
     LIMIT $3`,
    [conversationId, cursor ?? null, limit],
  );

  return result.rows;
}

export async function getConversationDetailsDirect(
  conversationId: string,
  userId: string,
) {
  const recipientResult = await pool.query(
    `SELECT user_id FROM conversation_members
     WHERE user_id <> $1 AND conversation_id = $2`,
    [userId, conversationId],
  );

  const recipientId = recipientResult.rows[0]?.user_id ?? null;

  if (!recipientId) {
    throw new NotFoundError('Recipient not found');
  }

  const recipientDetails = await pool.query<UserDisplayDetails>(
    `SELECT user_id AS "userId", first_name AS "firstName", last_name AS "lastName"
     FROM users WHERE user_id = $1`,
    [recipientId],
  );

  const conversationDetails = await pool.query<DirectConversationPartial>(
    `SELECT conversation_id AS "conversationId", conversation_type AS "conversationType"
     FROM conversations 
     WHERE conversation_id = $1`,
    [conversationId],
  );

  if (!recipientDetails.rows[0]) {
    throw new NotFoundError('Recipient details not found');
  }

  if (!conversationDetails.rows[0]) {
    throw new NotFoundError('Conversation not found');
  }

  return {
    recipient: recipientDetails.rows[0],
    conversation: conversationDetails.rows[0],
  };
}

export async function getConversationGroupName(conversationId: string) {
  const result = await pool.query(
    `SELECT conversation_name as "workspaceName" 
     FROM conversations
     WHERE conversation_id = $1`,
    [conversationId],
  );

  return result.rows[0].workspaceName;
}

export async function getMessageRequestStatus(conversationId: string) {
  const result = await pool.query(
    `SELECT status FROM message_requests
     WHERE conversation_id = $1`,
    [conversationId],
  );

  return result.rows[0]?.status ?? null;
}

export async function getMessageRequestRecipient(conversationId: string) {
  const result = await pool.query(
    `SELECT recipient_id FROM message_requests
     WHERE conversation_id = $1`,
    [conversationId],
  );

  return result.rows[0]?.recipient_id ?? null;
}

export async function getConversationType(conversationId: string) {
  const result = await pool.query(
    `SELECT conversation_type FROM conversations
     WHERE conversation_id = $1`,
    [conversationId],
  );

  return result.rows[0].conversation_type;
}

export async function isConversationMember(
  userId: string,
  conversationId: string,
) {
  const result = await pool.query(
    `SELECT 1 FROM conversation_members
     WHERE user_id = $1 AND conversation_id = $2`,
    [userId, conversationId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function doesConversationExist(conversationId: string) {
  const result = await pool.query(
    `SELECT 1 FROM conversations
     WHERE conversation_id = $1`,
    [conversationId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function getRecipient(senderId: string, conversationId: string) {
  const result = await pool.query(
    `SELECT user_id FROM conversation_members
     WHERE user_id <> $1 AND conversation_id = $2`,
    [senderId, conversationId],
  );

  return result.rows[0]?.user_id ?? null;
}

export async function getUserMessageRequests(
  userId: string,
): Promise<MessageRequest_DB[]> {
  const result = await pool.query<MessageRequest_DB>(
    `SELECT 
     mr.conversation_id,
     mr.created_at,
     mr.status,
     JSON_BUILD_OBJECT(
            'userId', u.user_id,
            'firstName', u.first_name,
            'lastName', u.last_name
     ) as sender
     FROM message_requests mr
     INNER JOIN users u
        ON u.user_id = mr.sender_id
     WHERE mr.recipient_id = $1 AND mr.status = 'pending'
     ORDER BY mr.created_at DESC`,
    [userId],
  );

  return result.rows;
}

export async function getUserConversationsGroup(
  userId: string,
): Promise<ConversationListGroup[]> {
  const result = await pool.query<ConversationListGroup>(
    `SELECT
     c.conversation_id as "conversationId",
     c.conversation_name as "workspaceName",
     c.updated_at as "updatedAt"
     FROM conversations c
     INNER JOIN conversation_members cm
        ON cm.conversation_id = c.conversation_id AND cm.user_id = $1
     WHERE c.conversation_type = 'group'`,
    [userId],
  );
  return result.rows;
}

export async function getUserConversationsDirect(
  userId: string,
  messageType: string,
): Promise<ConversationListDirect[]> {
  const condtion =
    messageType === 'direct'
      ? `(
          (mr.status = 'pending' AND sender_id = $1)
          OR
          (mr.status = 'accepted')
        )`
      : `(mr.status = 'denied' AND recipient_id = $1)`;
  const result = await pool.query<ConversationListDirect>(
    `SELECT
     c.conversation_id AS "conversationId",
     c.updated_at AS "updatedAt",
     JSON_BUILD_OBJECT(
          'userId', u.user_id,
          'firstName', u.first_name,
          'lastName', u.last_name
     ) AS recipient
     FROM conversations c
     INNER JOIN conversation_members cm
        ON c.conversation_id = cm.conversation_id AND cm.user_id = $1
     INNER JOIN message_requests mr
        ON c.conversation_id = mr.conversation_id
     INNER JOIN conversation_members other_cm
        ON c.conversation_id = other_cm.conversation_id AND other_cm.user_id <> $1
     INNER JOIN users u
        ON other_cm.user_id = u.user_id
     WHERE 
        c.conversation_type = 'direct'  
        AND ${condtion}
        ORDER BY c.updated_at DESC`,
    [userId],
  );

  return result.rows;
}

export async function acceptMessageRequest(conversationId: string) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const updateResult = await client.query(
      `UPDATE message_requests
       SET status = 'accepted'
       WHERE conversation_id = $1
       RETURNING sender_id, recipient_id, request_id`,
      [conversationId],
    );

    const returnedIds = updateResult.rows[0] ?? null;

    if (!returnedIds) {
      throw new NotFoundError('Message request does not exist');
    }

    const recipientDetails = await getDisplayUserDetails(
      returnedIds.recipient_id,
      client,
    );

    const notification = await createNotification(
      client,
      returnedIds.sender_id,
      returnedIds.recipient_id,
      'message_request',
      'Message Request Accepted',
      `${recipientDetails.firstName} ${recipientDetails.lastName} has accepted your message request`,
      'message_request',
      returnedIds.request_id,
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

export async function declineMessageRequest(conversationId: string) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const updateResult = await client.query(
      `UPDATE message_requests
       SET status = 'denied'
       WHERE conversation_id = $1 AND status = 'pending'
       RETURNING sender_id, recipient_id, request_id`,
      [conversationId],
    );

    const returnedIds = updateResult.rows[0] ?? null;

    if (!returnedIds) {
      throw new NotFoundError('Pending message request does not exist');
    }

    const recipientDetails = await getDisplayUserDetails(
      returnedIds.recipient_id,
      client,
    );

    const notification = await createNotification(
      client,
      returnedIds.sender_id,
      returnedIds.recipient_id,
      'message_request',
      'Message Request Declined',
      `${recipientDetails.firstName} ${recipientDetails.lastName} has declined your message request`,
      'message_request',
      returnedIds.request_id,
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
