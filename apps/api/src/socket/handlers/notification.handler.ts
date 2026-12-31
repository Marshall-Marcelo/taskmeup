import { getIO } from '../../configs/socket.js';
import type { Notification } from '@taskmeup/shared';

export function notifyInviteCancellation(userId: string) {
  getIO().to(`user:${userId}`).emit('workspace:invite-cancelled');
}

export function notifyTaskAssignment(userId: string) {
  getIO().to(`user:${userId}`).emit('workspace:taskAssigned');
}

export function sendNotification(userId: string, notification: Notification) {
  getIO().to(`user:${userId}`).emit('notification:new', notification);
}
