import type {
  Notification,
  Notification_DB,
  Message,
  Message_DB,
} from '@taskmeup/shared';

export function parseNotification(
  rawNotification: Notification_DB,
): Notification {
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

export function parseMessage(rawMessage: Message_DB): Message {
  const parsedMessage: Message = {
    messageId: rawMessage.message_id,
    conversationId: rawMessage.conversation_id,
    sender: rawMessage.sender,
    messageContent: rawMessage.message_content,
    createdAt: rawMessage.created_at,
    updatedAt: rawMessage.updated_at,
  };

  return parsedMessage;
}
