import type { Request, Response, NextFunction } from 'express';
import { getUserNotifications } from '../service/notification.service.js';
import { UnauthorizedError } from '@taskmeup/shared';

export async function getUserNotificationsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    const notifications = await getUserNotifications(userId);

    res.status(200).json(notifications);
  } catch (error) {
    next(error);
  }
}
