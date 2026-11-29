import { pool } from '../configs/db.js';
import type { NewTask, Task_DB } from '@taskmeup/shared';

export async function createTask(
  newTask: NewTask,
  taskId: string,
  userId: string,
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO tasks
      (task_id, workspace_id, task_name, task_description, created_by, status, priority, due_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        taskId,
        newTask.workspaceId,
        newTask.taskName,
        newTask.taskDescription,
        userId,
        newTask.status,
        newTask.priority,
        newTask.dueDate,
      ],
    );

    if (newTask.members?.length) {
      const values: string[] = [];
      const params: string[] = [];

      newTask.members.forEach((memberId, index) => {
        const offset = index * 2;

        values.push(`($${offset + 1}, $${offset + 2})`);
        params.push(taskId, memberId);
      });

      await client.query(
        `INSERT INTO task_assignments(task_id, user_id)
        VALUES ${values.join(', ')}`,
        params,
      );
    }

    await client.query('COMMIT');

    return true;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function getTasksForWorkspace(
  workspaceId: string,
): Promise<Task_DB[]> {
  const result = await pool.query<Task_DB>(
    `SELECT t.*,  
	    COALESCE(
		JSON_AGG(
			JSON_BUILD_OBJECT(
				'userId', u.user_id,
				'firstName', u.first_name,
				'lastName', u.last_name
			)
		) FILTER (WHERE u.user_id IS NOT NULL),
		'[]'::json
	) as members
      FROM tasks t 
      LEFT JOIN task_assignments ta
      ON ta.task_id = t.task_id
      LEFT JOIN users u
      ON ta.user_id = u.user_id
      WHERE t.workspace_id = $1
      GROUP BY t.task_id
      ORDER BY t.due_date ASC NULLS LAST`,
    [workspaceId],
  );

  return result.rows;
}

export async function getTasksForUser(userId: string) {}
