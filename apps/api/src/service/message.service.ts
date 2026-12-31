import {
  BadRequestError,
  ConflictError,
  type ConversationResponse,
  type ConversationType,
  type DirectConversation,
  type GroupConversation,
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
  getUserMessageRequests as getUserMessageRequests_repo,
  getMessageRequestRecipient,
  acceptMessageRequest as acceptMessageRequest_repo,
  declineMessageRequest as declineMessageRequest_repo,
  getUserConversationsDirect as getUserConversationsDirect_repo,
  getUserConversationsGroup as getUserConversationsGroup_repo,
  getConversationGroupName,
} from '../repository/message.repository.js';
import {
  parseMessage,
  parseMessageRequest,
  parseNotification,
} from '../utils/parse.js';
import { sendMessage as sendMessage_socket } from '../socket/handlers/message.handler.js';
import { v7 } from 'uuid';
import { getNotification } from '../repository/notification.repository.js';
import { sendNotification } from '../socket/handlers/notification.handler.js';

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

export async function sendMessage(
  status: MessageRequestStatus | null,
  conversationId: string,
  senderId: string,
  messageContent: string,
) {
  const messageId = v7();

  await createMessage(messageId, conversationId, senderId, messageContent);
  const rawMessage = await getSelectedMessage(messageId);
  const parsedMessage = parseMessage(rawMessage);

  if (!rawMessage) {
    throw new BadRequestError('Bad data');
  }

  if (status === 'accepted') {
    sendMessage_socket(conversationId, senderId, parsedMessage);
  }

  return parsedMessage;
}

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
    const workspaceName = await getConversationGroupName(conversationId);
    const groupConversationDetails: GroupConversation = {
      conversationId: conversationId,
      conversationType: 'group',
      status: status,
      workspaceName: workspaceName,
    };

    return groupConversationDetails;
  }

  const partialConversationDetails = await getConversationDetailsDirect(
    conversationId,
    userId,
  );

  const requestRecipient =
    (await getMessageRequestRecipient(conversationId)) ?? null;

  const directConversationDetails: DirectConversation = {
    conversationId: partialConversationDetails.conversation.conversationId,
    conversationType: partialConversationDetails.conversation.conversationType,
    status: status,
    recipient: partialConversationDetails.recipient,
    requestRecipient: requestRecipient,
  };

  return directConversationDetails;
}

export async function getUserMessageRequests(userId: string) {
  const messageRequests = await getUserMessageRequests_repo(userId);

  return messageRequests.map((msgReq) => parseMessageRequest(msgReq));
}

export async function acceptMessageRequest(conversationId: string) {
  const createdNotification = await acceptMessageRequest_repo(conversationId);

  if (!createdNotification) {
    throw new ConflictError('Error in notification creation');
  }

  const notificationDetails = await getNotification(
    createdNotification?.notification_id,
    createdNotification?.user_id,
  );

  if (!notificationDetails) {
    throw new ConflictError('Error in notification retrieval');
  }

  const parsedNotification = parseNotification(notificationDetails);

  sendNotification(parsedNotification.userId, parsedNotification);

  return true;
}

export async function declineMessageRequest(conversationId: string) {
  const createdNotification = await declineMessageRequest_repo(conversationId);

  if (!createdNotification) {
    throw new ConflictError('Error in notification creation');
  }

  const notificationDetails = await getNotification(
    createdNotification?.notification_id,
    createdNotification?.user_id,
  );

  if (!notificationDetails) {
    throw new ConflictError('Error in notification retrieval');
  }

  const parsedNotification = parseNotification(notificationDetails);

  sendNotification(parsedNotification.userId, parsedNotification);

  return true;
}

export async function getUserConversationsDirect(
  userId: string,
  messageType: string,
) {
  const userDirectConversations = await getUserConversationsDirect_repo(
    userId,
    messageType,
  );

  return userDirectConversations;
}

export async function getUserConversationsGroup(userId: string) {
  const userGroupConversations = await getUserConversationsGroup_repo(userId);

  return userGroupConversations;
}
