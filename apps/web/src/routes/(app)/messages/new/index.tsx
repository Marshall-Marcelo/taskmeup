import { createFileRoute } from '@tanstack/react-router';

import SearchUserNewMessage from '@/features/messaging/pages/SearchUserNewMessage';

export const Route = createFileRoute('/(app)/messages/new/')({
  component: RouteComponent,
});

function RouteComponent() {
  return <SearchUserNewMessage />;
}
