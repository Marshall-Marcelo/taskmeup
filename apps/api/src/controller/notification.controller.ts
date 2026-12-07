import type { Request, Response, NextFunction } from 'express';
import { getUserNotifications } from '../service/notification.service.js';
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
