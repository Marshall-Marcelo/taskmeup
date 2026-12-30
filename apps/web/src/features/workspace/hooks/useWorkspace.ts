import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AcceptWorkspaceInvite, CreateNotice } from '@taskmeup/shared';

import { workspaceService } from '@/features/workspace/service/workspace';
import { queryKeys } from '@/lib/query-keys';

export function useGetWorkspaceNotices(workspaceId: string) {
  return useQuery({
    queryKey: queryKeys.workspace.notices(workspaceId),
    queryFn: () => workspaceService.getWorkspaceNotices(workspaceId),
  });
}

export function useCreateNotice(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notice: CreateNotice) =>
      workspaceService.createNotice(workspaceId, notice),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.workspace.notices(workspaceId),
      }),
  });
}

export function useCreateNewWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (workspaceName: string) =>
      workspaceService.createNewWorkspace(workspaceName),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.workspace.list() }),
  });
}

export function useGetWorkspaceDetails(workspaceId: string) {
  return useQuery({
    queryKey: queryKeys.workspace.detail(workspaceId),
    queryFn: () => workspaceService.getWorkspaceDetails(workspaceId),
  });
}

export function useGetWorkspaces() {
  return useQuery({
    queryKey: queryKeys.workspace.list(),
    queryFn: () => workspaceService.getWorkspaces(),
  });
}

export function useGetWorkspaceMembers(
  workspaceId: string,
  currentTab: string,
) {
  return useQuery({
    queryKey: queryKeys.workspace.members(workspaceId),
    queryFn: () => workspaceService.getWorkspaceMembers(workspaceId),
    enabled: currentTab === 'tasks' || currentTab === 'members',
  });
}

export function useGetWorkspacePendingInvites(
  workspaceId: string,
  role: string,
) {
  return useQuery({
    queryKey: queryKeys.workspace.invites(workspaceId),
    queryFn: () => workspaceService.getWorkspacePendingInvites(workspaceId),
    enabled: role === 'owner' || role === 'moderator',
  });
}

export function useCancelWorkspaceInvite(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      workspaceService.cancelWorkspaceInvite(workspaceId, invitationId),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.workspace.invites(workspaceId),
      }),
  });
}

export function useInviteUser(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userEmailOrIdInput: string) =>
      workspaceService.inviteUser(workspaceId, userEmailOrIdInput),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.workspace.invites(workspaceId),
      }),
  });
}

export function useGetUserInvites() {
  return useQuery({
    queryKey: queryKeys.user.invites(),
    queryFn: () => workspaceService.getWorkspaceInvites(),
  });
}

export function useDenyWorkspaceInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      workspaceService.declineWorkspaceInvite(invitationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.invites() });
    },
  });
}

export function useAcceptWorkspaceInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationDetails: AcceptWorkspaceInvite) =>
      workspaceService.acceptWorkspaceInvite(invitationDetails),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.invites() });
      queryClient.invalidateQueries({ queryKey: queryKeys.workspace.list() });
    },
  });
}

export function useDoesWorkspaceExist(workspaceId: string) {
  return useQuery({
    queryKey: queryKeys.workspace.exist(workspaceId),
    queryFn: () => workspaceService.doesWorkspaceExist(workspaceId),
  });
}

export function useRenameWorkspace(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (workspaceName: string) =>
      workspaceService.renameWorksace(workspaceName, workspaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workspace.all() });
    },
  });
}

export function useDeleteWorkspace(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => workspaceService.deleteWorkspace(workspaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workspace.all() });
      queryClient.invalidateQueries({ queryKey: queryKeys.user.all() });
    },
  });
}

export function useSetRoleToMember(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) =>
      workspaceService.setRoleToMember(workspaceId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.workspace.members(workspaceId),
      });
    },
  });
}

export function useSetRoleToModerator(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) =>
      workspaceService.setRoleToModerator(workspaceId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.workspace.members(workspaceId),
      });
    },
  });
}

export function useRemoveMember(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) =>
      workspaceService.removeMember(workspaceId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.workspace.members(workspaceId),
      });
    },
  });
}
