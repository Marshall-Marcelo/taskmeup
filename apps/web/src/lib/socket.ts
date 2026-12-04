import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from '@taskmeup/shared';
import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';

import { refreshAccessToken } from '@/lib/auth-refresh';

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
  import.meta.env.VITE_API_URL,
  {
    autoConnect: false,
    withCredentials: true,
  },
);

socket.on('connect', () => {
  console.log('Connected to Socket.IO server:', socket.id);
});

let isRefreshing = false;

socket.on('connect_error', async (error) => {
  if (error.message !== 'Unauthorized') {
    console.error('Socket connection error:', error.message);
    return;
  }

  if (isRefreshing) return;

  isRefreshing = true;

  try {
    await refreshAccessToken();
    socket.connect();
  } catch (error) {
    console.error('Session expired', error);
    socket.disconnect();
  } finally {
    isRefreshing = false;
  }
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected from Socket.IO server:', reason);
});
