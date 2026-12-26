import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { notificationService } from '@/features/user/service/notification';
import { queryKeys } from '@/lib/query-keys';

export function useGetNotifications() {
  return useInfiniteQuery({
    queryKey: queryKeys.user.notifications(),

    queryFn: async ({ pageParam }) => {
      const result =
        await notificationService.getNotificationsInfite(pageParam);

      return result;
    },

    initialPageParam: '',

    getNextPageParam: (lastPage) => {
      return lastPage.nextCursor ?? undefined;
    },
  });
}

export function useDeleteAllNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationService.deleteAllNotifications(),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.user.notifications(),
      });
    },
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notifications: string[]) =>
      notificationService.deleteNotification(notifications),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.user.notifications(),
      });
    },
  });
}
