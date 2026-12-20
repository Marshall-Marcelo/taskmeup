export const queryKeys = {
  user: {
    all: () => ['user'] as const,

    current: () => [...queryKeys.user.all(), 'current'] as const,

    invites: () => [...queryKeys.user.all(), 'invites'] as const,

    // role: (workspaceId: string) =>
    //   [...queryKeys.user.all(), 'role', workspaceId] as const,

    notifications: () => [...queryKeys.user.all(), 'notifications'] as const,

    requests: () => [...queryKeys.user.all(), 'message-requests'] as const,

    directConversations: () =>
      [...queryKeys.user.all(), 'direct-conversations'] as const,

    tasks: () => [...queryKeys.user.all(), 'tasks'] as const,
  },

  // user: {
  //   current: () => ['currentUser'] as const,
  //   invites: () => ['user-invites'] as const,
  //   role: (workspaceId: string) => ['role', workspaceId] as const,
  //   notifications: () => ['notifications-list'] as const,
  //   requests: () => ['message-requests'] as const,
  //   directConversations: () => ['direct-conversations'] as const,
  //   tasks: () => ['task-list'] as const,
  // },

  workspace: {
    all: () => ['workspace'] as const,

    exist: (workspaceId: string) => ['workspace-exist', workspaceId] as const,

    detail: (workspaceId: string) =>
      [...queryKeys.workspace.all(), workspaceId] as const,

    list: () => [...queryKeys.workspace.all(), 'list'] as const,

    members: (workspaceId: string) =>
      [...queryKeys.workspace.all(), 'members', workspaceId] as const,

    invites: (workspaceId: string) =>
      [...queryKeys.workspace.all(), 'invites', workspaceId] as const,
  },

  task: {
    all: () => ['tasks'] as const,
    list: (workspaceId: string) =>
      [...queryKeys.task.all(), workspaceId] as const,
    detail: (workspaceId: string, taskId: string) =>
      [...queryKeys.task.all(), workspaceId, taskId] as const,
  },

  message: {
    searchUsers: (input: string) => ['searched-users', input] as const,

    list: (conversationId: string) =>
      ['conversation-messages', conversationId] as const,

    conversationDetails: (conversationId: string) =>
      ['conversation-details', conversationId] as const,
  },
} as const;
