import { getUserNotifications as getUserNotifications_repo } from '../repository/notification.repository.js';
import { parseNotification } from '../utils/parse.js';
import type { NotificationResponse } from '@taskmeup/shared';

export async function getUserNotifications(
  userId: string,
  limit: number,
  cursor?: string,
) {
  const userNotifications = await getUserNotifications_repo(
    userId,
    limit + 1,
    cursor,
  );

  const hasMore = userNotifications.length > limit;

  const notifications = userNotifications
    .slice(0, limit)
    .map(parseNotification);

  const notificationResponse: NotificationResponse = {
    data: notifications,
    nextCursor: hasMore ? (notifications.at(-1)?.notificationId ?? null) : null,
  };

  return notificationResponse;
}
