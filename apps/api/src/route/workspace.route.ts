import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import {
  createNewWorkspaceController,
  createNoticeController,
  getWorkspaceNoticesController,
  getWorkspaceDetailsController,
  getWorkspacesController,
  getWorkspaceMembersController,
  getWorkspacePendingInvitesController,
  cancelWorkspaceInviteController,
  inviteUserToWorkspaceController,
  getUserWorkspaceInvitesController,
  denyWorkspaceInviteController,
  acceptWorkspaceInviteController,
  verifyWorkspaceExistenceController,
  renameWorkspaceController,
  deleteWorkspaceController,
  setRoleToMemberController,
  setRoleToModeratorController,
  removeMemberController,
} from '../controller/workspace.controller.js';
import { verifyAccessToken } from '../middleware/auth.middleware.js';
import {
  validateBody,
  validateWorkspaceId,
  validateRole,
} from '../middleware/validate.middleware.js';
import { CreateNoticeSchema, InviteMemberSchema } from '@taskmeup/shared';

const router: ExpressRouter = Router();

// Static Routes
router.post('/new', verifyAccessToken, createNewWorkspaceController);
router.get('/list', verifyAccessToken, getWorkspacesController);
router.get('/invites', verifyAccessToken, getUserWorkspaceInvitesController);
router.patch('/decline', verifyAccessToken, denyWorkspaceInviteController);
router.post('/accept', verifyAccessToken, acceptWorkspaceInviteController);

// Nested Resource Routes
router.get(
  '/:workspaceId/notices',
  verifyAccessToken,
  validateWorkspaceId('params'),
  getWorkspaceNoticesController,
);
router.post(
  '/:workspaceId/notices',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner', 'moderator']),
  validateBody(CreateNoticeSchema),
  createNoticeController,
);
router.get(
  '/:workspaceId/check',
  verifyAccessToken,
  verifyWorkspaceExistenceController,
);
router.get(
  '/:workspaceId/members',
  verifyAccessToken,
  validateWorkspaceId('params'),
  getWorkspaceMembersController,
);
router.get(
  '/:workspaceId/pending-invites',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner', 'moderator']),
  getWorkspacePendingInvitesController,
);
router.delete(
  '/:workspaceId/pending-invites/:invitationId',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner', 'moderator']),
  cancelWorkspaceInviteController,
);

router.post(
  '/:workspaceId/invite',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner', 'moderator']),
  validateBody(InviteMemberSchema),
  inviteUserToWorkspaceController,
);
router.post(
  '/:workspaceId/rename',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner']),
  renameWorkspaceController,
);
router.delete(
  '/:workspaceId/delete',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner']),
  deleteWorkspaceController,
);
router.patch(
  '/:workspaceId/role-member',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner']),
  setRoleToMemberController,
);
router.patch(
  '/:workspaceId/role-moderator',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner']),
  setRoleToModeratorController,
);
router.delete(
  '/:workspaceId/remove-member',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner']),
  removeMemberController,
);

// General Routes
router.get(
  '/:workspaceId',
  verifyAccessToken,
  validateWorkspaceId('params'),
  getWorkspaceDetailsController,
);

export default router;
