import type { UserDisplayDetails } from './user.js';
import type { PaginatedResponse } from './data.js';
import type { MessageRequestStatus } from './conversation.js';

export interface Message_DB {
  message_id: string;
  conversation_id: string;
  sender: UserDisplayDetails;
  message_content: string;
  created_at: string;
  updated_at: string | null;
}

export interface Message {
  messageId: string;
  conversationId: string;
  sender: UserDisplayDetails;
  messageContent: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface MessageRequest_DB {
  conversation_id: string;
  created_at: string;
  status: MessageRequestStatus;
  sender: UserDisplayDetails;
}

export interface MessageRequest {
  conversationId: string;
  createdAt: string;
  status: MessageRequestStatus;
  sender: UserDisplayDetails;
}

export interface GroupedMessages {
  sender: UserDisplayDetails;
  messages: Message[];
}

export type MessageCursor = string | null;

export type ConversationResponse = PaginatedResponse<Message, MessageCursor>;
