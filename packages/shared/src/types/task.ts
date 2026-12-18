export type TaskStatus =
  | 'todo'
  | 'ongoing'
  | 'review'
  | 'cancelled'
  | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'completed';

export interface Task_DB {
  task_id: string;
  workspace_id: string;
  task_name: string;
  task_description: string;
  created_by: string;
  taskCreator: AssignedMembers;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string | null;
  members: AssignedMembers[];
}

export interface Task {
  taskId: string;
  workspaceId: string;
  taskName: string;
  taskDescription: string;
  createdBy: string;
  taskCreator: AssignedMembers;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string | null;
  members: AssignedMembers[];
}

export interface GroupedTasks {
  priority: TaskPriority;
  tasks: Task[];
}

export interface SelectedTaskMembers {
  label: string;
  value: string;
}

export interface AssignedMembers {
  userId: string;
  firstName: string;
  lastName: string;
}

export interface UserTask_DB {
  workspace_id: string;
  workspace_name: string;
  tasks: Task_DB[];
}

export interface UserTask {
  workspaceId: string;
  workspaceName: string;
  tasks: Task[];
}
