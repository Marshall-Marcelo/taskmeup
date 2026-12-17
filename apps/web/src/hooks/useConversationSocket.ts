import { useEffect } from 'react';

import { socket } from '@/lib/socket';

export function useConversationSocket(conversationId: string) {
  useEffect(() => {
    const joinConversation = () => {
      console.log(`Joined ${conversationId}`);
      socket.emit('conversation:join', conversationId);
    };

    socket.on('connect', joinConversation);

    if (socket.connected) {
      joinConversation();
    }

    return () => {
      socket.off('connect', joinConversation);

      if (socket.connected) {
        socket.emit('conversation:leave', conversationId);
      }
    };
  }, [conversationId]);
}
