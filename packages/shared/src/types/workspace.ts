import type { UserDisplayDetails } from './user.js';

export interface Workspace {
  workspaceId: string;
  createdBy: string;
  workspaceName: string;
  createdAt: string;
  updatedAt: string | null;
  isPrimary: boolean;
}

export interface Workspace_DB {
  workspace_id: string;
  created_by: string;
  workspace_name: string;
  created_at: string;
  updated_at: string | null;
  is_primary: boolean;
}

export interface NewWorkspace extends Omit<
  Workspace,
  'createdAt' | 'updatedAt' | 'isPrimary'
> {}

type WorkspaceRoles = 'member' | 'moderator' | 'owner';

export interface WorkspaceMembers {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: WorkspaceRoles;
}

export interface WorkspaceMembers_DB {
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: WorkspaceRoles;
}

export interface PendingMember_DB {
  invitation_id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  created_at: string;
}

export interface PendingMember {
  invitationId: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
}

export interface WorkspaceList {
  workspaceId: string;
  workspaceName: string;
  role?: string | null;
}

export interface WorkspaceList_DB {
  workspace_id: string;
  workspace_name: string;
  role?: string | null;
}

type WorkspaceInviteStatus = 'pending' | 'denied' | 'accepted';

export interface WorkspaceInvite {
  invitationId: string;
  workspaceId: string;
  workspace: WorkspaceList;
  invitedBy: UserDisplayDetails;
  status: WorkspaceInviteStatus;
  createdAt: string;
}

export interface WorkspaceInvite_DB {
  invitation_id: string;
  workspace_id: string;
  workspace: WorkspaceList;
  invitedBy: UserDisplayDetails;
  status: WorkspaceInviteStatus;
  created_at: string;
}

export interface AcceptWorkspaceInvite {
  invitationId: string;
  workspaceId: string;
}

export interface WorkspaceNotice {
  noticeId: string;
  workspaceId: string;
  createdBy: UserDisplayDetails;
  noticeContent: string;
  createdAt: string;
  updatedAt: string | null;
}
