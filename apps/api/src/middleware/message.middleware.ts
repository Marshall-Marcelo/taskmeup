import type { Request, Response, NextFunction } from 'express';
import {
  createMessageRequest,
  doesMessageRequestExist,
  getMessageRequestStatus,
  getConversationType,
  isConversationMember,
  doesConversationExist,
  getRecipient,
} from '../repository/message.repository.js';
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '@taskmeup/shared';
import { v7 } from 'uuid';
import type { MessageRequestStatus, ConversationType } from '@taskmeup/shared';

export async function verifyMessageRequest(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const senderId = req.userId;
    const { conversationId } = req.params;

    if (!senderId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (typeof conversationId !== 'string') {
      throw new BadRequestError('Bad Data');
    }

    const status = await doesMessageRequestExist(senderId, conversationId);

    if (status === 'denied') {
      return res.status(403).json({
        message: 'Message request denied',
      });
    }

    if (!status) {
      const recipientId = await getRecipient(senderId, conversationId);
      const requestId = v7();
      await createMessageRequest(
        requestId,
        senderId,
        recipientId,
        conversationId,
      );
    }

    next();
  } catch (error) {
    next(error);
  }
}

export async function verifyConversationExistence(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { conversationId } = req.params;

    if (typeof conversationId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const isExist = await doesConversationExist(conversationId);

    if (!isExist) {
      throw new NotFoundError('This conversation does not exist');
    }

    next();
  } catch (error) {
    next(error);
  }
}

export async function verifyConversationMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { conversationId } = req.params;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (typeof conversationId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const isMember = await isConversationMember(userId, conversationId);

    if (!isMember) {
      throw new ForbiddenError('Forbidden');
    }

    next();
  } catch (error) {
    next(error);
  }
}

export async function getConversationMessageStatus(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { conversationId } = req.params;

    if (typeof conversationId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const status: MessageRequestStatus =
      await getMessageRequestStatus(conversationId);

    req.messageStatus = status ?? null;

    next();
  } catch (error) {
    next(error);
  }
}

export async function getConversationMessageType(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { conversationId } = req.params;

    if (typeof conversationId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const conversationType: ConversationType =
      await getConversationType(conversationId);

    req.conversationType = conversationType;

    next();
  } catch (error) {
    next(error);
  }
}
