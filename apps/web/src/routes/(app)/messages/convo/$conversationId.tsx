import { createFileRoute } from '@tanstack/react-router';

import ConversationPage from '@/features/messaging/pages/ConversationPage';

export const Route = createFileRoute('/(app)/messages/convo/$conversationId')({
  component: RouteComponent,
});

function RouteComponent() {
  const { conversationId } = Route.useParams();
  return <ConversationPage conversationId={conversationId} />;
}
