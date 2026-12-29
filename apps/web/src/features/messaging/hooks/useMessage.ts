import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { addMessageToCache } from '@/features/messaging/helper/message.utils';
import { messageService } from '@/features/messaging/service/message';
import { queryKeys } from '@/lib/query-keys';

export function useGetUsersForSearch(searchInput: string) {
  return useQuery({
    queryKey: queryKeys.message.searchUsers(searchInput),
    queryFn: () => messageService.getUsersForSearch(searchInput),
    enabled: searchInput.trim().length > 2,
  });
}

export function useGetConversationDetails(conversationId: string) {
  return useQuery({
    queryKey: queryKeys.message.conversationDetails(conversationId),
    queryFn: () => messageService.getConversationDetails(conversationId),
  });
}

export function useGetConversationMessages(conversationId: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.message.list(conversationId),

    queryFn: async ({ pageParam }) => {
      const result = await messageService.getConversationMessages(
        conversationId,
        pageParam,
      );

      return result;
    },

    initialPageParam: '',

    getNextPageParam: (lastPage) => {
      return lastPage.nextCursor ?? undefined;
    },
  });
}

export function useSendConversationMessage(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (messageContent: string) =>
      messageService.sendMessage(conversationId, messageContent),
    onSuccess: (message) => {
      addMessageToCache(queryClient, conversationId, message);
    },
  });
}

export function useGetMessageRequests() {
  return useQuery({
    queryKey: queryKeys.user.requests(),
    queryFn: () => messageService.getMessageRequests(),
  });
}

export function useGetDirectConversations(activeTab: string) {
  return useQuery({
    queryKey: queryKeys.user.directConversations(activeTab),
    queryFn: () => messageService.getUserConversationsDirect(activeTab),
    enabled: activeTab === 'direct' || activeTab === 'declined',
  });
}

export function useGetGroupConversations(activeTab: string) {
  return useQuery({
    queryKey: queryKeys.user.groupConversations(),
    queryFn: () => messageService.getUserConversationsGroup(),
    enabled: activeTab === 'group',
  });
}

export function useAcceptMessageRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) =>
      messageService.acceptMessageRequest(conversationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.requests() });
    },
  });
}

export function useDeclineMessageRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) =>
      messageService.declineMessageRequest(conversationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.requests() });
    },
  });
}
