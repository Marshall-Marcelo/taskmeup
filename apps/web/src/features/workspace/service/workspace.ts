import type {
  AcceptWorkspaceInvite,
  MessageResponse,
  NewWorkspaceResponse,
  Workspace,
  WorkspaceInvite,
  WorkspaceList,
  WorkspaceMembers,
} from '@taskmeup/shared';

import { ApiService } from '@/lib/api';

class WorkspaceService extends ApiService {
  async createNewWorkspace(
    workspaceName: string,
  ): Promise<NewWorkspaceResponse> {
    const data: NewWorkspaceResponse = await this.handleFetch(
      `/workspace/new`,
      {
        method: 'POST',
        body: JSON.stringify({ workspaceName }),
      },
    );

    return data;
  }

  async getWorkspaceDetails(workspaceId: string): Promise<Workspace> {
    const data: Workspace = await this.handleFetch(
      `/workspace/${workspaceId}`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async getWorkspaces(): Promise<WorkspaceList[]> {
    const data: WorkspaceList[] = await this.handleFetch(`/workspace/list`, {
      method: 'GET',
    });

    return data;
  }

  async getWorkspaceMembers(workspaceId: string): Promise<WorkspaceMembers[]> {
    const data: WorkspaceMembers[] = await this.handleFetch(
      `/workspace/${workspaceId}/members`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async getWorkspaceRole(workspaceId: string): Promise<string> {
    const data: string = await this.handleFetch(
      `/workspace/${workspaceId}/role`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async inviteUser(
    workspaceId: string,
    userEmailOrIdInput: string,
  ): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(
      `/workspace/${workspaceId}/invite`,
      { method: 'POST', body: JSON.stringify({ userEmailOrIdInput }) },
    );

    return data;
  }

  async getWorkspaceInvites(): Promise<WorkspaceInvite[]> {
    const data: WorkspaceInvite[] = await this.handleFetch(
      `/workspace/invites`,
      {
        method: 'GET',
      },
    );

    return data;
  }

  async declineWorkspaceInvite(invitationId: string): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(`/workspace/decline`, {
      method: 'PATCH',
      body: JSON.stringify({ invitationId }),
    });

    return data;
  }

  async acceptWorkspaceInvite(
    invitationDetails: AcceptWorkspaceInvite,
  ): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(`/workspace/accept`, {
      method: 'POST',
      body: JSON.stringify({
        workspaceId: invitationDetails.workspaceId,
        invitationId: invitationDetails.invitationId,
      }),
    });

    return data;
  }
}

export const workspaceService = new WorkspaceService();
