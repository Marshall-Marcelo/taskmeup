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
}

export const messageService = new MessageService();
