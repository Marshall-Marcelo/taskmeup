import { createFileRoute } from '@tanstack/react-router';

import UserWorkspaceInvitesPage from '@/features/workspace/pages/UserWorkspaceInvitesPage';

export const Route = createFileRoute('/(app)/invites/')({
  component: RouteComponent,
});

function RouteComponent() {
  return <UserWorkspaceInvitesPage />;
}
