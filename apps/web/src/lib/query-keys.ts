export const queryKeys = {
  user: {
    all: () => ['user'] as const,

    current: () => [...queryKeys.user.all(), 'current'] as const,

    invites: () => [...queryKeys.user.all(), 'invites'] as const,

    notifications: () => [...queryKeys.user.all(), 'notifications'] as const,

    requests: () => [...queryKeys.user.all(), 'message-requests'] as const,

    directConversations: (messageType: string) =>
      [...queryKeys.user.all(), 'direct-conversations', messageType] as const,

    groupConversations: () =>
      [...queryKeys.user.all(), 'group-conversations'] as const,

    tasks: () => [...queryKeys.user.all(), 'tasks'] as const,
  },

  workspace: {
    all: () => ['workspace'] as const,

    exist: (workspaceId: string) => ['workspace-exist', workspaceId] as const,

    detail: (workspaceId: string) =>
      [...queryKeys.workspace.all(), workspaceId] as const,

    list: () => [...queryKeys.workspace.all(), 'list'] as const,

    notices: (workspaceId: string) =>
      [...queryKeys.workspace.all(), 'notices', workspaceId] as const,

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
