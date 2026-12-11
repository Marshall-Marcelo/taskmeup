import { createFileRoute, notFound, redirect } from '@tanstack/react-router';

import { Spinner } from '@/components/ui/spinner';
import ConversationPage from '@/features/messaging/pages/ConversationPage';
import { messageService } from '@/features/messaging/service/message';

export const Route = createFileRoute('/(app)/messages/convo/$conversationId')({
  pendingComponent: () => <Spinner />,
  loader: async ({ params }) => {
    const isExist = await messageService.doesConversationExist(
      params.conversationId,
    );

    if (!isExist) {
      throw notFound();
    }

    const isMember = await messageService.isConversationMember(
      params.conversationId,
    );

    if (!isMember) {
      throw redirect({ to: '/forbidden' });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { conversationId } = Route.useParams();
  return <ConversationPage conversationId={conversationId} />;
}
