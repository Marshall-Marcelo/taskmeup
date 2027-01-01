import type { Request, Response, NextFunction } from 'express';
import {
  UnauthorizedError,
  type NewTask,
  type UpdateTask,
} from '@taskmeup/shared';
import {
  completeTask,
  deleteTask,
  createNewTask,
  getTasksAssignedToUser,
  getTasksForWorkspace,
  updateTask,
} from '../service/task.service.js';

export async function createNewTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const {
      workspaceId,
      taskName,
      taskDescription,
      status,
      priority,
      dueDate,
      members,
    } = req.body;
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Invalid Access');
    }

    const newTask: NewTask = {
      workspaceId,
      taskName,
      taskDescription,
      status,
      priority,
      dueDate,
      members,
    };

    await createNewTask(newTask, userId);

    res.status(201).json({ message: 'Task creation successful' });
  } catch (error) {
    next(error);
  }
}

export async function getTasksForWorkspaceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId } = req.params;

    if (!workspaceId || Array.isArray(workspaceId)) {
      throw new UnauthorizedError('Invalid Access');
    }

    const workspaceTasks = await getTasksForWorkspace(workspaceId);

    res.status(200).json(workspaceTasks);
  } catch (error) {
    next(error);
  }
}

export async function getTasksAssignedToUserController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    const userTasks = await getTasksAssignedToUser(userId);

    res.status(200).json(userTasks);
  } catch (error) {
    next(error);
  }
}

export async function updateTaskController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const {
      taskId,
      workspaceId,
      taskName,
      taskDescription,
      status,
      priority,
      dueDate,
      members,
    } = req.body;

    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Invalid Access');
    }

    const updatedTask: UpdateTask = {
      taskId,
      workspaceId,
      taskName,
      taskDescription,
      status,
      priority,
      dueDate,
      members,
    };

    await updateTask(updatedTask);

    res.status(201).json({ message: 'Task updated successfully' });
  } catch (error) {
    next(error);
  }
}

export async function completeTaskController(
  req: Request<{ workspaceId: string; taskId: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, taskId } = req.params;
    await completeTask(workspaceId, taskId);
    res.status(200).json({ message: 'Task completed successfully' });
  } catch (error) {
    next(error);
  }
}

export async function deleteTaskController(
  req: Request<{ workspaceId: string; taskId: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, taskId } = req.params;
    await deleteTask(workspaceId, taskId);
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
}
