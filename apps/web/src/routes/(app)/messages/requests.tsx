import { createFileRoute } from '@tanstack/react-router';

import MessageRequestsPage from '@/features/messaging/pages/MessageRequestsPage';

export const Route = createFileRoute('/(app)/messages/requests')({
  component: RouteComponent,
});

function RouteComponent() {
  return <MessageRequestsPage />;
}
