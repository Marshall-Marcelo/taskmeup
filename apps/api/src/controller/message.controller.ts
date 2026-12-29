import type { Request, Response, NextFunction } from 'express';
import {
  getUsersForSearch,
  getDirectConversationId,
  createDirectConversation,
  getConversationMessages,
  doesConversationExist,
  isConversationMember,
  getConversationDetails,
  sendMessage,
  getUserMessageRequests,
  acceptMessageRequest,
  declineMessageRequest,
  getUserConversationsDirect,
  getUserConversationsGroup,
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

export async function getConversationMessagesController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { conversationId } = req.params;
    const { limit, cursor } = req.query;

    if (!conversationId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (typeof conversationId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    if (cursor !== undefined && typeof cursor !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const parsedLimit = Number(limit);

    const messages = await getConversationMessages(
      conversationId,
      parsedLimit,
      cursor,
    );

    return res.status(200).json(messages);
  } catch (error) {
    next(error);
  }
}

export async function doesConversationExistController(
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

    res.status(200).json(isExist);
  } catch (error) {
    next(error);
  }
}

export async function isConversationMemberController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { conversationId } = req.params;

    if (typeof conversationId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    const isMember = await isConversationMember(conversationId, userId);

    res.status(200).json(isMember);
  } catch (error) {
    next(error);
  }
}

export async function getConversationDetailsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { conversationId } = req.params;
    const userId = req.userId;
    const status = req.messageStatus ?? null;
    const conversationType = req.conversationType;

    if (typeof conversationId !== 'string' || !conversationType) {
      throw new BadRequestError('Bad data');
    }

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    const conversationDetails = await getConversationDetails(
      conversationId,
      userId,
      conversationType,
      status,
    );

    res.status(200).json(conversationDetails);
  } catch (error) {
    next(error);
  }
}

export async function sendMessageController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const senderId = req.userId;
    const status = req.messageStatus;
    const { conversationId } = req.params;
    const { messageContent } = req.body;

    if (!senderId) {
      throw new UnauthorizedError('Unauthorized');
    }

    if (status === undefined || typeof conversationId !== 'string') {
      throw new BadRequestError('Bad data');
    }

    const message = await sendMessage(
      status,
      conversationId,
      senderId,
      messageContent,
    );

    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
}

export async function getUserMessageRequestsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    const messageRequests = await getUserMessageRequests(userId);

    res.status(200).json(messageRequests);
  } catch (error) {
    next(error);
  }
}

export async function acceptMessageRequestController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { conversationId } = req.params;

    if (typeof conversationId !== 'string') {
      throw new BadRequestError('Bad Data');
    }

    await acceptMessageRequest(conversationId);

    res.status(200).json({ message: 'Message request accepted' });
  } catch (error) {
    next(error);
  }
}

export async function declineMessageRequestController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { conversationId } = req.params;

    if (typeof conversationId !== 'string') {
      throw new BadRequestError('Bad Data');
    }

    await declineMessageRequest(conversationId);

    res.status(200).json({ message: 'Message request denied' });
  } catch (error) {
    next(error);
  }
}

export async function getUserConversationsDirectController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;
    const { messageType } = req.params;

    if (typeof messageType !== 'string') {
      throw new BadRequestError('Bad data');
    }

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    console.log(messageType);

    const userDirectConversations = await getUserConversationsDirect(
      userId,
      messageType,
    );

    res.status(200).json(userDirectConversations);
  } catch (error) {
    next(error);
  }
}

export async function getUserConversationsGroupController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Unauthorized');
    }

    const userGroupConversations = await getUserConversationsGroup(userId);

    res.status(200).json(userGroupConversations);
  } catch (error) {
    next(error);
  }
}
