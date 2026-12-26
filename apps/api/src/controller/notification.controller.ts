import type { Request, Response, NextFunction } from 'express';
import {
  getUserNotifications,
  deleteAllNotification,
  deleteNotification,
} from '../service/notification.service.js';
import { BadRequestError, UnauthorizedError } from '@taskmeup/shared';

export async function getUserNotificationsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { limit, cursor } = req.query;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (cursor !== undefined && typeof cursor !== 'string') {
      throw new BadRequestError('Invalid data');
    }

    const parsedLimit = Number(limit);

    const notifications = await getUserNotifications(
      userId,
      parsedLimit,
      cursor,
    );

    res.status(200).json(notifications);
  } catch (error) {
    next(error);
  }
}

export async function deleteAllNotificationController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    await deleteAllNotification(userId);

    res.status(200).json({ message: 'Notification list cleared' });
  } catch (error) {
    next(error);
  }
}

export async function deleteNotificationController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { notifications } = req.body;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    await deleteNotification(userId, notifications);

    res.status(200).json({ message: 'Notification deleted' });
  } catch (error) {
    next(error);
  }
}
