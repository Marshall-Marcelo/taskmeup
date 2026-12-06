import { getUserNotifications as getUserNotifications_repo } from '../repository/notification.repository.js';
import { parseNotification } from '../utils/parse.js';

export async function getUserNotifications(userId: string) {
  const userNotifications = await getUserNotifications_repo(userId);

  return userNotifications.map((notification) =>
    parseNotification(notification),
  );
}
