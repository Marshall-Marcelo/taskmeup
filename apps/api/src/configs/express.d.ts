import type { MessageRequestStatus, ConversationType } from '@taskmeup/shared';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      role?: string;
      messageStatus?: MessageRequestStatus | null;
      conversationType?: ConversationType;
    }
  }
}

export {};
