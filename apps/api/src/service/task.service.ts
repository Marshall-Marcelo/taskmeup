import {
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
import { UnprocessableEntityError } from '@taskmeup/shared';
import {
  parseMultipleTask,
  parseUserTasksPerWorkspace,
} from '../utils/parse.js';

export async function createNewTask(newTask: NewTask, userId: string) {
  if (!newTask || !userId) {
    throw new UnprocessableEntityError('Incomplete data');
  }

  const taskId = v7();

  const isTaskCreated = await createTask(newTask, taskId, userId);

  return isTaskCreated;
}

export async function getTasksForWorkspace(workspaceId: string) {
  if (!workspaceId) {
    throw new UnprocessableEntityError('Incomplete data');
  }

  const workspaceTasks = await getTasksForWorkspace_repo(workspaceId);

  // const parsedWorkspaceTasks: Task[] = workspaceTasks.map((task) => ({
  //   taskId: task.task_id,
  //   taskName: task.task_name,
  //   taskDescription: task.task_description,
  //   workspaceId: task.workspace_id,
  //   createdBy: task.created_by,
  //   status: task.status,
  //   priority: task.priority,
  //   dueDate: task.due_date ?? null,
  //   createdAt: task.created_at,
  //   updatedAt: task.updated_at ?? null,
  //   members: task.members,
  //   taskCreator: task.taskCreator,
  // }));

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
