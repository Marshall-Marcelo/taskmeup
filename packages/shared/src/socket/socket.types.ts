export interface ServerToClientEvents {
  'notification:new': (message: string) => void;
}

export interface ClientToServerEvents {}

export interface InterServerEvents {}

export interface SocketData {
  userId: string;
}
