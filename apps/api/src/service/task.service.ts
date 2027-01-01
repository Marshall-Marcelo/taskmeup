import {
  completeTask as completeTask_repo,
  deleteTask as deleteTask_repo,
  createTask,
  updateTask as updateTask_repo,
  getTasksForWorkspace as getTasksForWorkspace_repo,
  getTasksForUser,
} from '../repository/task.repository.js';
import type {
  NewTask,
  Task,
  TaskPriority,
  GroupedTasks,
  UpdateTask,
} from '@taskmeup/shared';
import { v7 } from 'uuid';
import {
  NotFoundError,
  ConflictError,
  UnprocessableEntityError,
} from '@taskmeup/shared';
import {
  parseMultipleTask,
  parseUserTasksPerWorkspace,
} from '../utils/parse.js';
import { getNotification } from '../repository/notification.repository.js';
import { sendNotification } from '../socket/handlers/notification.handler.js';
import { parseNotification } from '../utils/parse.js';

export async function createNewTask(newTask: NewTask, userId: string) {
  if (!newTask || !userId) {
    throw new UnprocessableEntityError('Incomplete data');
  }

  const taskId = v7();

  const createdNotifications = await createTask(newTask, taskId, userId);

  createdNotifications.forEach(async (notif) => {
    const notificationDetail = await getNotification(
      notif?.notification_id,
      notif?.user_id,
    );

    if (!notificationDetail) {
      throw new ConflictError('Error in notification retrieval');
    }

    const parsedNotification = parseNotification(notificationDetail);

    sendNotification(parsedNotification.userId, parsedNotification);
  });

  return true;
}

export async function getTasksForWorkspace(workspaceId: string) {
  if (!workspaceId) {
    throw new UnprocessableEntityError('Incomplete data');
  }

  const workspaceTasks = await getTasksForWorkspace_repo(workspaceId);

  const parsedWorkspaceTasks: Task[] = parseMultipleTask(workspaceTasks);

  const groupedWorkspaceTasks = parsedWorkspaceTasks.reduce<
    Record<TaskPriority, Task[]>
  >(
    (groups, task) => {
      if (task.status === 'completed') {
        groups.completed.push(task);
      } else {
        groups[task.priority].push(task);
      }
      return groups;
    },
    { high: [], medium: [], low: [], completed: [] },
  );

  const parsedGroupedWorkspaceTasks = Object.entries(groupedWorkspaceTasks);

  const formattedWorkspaceTasks: GroupedTasks[] =
    parsedGroupedWorkspaceTasks.map(([priority, tasks]) => ({
      priority: priority as TaskPriority,
      tasks,
    }));

  return formattedWorkspaceTasks;
}

export async function getTasksAssignedToUser(userId: string) {
  const userTasks = await getTasksForUser(userId);
  const parsedUserTasks = parseUserTasksPerWorkspace(userTasks);

  return parsedUserTasks;
}

export async function updateTask(updatedTask: UpdateTask) {
  const isTaskUpdated = await updateTask_repo(updatedTask);

  return isTaskUpdated;
}

export async function completeTask(workspaceId: string, taskId: string) {
  const affected = await completeTask_repo(workspaceId, taskId);
  if (!affected) throw new NotFoundError('Task not found');
}

export async function deleteTask(workspaceId: string, taskId: string) {
  const affected = await deleteTask_repo(workspaceId, taskId);
  if (!affected) throw new NotFoundError('Task not found');
}
