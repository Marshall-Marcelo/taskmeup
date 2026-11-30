import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NewTask } from '@taskmeup/shared';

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
