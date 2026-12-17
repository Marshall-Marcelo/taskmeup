import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import type { ConversationResponse, Message } from '@taskmeup/shared';

import { queryKeys } from '@/lib/query-keys';

export function addMessageToCache(
  queryClient: QueryClient,
  conversationId: string,
  message: Message,
) {
  queryClient.setQueryData<InfiniteData<ConversationResponse>>(
    queryKeys.message.list(conversationId),
    (oldData) => {
      if (!oldData) return oldData;

      if (
        oldData.pages[0]?.data.some(
          (item) => item.messageId === message.messageId,
        )
      ) {
        return oldData;
      }

      return {
        ...oldData,
        pages: oldData.pages.map((page, index) =>
          index === 0 ? { ...page, data: [...page.data, message] } : page,
        ),
      };
    },
  );
}
