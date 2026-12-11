import { SendHorizontal } from 'lucide-react';

import { Bubble, BubbleContent } from '@/components/ui/bubble';
import {
  Message,
  MessageContent,
  MessageFooter,
} from '@/components/ui/message';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/features/auth';
import {
  useGetConversationDetails,
  useGetConversationMessages,
} from '@/features/messaging/hooks/useMessage';

type Props = {
  conversationId: string;
};

const ConversationPage = ({ conversationId }: Props) => {
  const { user } = useAuth();
  const {
    data,
    isPending,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetConversationMessages(conversationId);
  const { data: detail } = useGetConversationDetails(conversationId);

  const messages = data?.pages.flatMap((page) => page.data) ?? [];

  console.log(detail);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 h-[calc(100dvh-250px)] overflow-y-auto pr-4">
        <Message align="end">
          <MessageContent>
            <Bubble>
              <BubbleContent>This is a sample</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      </div>
      <div className="relative">
        <Textarea className="pr-10" />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer">
          <SendHorizontal />
        </div>
      </div>
    </div>
  );
};

export default ConversationPage;
