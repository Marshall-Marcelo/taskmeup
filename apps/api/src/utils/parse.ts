import type {
  Notification,
  Notification_DB,
  Message,
  Message_DB,
  MessageRequest,
  MessageRequest_DB,
  PendingMember,
  PendingMember_DB,
  UserTask,
  UserTask_DB,
  Task,
  Task_DB,
} from '@taskmeup/shared';

export function parseNotification(
  rawNotification: Notification_DB,
): Notification {
  const parsedNotification: Notification = {
    notificationId: rawNotification.notification_id,
    userId: rawNotification.user_id,
    actor: rawNotification.actor,
    notificationType: rawNotification.notification_type,
    title: rawNotification.title,
    content: rawNotification.content,
    relatedEntityType: rawNotification.related_entity_type,
    relatedEntityId: rawNotification.related_entity_id,
    createdAt: rawNotification.created_at,
    readAt: rawNotification.read_at ?? null,
  };

  return parsedNotification;
}

export function parseMessage(rawMessage: Message_DB): Message {
  const parsedMessage: Message = {
    messageId: rawMessage.message_id,
    conversationId: rawMessage.conversation_id,
    sender: rawMessage.sender,
    messageContent: rawMessage.message_content,
    createdAt: rawMessage.created_at,
    updatedAt: rawMessage.updated_at,
  };

  return parsedMessage;
}

export function parseMessageRequest(
  rawMessageRequest: MessageRequest_DB,
): MessageRequest {
  return {
    conversationId: rawMessageRequest.conversation_id,
    createdAt: rawMessageRequest.created_at,
    status: rawMessageRequest.status,
    sender: rawMessageRequest.sender,
  };
}

export function parsePendingMembers(
  rawMembers: PendingMember_DB[],
): PendingMember[] {
  return rawMembers.map((member) => ({
    invitationId: member.invitation_id,
    userId: member.user_id,
    firstName: member.first_name,
    lastName: member.last_name,
    email: member.email,
    createdAt: member.created_at,
  }));
}

export function parseMultipleTask(rawTasks: Task_DB[]): Task[] {
  return rawTasks.map((task) => ({
    taskId: task.task_id,
    taskName: task.task_name,
    taskDescription: task.task_description,
    workspaceId: task.workspace_id,
    createdBy: task.created_by,
    status: task.status,
    priority: task.priority,
    dueDate: task.due_date ?? null,
    createdAt: task.created_at,
    updatedAt: task.updated_at ?? null,
    members: task.members,
    taskCreator: task.taskCreator,
  }));
}

export function parseSelectedTask(rawTask: Task_DB): Task {
  return {
    taskId: rawTask.task_id,
    taskName: rawTask.task_name,
    taskDescription: rawTask.task_description,
    workspaceId: rawTask.workspace_id,
    createdBy: rawTask.created_by,
    status: rawTask.status,
    priority: rawTask.priority,
    dueDate: rawTask.due_date ?? null,
    createdAt: rawTask.created_at,
    updatedAt: rawTask.updated_at ?? null,
    members: rawTask.members,
    taskCreator: rawTask.taskCreator,
  };
}

export function parseUserTasksPerWorkspace(
  rawUserTasksPerWorkspace: UserTask_DB[],
): UserTask[] {
  return rawUserTasksPerWorkspace.map((workspace) => ({
    workspaceId: workspace.workspace_id,
    workspaceName: workspace.workspace_name,
    tasks: workspace.tasks.map((task) => parseSelectedTask(task)),
  }));
}
