import { useQueryClient } from '@tanstack/react-query';
import type { Message } from '@taskmeup/shared';
import { useEffect } from 'react';

import { addMessageToCache } from '@/features/messaging';
import { socket } from '@/lib/socket';

export function useMessageSocket(conversationId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleNewMessage = (message: Message) => {
      addMessageToCache(queryClient, conversationId, message);
    };

    socket.on('message:new', handleNewMessage);

    return () => {
      socket.off('message:new', handleNewMessage);
    };
  }, [conversationId, queryClient]);
}
