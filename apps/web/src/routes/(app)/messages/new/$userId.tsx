import { createFileRoute, redirect } from '@tanstack/react-router';

import { Spinner } from '@/components/ui/spinner';
import { messageService } from '@/features/messaging/service/message';

export const Route = createFileRoute('/(app)/messages/new/$userId')({
  pendingComponent: () => <Spinner />,
  loader: async ({ params }) => {
    const conversationId = await messageService.getDirectConversationId(
      params.userId,
    );

    if (conversationId) {
      throw redirect({
        to: '/messages/convo/$conversationId',
        params: { conversationId },
      });
    }

    const createdConversationId = await messageService.createDirectConversation(
      params.userId,
    );

    throw redirect({
      to: '/messages/convo/$conversationId',
      params: { conversationId: createdConversationId },
    });
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      Conversation creation route if you see this something bad happened
    </div>
  );
}
