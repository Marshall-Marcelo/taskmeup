import { env } from './configs/env.js';
import { corsOptions } from './configs/cors.js';
import express, { type Application } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { errorMiddleware } from './middleware/error.middleware.js';
import authRoutes from './route/auth.route.js';
import workspaceRoutes from './route/workspace.route.js';
import taskRoutes from './route/task.route.js';
import notificationRoutes from './route/notification.route.js';
import messageRoutes from './route/message.route.js';

export function buildApp(): Application {
  const app = express();
  app.use(env.IS_PRODUCTION ? morgan('tiny') : morgan('dev'));
  app.use(cors(corsOptions));

  app.use((req, res, next) => {
    const origin = req.get('Origin');
    const readOnly = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    if (
      !readOnly &&
      (origin !== undefined || env.COOKIE_SAME_SITE === 'none') &&
      origin !== env.CLIENT_URL
    ) {
      return res.status(403).json({ message: 'Invalid origin' });
    }
    next();
  });

  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'OK',
      message: 'Server is running',
      timestamp: new Date().toISOString(),
    });
  });

  app.use(express.json());
  app.use(cookieParser());

  // routes go here
  app.use('/auth', authRoutes);
  app.use('/task', taskRoutes);
  app.use('/workspace', workspaceRoutes);
  app.use('/notification', notificationRoutes);
  app.use('/message', messageRoutes);

  app.use(errorMiddleware);

  return app;
}
