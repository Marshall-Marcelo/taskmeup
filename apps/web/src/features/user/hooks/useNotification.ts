import { useQuery } from '@tanstack/react-query';

import { notificationService } from '@/features/user/service/notification';
import { queryKeys } from '@/lib/query-keys';

export function useGetNotifications() {
  return useQuery({
    queryKey: queryKeys.user.notifications(),
    queryFn: () => notificationService.getNotifications(),
  });
}
