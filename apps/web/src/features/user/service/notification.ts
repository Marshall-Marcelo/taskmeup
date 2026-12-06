import type { Notification } from '@taskmeup/shared';

import { ApiService } from '@/lib/api';

class NotificationService extends ApiService {
  async getNotifications(): Promise<Notification[]> {
    const data: Notification[] = await this.handleFetch(`/notification/list`, {
      method: 'GET',
    });

    return data;
  }
}

export const notificationService = new NotificationService();
