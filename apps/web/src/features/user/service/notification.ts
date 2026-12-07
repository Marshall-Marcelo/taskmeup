import type { NotificationResponse } from '@taskmeup/shared';

import { ApiService } from '@/lib/api';

class NotificationService extends ApiService {
  async getNotificationsInfite(
    cursor: string | null,
  ): Promise<NotificationResponse> {
    const params = new URLSearchParams({
      limit: '5',
    });

    if (cursor) {
      params.set('cursor', cursor);
    }

    const data: NotificationResponse = await this.handleFetch(
      `/notification/list?${params.toString()}`,
      {
        method: 'GET',
      },
    );

    return data;
  }
}

export const notificationService = new NotificationService();
