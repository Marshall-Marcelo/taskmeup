import { useQueryClient } from '@tanstack/react-query';
import type { Notification } from '@taskmeup/shared';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { addNotificationToCache } from '@/features/user';
import { queryKeys } from '@/lib/query-keys';
import { socket } from '@/lib/socket';

export function useNotificationSocket() {
  const queryClient = useQueryClient();
  useEffect(() => {
    function handleNotification(notification: Notification) {
      toast.success(notification.content);
      addNotificationToCache(notification, queryClient);
    }

    function refreshInvites() {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.invites() });
    }

    socket.on('notification:new', handleNotification);
    socket.on('workspace:invite-cancelled', refreshInvites);

    return () => {
      socket.off('notification:new', handleNotification);
      socket.off('workspace:invite-cancelled', refreshInvites);
    };
  }, [queryClient]);
}
