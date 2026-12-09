import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import { verifyAccessToken } from '../middleware/auth.middleware.js';
import {
  createDirectConversationController,
  getDirectConversationIdController,
  getUsersForSearchController,
} from '../controller/message.controller.js';

const router: ExpressRouter = Router();

router.get('/list', verifyAccessToken, getUsersForSearchController);
router.post(
  '/create-direct',
  verifyAccessToken,
  createDirectConversationController,
);

router.get(
  '/get-conversationId/:partnerId',
  verifyAccessToken,
  getDirectConversationIdController,
);

export default router;
