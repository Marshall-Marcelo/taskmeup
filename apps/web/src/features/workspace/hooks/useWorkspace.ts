import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AcceptWorkspaceInvite } from '@taskmeup/shared';

import { workspaceService } from '@/features/workspace/service/workspace';
import { queryKeys } from '@/lib/query-keys';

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

export function useGetWorkspaceRole(workspaceId: string) {
  return useQuery({
    queryKey: queryKeys.user.role(workspaceId),
    queryFn: () => workspaceService.getWorkspaceRole(workspaceId),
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
