import {
  getUsersForSearch as getUsersForSearch_repo,
  getDirectConversationId as getDirectConversationId_repo,
  createDirectConversation as createDirectConversation_repo,
} from '../repository/message.repository.js';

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
