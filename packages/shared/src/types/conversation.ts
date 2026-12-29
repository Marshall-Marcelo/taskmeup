import type { UserDisplayDetails } from './user.js';

export type MessageRequestStatus = 'pending' | 'denied' | 'accepted';
export type ConversationType = 'direct' | 'group';

export interface DirectConversation {
  conversationId: string;
  conversationType: Extract<ConversationType, 'direct'>;
  status: MessageRequestStatus | null;
  recipient: UserDisplayDetails;
  requestRecipient?: string | null;
}

export interface GroupConversation {
  conversationId: string;
  conversationType: Extract<ConversationType, 'group'>;
  status: MessageRequestStatus | null;
  workspaceName: string;
}

export type ConversationDetails = DirectConversation | GroupConversation;

export interface ConversationListDirect {
  conversationId: string;
  recipient: UserDisplayDetails;
  updatedAt: string | null;
}

export interface ConversationListGroup {
  conversationId: string;
  workspaceName: string;
  updatedAt: string | null;
}

export type DirectConversationPartial = Omit<
  DirectConversation,
  'status' | 'recipient'
>;
