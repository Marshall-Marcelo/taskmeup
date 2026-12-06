import { getIO } from '../../configs/socket.js';
import type { Notification } from '@taskmeup/shared';

export function sendNotification(userId: string, notification: Notification) {
  getIO().to(`user:${userId}`).emit('notification:new', notification);
}
