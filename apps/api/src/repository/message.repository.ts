import { pool } from '../configs/db.js';
import type { UserDisplayDetails } from '@taskmeup/shared';

export async function getUsersForSearch(
  searchInput: string,
  userId: string,
): Promise<UserDisplayDetails[]> {
  const result = await pool.query<UserDisplayDetails>(
    `SELECT 
      user_id AS "userId",
      first_name AS "firstName",
      last_name AS "lastName"
    FROM users
    WHERE CONCAT(first_name, ' ', last_name) ILIKE $1 AND user_id <> $2
    LIMIT 10`,
    [`%${searchInput}%`, userId],
  );

  return result.rows;
}
