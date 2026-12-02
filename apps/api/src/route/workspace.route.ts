import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import {
  createNewWorkspaceController,
  getWorkspaceDetailsController,
  getWorkspacesController,
  getWorkspaceMembersController,
  getWorkspaceRoleController,
  inviteUserToWorkspaceController,
} from '../controller/workspace.controller.js';
import { verifyAccessToken } from '../middleware/auth.middleware.js';
import {
  validateBody,
  validateWorkspaceId,
  validateRole,
} from '../middleware/validate.middleware.js';
import { InviteMemberSchema } from '@taskmeup/shared';

const router: ExpressRouter = Router();

// Static Routes
router.post('/new', verifyAccessToken, createNewWorkspaceController);
router.get('/list', verifyAccessToken, getWorkspacesController);

// Nested Resource Routes
router.get(
  '/:workspaceId/members',
  verifyAccessToken,
  validateWorkspaceId('params'),
  getWorkspaceMembersController,
);
router.get(
  '/:workspaceId/role',
  verifyAccessToken,
  validateWorkspaceId('params'),
  getWorkspaceRoleController,
);
router.post(
  '/:workspaceId/invite',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner', 'moderator']),
  validateBody(InviteMemberSchema),
  inviteUserToWorkspaceController,
);

// General Routes
router.get(
  '/:workspaceId',
  verifyAccessToken,
  validateWorkspaceId('params'),
  getWorkspaceDetailsController,
);

export default router;
