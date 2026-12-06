import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import { verifyAccessToken } from '../middleware/auth.middleware.js';
import { getUserNotificationsController } from '../controller/notification.controller.js';

const router: ExpressRouter = Router();

router.get('/list', verifyAccessToken, getUserNotificationsController);

export default router;
