import { useQueryClient } from '@tanstack/react-query';
import type { Notification } from '@taskmeup/shared';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { queryKeys } from '@/lib/query-keys';
import { socket } from '@/lib/socket';

export function useNotificationSocket() {
  const queryClient = useQueryClient();
  useEffect(() => {
    function handleNotification(notification: Notification) {
      toast.success(notification.content);

      queryClient.invalidateQueries({ queryKey: queryKeys.user.invites() });
    }

    socket.on('notification:new', handleNotification);

    return () => {
      socket.off('notification:new', handleNotification);
    };
  }, [queryClient]);
}
