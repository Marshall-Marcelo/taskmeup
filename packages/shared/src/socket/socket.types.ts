import type { Notification } from '../types/notification.js';

export interface ServerToClientEvents {
  'notification:new': (notification: Notification) => void;
}

export interface ClientToServerEvents {}

export interface InterServerEvents {}

export interface SocketData {
  userId: string;
}
