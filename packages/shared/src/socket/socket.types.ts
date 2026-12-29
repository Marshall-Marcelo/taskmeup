import type { Notification } from '../types/notification.js';
import type { Message } from '../types/message.js';

export interface ServerToClientEvents {
  'workspace:invite-cancelled': () => void;
  'notification:new': (notification: Notification) => void;
  'message:new': (message: Message) => void;
}

export interface ClientToServerEvents {
  'conversation:join': (conversationId: string) => void;
  'conversation:leave': (conversationId: string) => void;
  'conversation:typing': (conversationId: string, isTyping: boolean) => void;
}

export interface InterServerEvents {}

export interface SocketData {
  userId: string;
}
