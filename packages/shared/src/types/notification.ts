import type { UserDisplayDetails } from './user.js';
import type { PaginatedResponse } from './data.js';

export type NotificationType =
  | 'private_message'
  | 'group_message'
  | 'message_request'
  | 'workspace_invitation'
  | 'task_assigned';

export type RelatedEntityType =
  | 'task'
  | 'message'
  | 'workspace'
  | 'message_request'
  | 'workspace_invitation';

export interface Notification_DB {
  notification_id: string;
  user_id: string;
  actor: UserDisplayDetails;
  notification_type: NotificationType;
  title: string;
  content: string;
  related_entity_type: RelatedEntityType;
  related_entity_id: string;
  created_at: string;
  read_at: string | null;
}

export interface Notification {
  notificationId: string;
  userId: string;
  actor: UserDisplayDetails;
  notificationType: NotificationType;
  title: string;
  content: string;
  relatedEntityType: RelatedEntityType;
  relatedEntityId: string;
  createdAt: string;
  readAt: string | null;
}

export interface CreatedNotification {
  notification_id: string;
  user_id: string;
}

export type NotificationCursor = string | null;

export type NotificationResponse = PaginatedResponse<
  Notification,
  NotificationCursor
>;
