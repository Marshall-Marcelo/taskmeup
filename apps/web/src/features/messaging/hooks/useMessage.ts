import { useQuery } from '@tanstack/react-query';

import { messageService } from '@/features/messaging/service/message';
import { queryKeys } from '@/lib/query-keys';

export function useGetUsersForSearch(searchInput: string) {
  return useQuery({
    queryKey: queryKeys.message.searchUsers(searchInput),
    queryFn: () => messageService.getUsersForSearch(searchInput),
    enabled: searchInput.trim().length > 2,
  });
}

export function useGetDirectConversationId(partnerId: string) {
  return useQuery({
    queryKey: queryKeys.message.conversationKey(partnerId),
    queryFn: () => messageService.getDirectConversationId(partnerId),
  });
}
