import { useInfiniteQuery } from '@tanstack/react-query';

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
