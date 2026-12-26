import type { MessageResponse, NotificationResponse } from '@taskmeup/shared';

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

  async deleteAllNotifications(): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch('/notification/all', {
      method: 'DELETE',
    });

    return data;
  }

  async deleteNotification(notifications: string[]): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(
      '/notification/selected',
      {
        method: 'DELETE',
        body: JSON.stringify({ notifications }),
      },
    );

    return data;
  }
}

export const notificationService = new NotificationService();
