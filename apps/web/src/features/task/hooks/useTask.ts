import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NewTask, UpdateTask } from '@taskmeup/shared';

import { taskService } from '@/features/task/service/task';
import { queryKeys } from '@/lib/query-keys';

export function useCreateNewTask(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newTask: NewTask) => taskService.createNewTask(newTask),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.task.list(workspaceId),
      });
    },
  });
}

export function useGetWorkspaceTasks(workspaceId: string, currentTab: string) {
  return useQuery({
    queryKey: queryKeys.task.list(workspaceId),
    queryFn: () => taskService.getWorkspaceTasks(workspaceId),
    enabled: currentTab === 'tasks',
  });
}

export function useGetAssignedTasks() {
  return useQuery({
    queryKey: queryKeys.user.tasks(),
    queryFn: () => taskService.getUserTasks(),
  });
}

export function useTaskAction(workspaceId: string, taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: 'complete' | 'delete') =>
      action === 'complete'
        ? taskService.completeTask(workspaceId, taskId)
        : taskService.deleteTask(workspaceId, taskId),
    onSuccess: (_, action) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.task.list(workspaceId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.user.tasks() });
      if (action === 'delete') {
        queryClient.invalidateQueries({
          queryKey: queryKeys.user.notifications(),
        });
      }
    },
  });
}

export function useUpdateSelectedTask(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (updatedTask: UpdateTask) =>
      taskService.updateTask(updatedTask),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.tasks() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.task.list(workspaceId),
      });
    },
  });
}
