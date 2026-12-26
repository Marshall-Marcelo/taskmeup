import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import { verifyAccessToken } from '../middleware/auth.middleware.js';
import {
  getUserNotificationsController,
  deleteNotificationController,
  deleteAllNotificationController,
} from '../controller/notification.controller.js';

const router: ExpressRouter = Router();

router.get('/list', verifyAccessToken, getUserNotificationsController);
router.delete('/all', verifyAccessToken, deleteAllNotificationController);
router.delete('/selected', verifyAccessToken, deleteNotificationController);

export default router;
