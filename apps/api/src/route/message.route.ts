import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import { verifyAccessToken } from '../middleware/auth.middleware.js';
import {
  createDirectConversationController,
  getDirectConversationIdController,
  getUsersForSearchController,
  getConversationMessagesController,
  doesConversationExistController,
  isConversationMemberController,
  getConversationDetailsController,
} from '../controller/message.controller.js';

import {
  verifyConversationExistence,
  verifyConversationMembership,
  getConversationMessageStatus,
  getConversationMessageType,
} from '../middleware/message.middleware.js';

const router: ExpressRouter = Router();

// Static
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

// Specific
router.get(
  '/:conversationId/exist',
  verifyAccessToken,
  doesConversationExistController,
);
router.get(
  '/:conversationId/check',
  verifyAccessToken,
  isConversationMemberController,
);
router.get(
  '/:conversationId/detail',
  verifyAccessToken,
  verifyConversationExistence,
  verifyConversationMembership,
  getConversationMessageStatus,
  getConversationMessageType,
  getConversationDetailsController,
);

// Generic
router.get(
  '/:conversationId',
  verifyAccessToken,
  getConversationMessagesController,
);

export default router;
