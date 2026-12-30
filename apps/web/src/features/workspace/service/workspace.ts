import type {
  AcceptWorkspaceInvite,
  CreateNotice,
  MessageResponse,
  NewWorkspaceResponse,
  PendingMember,
  Workspace,
  WorkspaceInvite,
  WorkspaceList,
  WorkspaceMembers,
  WorkspaceNotice,
} from '@taskmeup/shared';

import { ApiService } from '@/lib/api';

class WorkspaceService extends ApiService {
  async getWorkspaceNotices(workspaceId: string): Promise<WorkspaceNotice[]> {
    return this.handleFetch<WorkspaceNotice[]>(`/workspace/${workspaceId}/notices`, {
      method: 'GET',
    });
  }

  async createNotice(
    workspaceId: string,
    notice: CreateNotice,
  ): Promise<MessageResponse> {
    return this.handleFetch<MessageResponse>(`/workspace/${workspaceId}/notices`, {
      method: 'POST',
      body: JSON.stringify(notice),
    });
  }

  async doesWorkspaceExist(workspaceId: string): Promise<boolean> {
    const data: boolean = await this.handleFetch(
      `/workspace/${workspaceId}/check`,
      {
        method: 'GET',
      },
    );

    return data;
  }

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

  async getWorkspacePendingInvites(
    workspaceId: string,
  ): Promise<PendingMember[]> {
    return this.handleFetch<PendingMember[]>(
      `/workspace/${workspaceId}/pending-invites`,
      { method: 'GET' },
    );
  }

  async cancelWorkspaceInvite(
    workspaceId: string,
    invitationId: string,
  ): Promise<MessageResponse> {
    return this.handleFetch<MessageResponse>(
      `/workspace/${workspaceId}/pending-invites/${invitationId}`,
      { method: 'DELETE' },
    );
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

  async renameWorksace(
    workspaceName: string,
    workspaceId: string,
  ): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(
      `/workspace/${workspaceId}/rename`,
      {
        method: 'POST',
        body: JSON.stringify({ workspaceName }),
      },
    );

    return data;
  }

  async deleteWorkspace(workspaceId: string): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(
      `/workspace/${workspaceId}/delete`,
      {
        method: 'DELETE',
      },
    );

    return data;
  }

  async setRoleToMember(
    workspaceId: string,
    memberId: string,
  ): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(
      `/workspace/${workspaceId}/role-member`,
      {
        method: 'PATCH',
        body: JSON.stringify({ memberId }),
      },
    );
    return data;
  }

  async setRoleToModerator(
    workspaceId: string,
    memberId: string,
  ): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(
      `/workspace/${workspaceId}/role-moderator`,
      {
        method: 'PATCH',
        body: JSON.stringify({ memberId }),
      },
    );
    return data;
  }

  async removeMember(
    workspaceId: string,
    memberId: string,
  ): Promise<MessageResponse> {
    const data: MessageResponse = await this.handleFetch(
      `/workspace/${workspaceId}/remove-member`,
      {
        method: 'DELETE',
        body: JSON.stringify({ memberId }),
      },
    );
    return data;
  }
}

export const workspaceService = new WorkspaceService();
