import { getIO } from '../../configs/socket.js';
import type { Message } from '@taskmeup/shared';

export function sendMessage(
  conversationId: string,
  senderId: string,
  message: Message,
) {
  getIO()
    .to(`conversation:${conversationId}`)
    .except(`user:${senderId}`)
    .emit('message:new', message);
}
