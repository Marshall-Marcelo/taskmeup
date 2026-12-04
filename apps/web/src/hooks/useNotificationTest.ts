import { useEffect } from 'react';

import { socket } from '@/lib/socket';

export function useNotificationSocket() {
  useEffect(() => {
    function handleNotification(message: string) {
      alert(message);
    }

    socket.on('notification:new', handleNotification);

    return () => {
      socket.off('notification:new', handleNotification);
    };
  }, []);
}
