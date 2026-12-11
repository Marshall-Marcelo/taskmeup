import type {
  ConversationResponse,
  DirectConversation,
  UserDisplayDetails,
} from '@taskmeup/shared';

import { ApiService } from '@/lib/api';

class MessageService extends ApiService {
  async getUsersForSearch(
    debouncedInput: string,
  ): Promise<UserDisplayDetails[]> {
    const params = new URLSearchParams({
      searchInput: debouncedInput,
    });

    const data: UserDisplayDetails[] = await this.handleFetch(
      `/message/list?${params.toString()}`,
      {
        method: 'GET',
      },
    );
    return data;
  }

  async getDirectConversationId(partnerId: string): Promise<string | null> {
    const data = await this.handleFetch<string | null>(
      `/message/get-conversationId/${partnerId}`,
      {
        method: 'GET',
      },
    );
    return data;
  }

  async createDirectConversation(partnerId: string): Promise<string> {
    const data: string = await this.handleFetch(`/message/create-direct`, {
      method: 'POST',
      body: JSON.stringify({ partnerId }),
    });
    return data;
  }

  async getConversationMessages(
    conversationId: string,
    cursor: string | null,
  ): Promise<ConversationResponse> {
    const params = new URLSearchParams({
      limit: '20',
    });

    if (cursor) {
      params.set('cursor', cursor);
    }

    const data: ConversationResponse = await this.handleFetch(
      `/message/${conversationId}?${params.toString()}`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async doesConversationExist(conversationId: string): Promise<boolean> {
    const data: boolean = await this.handleFetch(
      `/message/${conversationId}/exist`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async isConversationMember(conversationId: string): Promise<boolean> {
    const data: boolean = await this.handleFetch(
      `/message/${conversationId}/check`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async getConversationDetails(
    conversationId: string,
  ): Promise<DirectConversation> {
    const data: DirectConversation = await this.handleFetch(
      `/message/${conversationId}/detail`,
      {
        method: 'GET',
      },
    );

    return data;
  }
}

export const messageService = new MessageService();
