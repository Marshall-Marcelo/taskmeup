import { pool } from '../configs/db.js';
import type { PoolClient } from 'pg';
import { v7 } from 'uuid';
import type {
  NotificationType,
  RelatedEntityType,
  Notification_DB,
  CreatedNotification,
} from '@taskmeup/shared';

export async function createNotification(
  client: PoolClient,
  userId: string,
  actorId: string,
  notificationType: NotificationType,
  title: string,
  content: string,
  relatedEntityType: RelatedEntityType,
  relatedEntityId: string,
): Promise<CreatedNotification | undefined> {
  const notificationId = v7();
  const result = await client.query<CreatedNotification>(
    `INSERT INTO notifications
    (notification_id, 
    user_id, 
    actor_id, 
    notification_type, 
    title, 
    content, 
    related_entity_type, 
    related_entity_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING notification_id, user_id`,
    [
      notificationId,
      userId,
      actorId,
      notificationType,
      title,
      content,
      relatedEntityType,
      relatedEntityId,
    ],
  );

  return result.rows[0];
}

export async function getUserNotifications(
  userId: string,
  limit: number,
  cursor?: string,
): Promise<Notification_DB[]> {
  const result = await pool.query<Notification_DB>(
    `SELECT 
        n.*,
        JSON_BUILD_OBJECT(
            'userId', u.user_id,
            'firstName', u.first_name,
            'lastName', u.last_name
        ) as actor
     FROM notifications n
     LEFT JOIN users u
        ON u.user_id = n.actor_id
     WHERE n.user_id = $1
       AND ($2::uuid IS NULL OR n.notification_id < $2)
     ORDER BY n.notification_id DESC
     LIMIT $3`,
    [userId, cursor ?? null, limit],
  );

  return result.rows;
}

export async function getNotification(
  notificationId: string,
  userId: string,
): Promise<Notification_DB | undefined> {
  const result = await pool.query<Notification_DB>(
    `SELECT 
        n.*,
         JSON_BUILD_OBJECT(
            'userId', u.user_id,
            'firstName', u.first_name,
            'lastName', u.last_name
        ) as actor 
     FROM notifications n
     LEFT JOIN users u
        ON u.user_id = n.actor_id
     WHERE n.notification_id = $1 AND n.user_id = $2`,
    [notificationId, userId],
  );

  return result.rows[0];
}

export async function deleteNotification(
  notifications: string[],
  userId: string,
) {
  const result = await pool.query(
    `DELETE FROM notifications
     WHERE notification_id = ANY($1::uuid[]) AND user_id = $2`,
    [notifications, userId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function deleteAllNotification(userId: string) {
  const result = await pool.query(
    `DELETE FROM notifications
     WHERE user_id = $1`,
    [userId],
  );

  return (result.rowCount ?? 0) > 0;
}
