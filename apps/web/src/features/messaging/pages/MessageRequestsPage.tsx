import { Link } from '@tanstack/react-router';
import { FaceSlightlyFrowning } from 'lucide-react';

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@/components/ui/item';
import { Spinner } from '@/components/ui/spinner';
import { useGetMessageRequests } from '@/features/messaging/hooks/useMessage';
import { notificationTimeDateDisplay } from '@/lib/date';

const MessageRequestsPage = () => {
  const { data = [], isPending } = useGetMessageRequests();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Message Requests</h1>
      {data.length > 0 ? (
        <ItemGroup>
          {isPending ? (
            <Spinner />
          ) : (
            data.map((msgReq) => (
              <Link
                to="/messages/convo/$conversationId"
                params={{ conversationId: msgReq.conversationId }}
              >
                <Item key={msgReq.conversationId} variant={'outline'}>
                  <ItemContent>
                    <ItemTitle>
                      {msgReq.sender.firstName} {msgReq.sender.lastName}
                    </ItemTitle>
                    <ItemDescription>
                      {notificationTimeDateDisplay(msgReq.createdAt)}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              </Link>
            ))
          )}
        </ItemGroup>
      ) : (
        <div className="grid place-items-center">
          <FaceSlightlyFrowning />
          <span>No message requests found</span>
        </div>
      )}
    </div>
  );
};

export default MessageRequestsPage;
