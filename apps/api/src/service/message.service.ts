import { getUsersForSearch as getUsersForSearch_repo } from '../repository/message.repository.js';

export async function getUsersForSearch(searchInput: string, userId: string) {
  const users = await getUsersForSearch_repo(searchInput, userId);

  return users;
}
