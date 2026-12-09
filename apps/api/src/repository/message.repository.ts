import { pool } from '../configs/db.js';
import type { UserDisplayDetails } from '@taskmeup/shared';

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
