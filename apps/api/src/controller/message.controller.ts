import type { Request, Response, NextFunction } from 'express';
import { getUsersForSearch } from '../service/message.service.js';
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
