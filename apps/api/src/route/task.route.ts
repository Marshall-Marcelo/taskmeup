import { validate } from 'uuid';
import { BadRequestError } from '@taskmeup/shared';
import { Router } from 'express';
import type { Router as ExpressRouter } from 'express';
import {
  completeTaskController,
  deleteTaskController,
  createNewTaskController,
  getTasksAssignedToUserController,
  getTasksForWorkspaceController,
  updateTaskController,
} from '../controller/task.controller.js';
import { verifyAccessToken } from '../middleware/auth.middleware.js';
import {
  validateBody,
  validateRole,
  validateWorkspaceId,
} from '../middleware/validate.middleware.js';
import { NewTaskSchema, UpdateTaskSchema } from '@taskmeup/shared';

const router: ExpressRouter = Router();

for (const param of ['workspaceId', 'taskId']) {
  router.param(param, (_req, _res, next, value) => {
    if (!validate(value))
      return next(new BadRequestError('Invalid task or workspace ID'));
    next();
  });
}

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

router.patch(
  '/:workspaceId/tasks/:taskId/complete',
  verifyAccessToken,
  validateWorkspaceId('params'),
  completeTaskController,
);

router.delete(
  '/:workspaceId/tasks/:taskId',
  verifyAccessToken,
  validateWorkspaceId('params'),
  validateRole(['owner', 'moderator']),
  deleteTaskController,
);

export default router;
