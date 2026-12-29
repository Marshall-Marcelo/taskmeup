import type {
  ConversationDetails,
  ConversationListDirect,
  ConversationListGroup,
  ConversationResponse,
  // DirectConversation,
  // GroupConversation,
  Message,
  MessageRequest,
  MessageResponse,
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
  ): Promise<ConversationDetails> {
    const data: ConversationDetails = await this.handleFetch(
      `/message/${conversationId}/detail`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async sendMessage(
    conversationId: string,
    messageContent: string,
  ): Promise<Message> {
    const data: Message = await this.handleFetch(
      `/message/${conversationId}/send`,
      {
        method: 'POST',
        body: JSON.stringify({ messageContent }),
      },
    );

    return data;
  }

  async getMessageRequests(): Promise<MessageRequest[]> {
    const data: MessageRequest[] = await this.handleFetch(`/message/requests`, {
      method: 'GET',
    });

    return data;
  }

  async getUserConversationsDirect(
    messageType: string,
  ): Promise<ConversationListDirect[]> {
    const data: ConversationListDirect[] = await this.handleFetch(
      `/message/direct-conversations/${messageType}`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async getUserConversationsGroup(): Promise<ConversationListGroup[]> {
    const data: ConversationListGroup[] = await this.handleFetch(
      `/message/group-conversations`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async acceptMessageRequest(conversationId: string): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(
      `/message/${conversationId}/accept-request`,
      {
        method: 'PATCH',
      },
    );
    return data;
  }

  async declineMessageRequest(
    conversationId: string,
  ): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(
      `/message/${conversationId}/decline-request`,
      {
        method: 'PATCH',
      },
    );
    return data;
  }
}

export const messageService = new MessageService();
