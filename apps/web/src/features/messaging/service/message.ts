import type { UserDisplayDetails } from '@taskmeup/shared';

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
}

export const messageService = new MessageService();
