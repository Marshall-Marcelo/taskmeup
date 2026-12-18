import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import {
  createNewTaskController,
  getTasksAssignedToUserController,
  getTasksForWorkspaceController,
  updateTaskController,
} from '../controller/task.controller.js';
import { verifyAccessToken } from '../middleware/auth.middleware.js';
import {
  validateBody,
  validateWorkspaceId,
} from '../middleware/validate.middleware.js';
import { NewTaskSchema, UpdateTaskSchema } from '@taskmeup/shared';

const router: ExpressRouter = Router();

router.get('/list', verifyAccessToken, getTasksAssignedToUserController);

router.post(
  '/new',
  verifyAccessToken,
  validateWorkspaceId('body'),
  validateBody(NewTaskSchema),
  createNewTaskController,
);

router.put(
  '/edit',
  verifyAccessToken,
  validateWorkspaceId('body'),
  validateBody(UpdateTaskSchema),
  updateTaskController,
);

router.get(
  '/:workspaceId/tasks',
  verifyAccessToken,
  validateWorkspaceId('params'),
  getTasksForWorkspaceController,
);

export default router;
