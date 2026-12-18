import { pool } from '../configs/db.js';
import type {
  NewTask,
  Task_DB,
  UpdateTask,
  UserTask_DB,
  WorkspaceList_DB,
} from '@taskmeup/shared';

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
    `SELECT 
      t.*,
      JSON_BUILD_OBJECT(
        'userId', creator.user_id,
        'firstName', creator.first_name,
        'lastName', creator.last_name
      ) as "taskCreator",
      COALESCE(
        JSON_AGG(
          JSON_BUILD_OBJECT(
            'userId', member.user_id,
            'firstName', member.first_name,
            'lastName', member.last_name
          )
        ) FILTER (WHERE member.user_id IS NOT NULL),
        '[]'::json
      ) as members
    FROM tasks t 
    LEFT JOIN users creator
      ON t.created_by = creator.user_id
    LEFT JOIN task_assignments ta
      ON ta.task_id = t.task_id
    LEFT JOIN users member
      ON ta.user_id = member.user_id
    WHERE t.workspace_id = $1
    GROUP BY t.task_id, creator.user_id
    ORDER BY t.due_date ASC NULLS LAST`,
    [workspaceId],
  );

  return result.rows;
}

export async function getTasksForUser(userId: string) {
  // const [activeWorkspacesResult, userTaskAssignmentsResult] = await Promise.all(
  //   [
  //     pool.query<WorkspaceList_DB>(
  //       `SELECT DISTINCT w.workspace_id, w.workspace_name
  //    FROM workspace w
  //    INNER JOIN tasks t
  //       ON t.workspace_id = w.workspace_id
  //    INNER JOIN task_assignments ta
  //       ON ta.task_id = t.task_id AND ta.user_id = $1`,
  //       [userId],
  //     ),

  //     pool.query<Task_DB>(
  //       `SELECT
  //     t.*,
  //     JSON_AGG(
  //       JSON_BUILD_OBJECT(
  //         'userId', member.user_id,
  //         'firstName', member.first_name,
  //         'lastName', member.last_name
  //       )
  //     ) as members,
  //     JSON_BUILD_OBJECT(
  //     'userId', creator.user_id,
  //     'firstName', creator.first_name,
  //     'lastName', creator.last_name
  //     ) as "taskCreator"
  //     FROM tasks t
  //     INNER JOIN task_assignments ta
  //       ON ta.task_id =  t.task_id AND ta.user_id = $1
  //     INNER JOIN users creator
  //       ON creator.user_id = t.created_by
  //     LEFT JOIN task_assignments all_ta
  //       ON all_ta.task_id = t.task_id
  //     LEFT JOIN users member
  //       ON all_ta.user_id = member.user_id
  //     GROUP BY t.task_id, creator.user_id;`,
  //       [userId],
  //     ),
  //   ],
  // );
  const activeWorkspacesResult = await pool.query<WorkspaceList_DB>(
    `SELECT DISTINCT w.workspace_id, w.workspace_name
     FROM workspace w
     INNER JOIN tasks t
        ON t.workspace_id = w.workspace_id
     INNER JOIN task_assignments ta
        ON ta.task_id = t.task_id AND ta.user_id = $1`,
    [userId],
  );

  const userTaskAssignmentsResult = await pool.query<Task_DB>(
    `SELECT
      t.*,
      JSON_AGG(
        JSON_BUILD_OBJECT(
          'userId', member.user_id,
          'firstName', member.first_name,
          'lastName', member.last_name
        )
      ) as members,
      JSON_BUILD_OBJECT(
      'userId', creator.user_id,
      'firstName', creator.first_name,
      'lastName', creator.last_name
      ) as "taskCreator"
      FROM tasks t
      INNER JOIN task_assignments ta
        ON ta.task_id =  t.task_id AND ta.user_id = $1
      INNER JOIN users creator
        ON creator.user_id = t.created_by
      LEFT JOIN task_assignments all_ta
        ON all_ta.task_id = t.task_id
      LEFT JOIN users member
        ON all_ta.user_id = member.user_id
      GROUP BY t.task_id, creator.user_id
      ORDER BY t.due_date ASC NULLS LAST`,
    [userId],
  );

  const activeWorkspaces = activeWorkspacesResult.rows;
  const userTaskAssignments = userTaskAssignmentsResult.rows;

  const userTasksPerWorkspace: UserTask_DB[] = [];

  for (const workspace of activeWorkspaces) {
    const workspaceDetail: UserTask_DB = {
      workspace_id: workspace.workspace_id,
      workspace_name: workspace.workspace_name,
      tasks: [],
    };

    userTasksPerWorkspace.push(workspaceDetail);
  }

  for (const task of userTaskAssignments) {
    for (const workspace of userTasksPerWorkspace) {
      if (task.workspace_id === workspace.workspace_id) {
        workspace.tasks.push(task);
      }
    }
  }

  return userTasksPerWorkspace;
}

export async function updateTask(updatedTask: UpdateTask) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await client.query(
      `UPDATE tasks
       SET task_name = $1, 
          task_description = $2, 
          status = $3, 
          priority = $4, 
          due_date = $5,
          updated_at = NOW()
       WHERE task_id = $6
      `,
      [
        updatedTask.taskName,
        updatedTask.taskDescription,
        updatedTask.status,
        updatedTask.priority,
        updatedTask.dueDate,
        updatedTask.taskId,
      ],
    );

    await client.query(
      `DELETE FROM task_assignments
       WHERE task_id = $1
      `,
      [updatedTask.taskId],
    );

    const values: string[] = [];
    const params: string[] = [];

    updatedTask.members?.forEach((userId, index) => {
      const offset = index * 2;
      values.push(`($${offset + 1}, $${offset + 2})`);
      params.push(updatedTask.taskId, userId);
    });

    if (params.length > 0) {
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
