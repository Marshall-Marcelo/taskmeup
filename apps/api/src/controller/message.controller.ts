import type { Request, Response, NextFunction } from 'express';
import {
  getUsersForSearch,
  getDirectConversationId,
  createDirectConversation,
} from '../service/message.service.js';
import { BadRequestError, UnauthorizedError } from '@taskmeup/shared';

export async function getUsersForSearchController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { searchInput } = req.query;
    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (typeof searchInput !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const users = await getUsersForSearch(searchInput, userId);

    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
}

export async function getDirectConversationIdController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { partnerId } = req.params;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (typeof partnerId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const conversationId = await getDirectConversationId(userId, partnerId);

    return res.status(200).json(conversationId);
  } catch (error) {
    next(error);
  }
}

export async function createDirectConversationController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { partnerId } = req.body;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (typeof partnerId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const createdConversationId = await createDirectConversation(
      userId,
      partnerId,
    );

    return res.status(201).json(createdConversationId);
  } catch (error) {
    next(error);
  }
}
