import { parseCookie } from 'cookie';
import type { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../configs/env.js';

export function authenticateSocket(
  socket: Socket,
  next: (err?: Error) => void,
) {
  try {
    const cookies = parseCookie(socket.request.headers.cookie ?? '');

    const accessToken = cookies.accessToken;

    if (!accessToken) {
      return next(new Error('Unauthorized'));
    }

    const payload = jwt.verify(accessToken, env.JWT_SECRET_ACCESS);

    if (typeof payload === 'string' || !payload.sub) {
      return next(new Error('Unauthorized'));
    }

    socket.data.userId = payload.sub;

    next();
  } catch {
    next(new Error('Unauthorized'));
  }
}
