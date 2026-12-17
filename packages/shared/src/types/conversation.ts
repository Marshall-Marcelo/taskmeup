import type { UserDisplayDetails } from './user.js';

export type MessageRequestStatus = 'pending' | 'denied' | 'accepted';
export type ConversationType = 'direct' | 'group';

export interface DirectConversation {
  conversationId: string;
  conversationType: ConversationType;
  status: MessageRequestStatus | null;
  recipient: UserDisplayDetails;
  requestRecipient?: string | null;
}

export interface ConversationListDirect {
  conversationId: string;
  recipient: UserDisplayDetails;
  updatedAt: string | null;
}

export type DirectConversationPartial = Omit<
  DirectConversation,
  'status' | 'recipient'
>;

export interface GroupConversation {}
