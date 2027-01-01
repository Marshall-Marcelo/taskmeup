import { Server } from 'socket.io';
import type { Server as HttpServer } from 'node:http';
import { corsOptions } from './cors.js';
import { authenticateSocket } from '../socket/socket.middleware.js';

import type {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData,
} from '@taskmeup/shared';

type AppServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

let io: AppServer;

export function initializeSocket(httpServer: HttpServer) {
  io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
  >(httpServer, {
    cors: corsOptions,
    allowRequest: (req, callback) => {
      // Same-origin polling can omit Origin. WebSocket upgrades must match.
      const origin = req.headers.origin;
      const sameOriginPolling =
        origin === undefined &&
        !req.headers.upgrade &&
        req.headers['sec-fetch-site'] === 'same-origin';
      callback(null, origin === corsOptions.origin || sameOriginPolling);
    },
  });

  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log('User connected', socket.id);

    const userId = socket.data.userId;

    socket.join(`user:${userId}`);

    socket.on('conversation:join', (conversationId: string) => {
      socket.join(`conversation:${conversationId}`);
    });

    socket.on('conversation:leave', (conversationId: string) =>
      socket.leave(`conversation:${conversationId}`),
    );

    socket.on('disconnect', () => {
      console.log('User disconnected', socket.id);
    });
  });

  return io;
}

export function getIO() {
  if (!io) {
    throw new Error('Socket.IO has not been initialized');
  }

  return io;
}
