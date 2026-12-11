import {
  BadRequestError,
  type ConversationResponse,
  type ConversationType,
  type DirectConversation,
  type MessageRequestStatus,
} from '@taskmeup/shared';
import {
  getUsersForSearch as getUsersForSearch_repo,
  getDirectConversationId as getDirectConversationId_repo,
  createDirectConversation as createDirectConversation_repo,
  createMessage,
  getSelectedMessage,
  getConversationMessages as getConversationMessages_repo,
  doesConversationExist as doesConversationExist_repo,
  isConversationMember as isConversationMember_repo,
  getConversationDetailsDirect,
} from '../repository/message.repository.js';
import { parseMessage } from '../utils/parse.js';
import { sendMessage as sendMessage_socket } from '../socket/handlers/message.handler.js';
import { v7 } from 'uuid';

export async function getUsersForSearch(searchInput: string, userId: string) {
  const users = await getUsersForSearch_repo(searchInput, userId);

  return users;
}

export async function getDirectConversationId(
  userId: string,
  partnerId: string,
) {
  const conversationId = await getDirectConversationId_repo(userId, partnerId);

  return conversationId;
}

export async function createDirectConversation(
  userId: string,
  partnerId: string,
) {
  const conversationId = v7();

  const createdConversationId = await createDirectConversation_repo(
    userId,
    partnerId,
    conversationId,
  );

  return createdConversationId;
}

// export async function sendMessage(
//   conversationId: string,
//   senderId: string,
//   messageContent: string,
// ) {
//   const messageId = v7();

//   await createMessage(messageId, conversationId, senderId, messageContent);

//   // Emit to this user
//   const rawMessage = await getSelectedMessage(messageId);

//   if (!rawMessage) {
//     throw new BadRequestError('Bad data');
//   }

//   const parsedMessage = parseMessage(rawMessage);
//   sendMessage_socket(conversationId, senderId, parsedMessage);
// }

export async function getConversationMessages(
  conversationId: string,
  limit: number,
  cursor?: string,
) {
  const conversationMessages = await getConversationMessages_repo(
    conversationId,
    limit + 1,
    cursor,
  );

  const hasMore = conversationMessages.length > limit;

  const messages = conversationMessages.slice(0, limit).map(parseMessage);

  const reversedMessages = [...messages].reverse();

  const messageResponse: ConversationResponse = {
    data: reversedMessages,
    nextCursor: hasMore ? (messages.at(-1)?.messageId ?? null) : null,
  };

  return messageResponse;
}

export async function doesConversationExist(conversationId: string) {
  const isExist = await doesConversationExist_repo(conversationId);

  return isExist;
}

export async function isConversationMember(
  conversationId: string,
  userId: string,
) {
  const isMember = await isConversationMember_repo(userId, conversationId);

  return isMember;
}

export async function getConversationDetails(
  conversationId: string,
  userId: string,
  conversationType: ConversationType,
  status: MessageRequestStatus | null,
) {
  if (conversationType === 'group') {
    console.log('To do');
  }

  const partialConversationDetails = await getConversationDetailsDirect(
    conversationId,
    userId,
  );

  const directConversationDetails: DirectConversation = {
    conversationId: partialConversationDetails.conversation.conversationId,
    conversationType: partialConversationDetails.conversation.conversationType,
    status: status,
    recipient: partialConversationDetails.recipient,
  };

  return directConversationDetails;
}
