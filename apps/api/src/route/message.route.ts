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
  sendMessageController,
  getUserMessageRequestsController,
  acceptMessageRequestController,
  declineMessageRequestController,
  getUserConversationsDirectController,
  getUserConversationsGroupController,
} from '../controller/message.controller.js';

import {
  verifyMessageRequest,
  verifyConversationExistence,
  verifyConversationMembership,
  getConversationMessageStatus,
  getConversationMessageType,
} from '../middleware/message.middleware.js';

const router: ExpressRouter = Router();

// Static
router.get('/list', verifyAccessToken, getUsersForSearchController);
router.get('/requests', verifyAccessToken, getUserMessageRequestsController);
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
router.get(
  '/direct-conversations/:messageType',
  verifyAccessToken,
  getUserConversationsDirectController,
);
router.get(
  '/group-conversations',
  verifyAccessToken,
  getUserConversationsGroupController,
);

// Specific
router.get(
  '/:conversationId/exist',
  verifyAccessToken,
  verifyConversationExistence,
  doesConversationExistController,
);
router.get(
  '/:conversationId/check',
  verifyAccessToken,
  verifyConversationExistence,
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
router.post(
  '/:conversationId/send',
  verifyAccessToken,
  verifyConversationExistence,
  verifyMessageRequest,
  getConversationMessageStatus,
  sendMessageController,
);
router.patch(
  '/:conversationId/accept-request',
  verifyAccessToken,
  verifyConversationExistence,
  acceptMessageRequestController,
);
router.patch(
  '/:conversationId/decline-request',
  verifyAccessToken,
  verifyConversationExistence,
  declineMessageRequestController,
);

// Generic
router.get(
  '/:conversationId',
  verifyAccessToken,
  getConversationMessagesController,
);

export default router;
