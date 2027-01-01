import type {
  GroupedTasks,
  MessageResponse,
  NewTask,
  UpdateTask,
  UserTask,
} from '@taskmeup/shared';

import { ApiService } from '@/lib/api';

class TaskService extends ApiService {
  async createNewTask(newTask: NewTask): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(`/task/new`, {
      method: 'POST',
      body: JSON.stringify({
        workspaceId: newTask.workspaceId,
        taskName: newTask.taskName,
        taskDescription: newTask.taskDescription,
        status: newTask.status,
        priority: newTask.priority,
        dueDate: newTask.dueDate,
        members: newTask.members,
      }),
    });

    return data;
  }

  async getWorkspaceTasks(workspaceId: string): Promise<GroupedTasks[]> {
    const data: GroupedTasks[] = await this.handleFetch(
      `/task/${workspaceId}/tasks`,
      {
        method: 'GET',
      },
    );
    return data;
  }

  async getUserTasks(): Promise<UserTask[]> {
    const data: UserTask[] = await this.handleFetch(`/task/list`, {
      method: 'GET',
    });

    return data;
  }

  async completeTask(
    workspaceId: string,
    taskId: string,
  ): Promise<MessageResponse> {
    return this.handleFetch(`/task/${workspaceId}/tasks/${taskId}/complete`, {
      method: 'PATCH',
    });
  }

  async deleteTask(
    workspaceId: string,
    taskId: string,
  ): Promise<MessageResponse> {
    return this.handleFetch(`/task/${workspaceId}/tasks/${taskId}`, {
      method: 'DELETE',
    });
  }

  async updateTask(updatedTask: UpdateTask): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(`/task/edit`, {
      method: 'PUT',
      body: JSON.stringify({
        taskId: updatedTask.taskId,
        workspaceId: updatedTask.workspaceId,
        taskName: updatedTask.taskName,
        taskDescription: updatedTask.taskDescription,
        status: updatedTask.status,
        priority: updatedTask.priority,
        dueDate: updatedTask.dueDate,
        members: updatedTask.members,
      }),
    });

    return data;
  }
}

export const taskService = new TaskService();
