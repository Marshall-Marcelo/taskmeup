import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import type { Notification, NotificationResponse } from '@taskmeup/shared';

import { queryKeys } from '@/lib/query-keys';

export function addNotificationToCache(
  notification: Notification,
  queryClient: QueryClient,
) {
  queryClient.setQueryData<InfiniteData<NotificationResponse>>(
    queryKeys.user.notifications(),
    (oldData) => {
      if (!oldData) return oldData;

      if (
        oldData.pages[0]?.data.some(
          (item) => item.notificationId === notification.notificationId,
        )
      ) {
        return oldData;
      }

      return {
        ...oldData,
        pages: oldData.pages.map((page, index) =>
          index === 0 ? { ...page, data: [...page.data, notification] } : page,
        ),
      };
    },
  );
}
