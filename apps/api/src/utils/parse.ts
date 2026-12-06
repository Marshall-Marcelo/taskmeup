import type { Notification, Notification_DB } from '@taskmeup/shared';

export function parseNotification(rawNotification: Notification_DB) {
  const parsedNotification: Notification = {
    notificationId: rawNotification.notification_id,
    userId: rawNotification.user_id,
    actor: rawNotification.actor,
    notificationType: rawNotification.notification_type,
    title: rawNotification.title,
    content: rawNotification.content,
    relatedEntityType: rawNotification.related_entity_type,
    relatedEntityId: rawNotification.related_entity_id,
    createdAt: rawNotification.created_at,
    readAt: rawNotification.read_at ?? null,
  };

  return parsedNotification;
}
