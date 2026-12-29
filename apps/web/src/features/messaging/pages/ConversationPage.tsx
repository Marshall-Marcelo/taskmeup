import type { GroupedMessages } from '@taskmeup/shared';
import { cn } from 'cn';
import { SendHorizontal } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { Bubble, BubbleContent } from '@/components/ui/bubble';
import { Button } from '@/components/ui/button';
import {
  Message,
  MessageContent,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/features/auth';
import {
  useGetConversationDetails,
  useGetConversationMessages,
} from '@/features/messaging/hooks/useMessage';
import {
  useAcceptMessageRequest,
  useDeclineMessageRequest,
  useSendConversationMessage,
} from '@/features/messaging/hooks/useMessage';
import { useConversationSocket } from '@/hooks/useConversationSocket';
import { useMessageSocket } from '@/hooks/useMessageSocket';

type Props = {
  conversationId: string;
};

const ConversationPage = ({ conversationId }: Props) => {
  useConversationSocket(conversationId);
  useMessageSocket(conversationId);
  const { user } = useAuth();
  const {
    data: paginatedMessages,
    isPending: isFetchingMessages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetConversationMessages(conversationId);
  const { data: conversation } = useGetConversationDetails(conversationId);

  const { mutate: sendMessage, isPending: isSendingMessage } =
    useSendConversationMessage(conversationId);
  const { mutate: acceptRequest, isPending: isAcceptingRequest } =
    useAcceptMessageRequest();

  const { mutate: declineRequest, isPending: isDecliningRequest } =
    useDeclineMessageRequest();

  const [message, setMessage] = useState('');
  const [observerElement, setObserverElement] = useState<HTMLDivElement | null>(
    null,
  );

  const messages =
    paginatedMessages?.pages
      .slice()
      .reverse()
      .flatMap((page) => page.data) ?? [];

  const groupedMessages: GroupedMessages[] = [];

  for (let i = 0; i < messages.length; i++) {
    const lastGroup = groupedMessages.at(-1);

    if (lastGroup?.sender.userId === messages[i].sender.userId) {
      lastGroup?.messages.push(messages[i]);
    } else {
      groupedMessages.push({
        sender: messages[i].sender,
        messages: [messages[i]],
      });
    }
  }

  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const previousScrollPosition = useRef<{
    scrollHeight: number;
    scrollTop: number;
  } | null>(null);
  const isLoadingOlderMessages = useRef(false);

  const getScrollViewport = () => {
    return scrollAreaRef.current?.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"], [data-radix-scroll-area-viewport]',
    );
  };

  useLayoutEffect(() => {
    if (previousScrollPosition.current) return;

    bottomRef.current?.scrollIntoView({
      behavior: 'instant',
    });
  }, [messages.length]);

  useLayoutEffect(() => {
    const previous = previousScrollPosition.current;

    if (!previous) return;

    const viewport = getScrollViewport();

    if (!viewport) return;

    const heightDifference = viewport.scrollHeight - previous.scrollHeight;

    viewport.scrollTop = previous.scrollTop + heightDifference;

    previousScrollPosition.current = null;
  }, [paginatedMessages?.pages.length]);

  useEffect(() => {
    if (!observerElement) return;

    const viewport = getScrollViewport();

    if (!viewport) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          console.log('Intersection:', entries[0].isIntersecting);

          const loadOlderMessages = async () => {
            const viewport = getScrollViewport();

            if (
              !viewport ||
              !hasNextPage ||
              isFetchingNextPage ||
              isLoadingOlderMessages.current
            ) {
              return;
            }

            isLoadingOlderMessages.current = true;

            previousScrollPosition.current = {
              scrollHeight: viewport.scrollHeight,
              scrollTop: viewport.scrollTop,
            };

            try {
              await fetchNextPage();
            } finally {
              isLoadingOlderMessages.current = false;
            }
          };

          loadOlderMessages();
        }
      },
      {
        root: viewport,
        rootMargin: '100px',
        threshold: 0,
      },
    );
    observer.observe(observerElement);

    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, observerElement]);

  const handleSendMessage = () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isSendingMessage) return;

    sendMessage(trimmedMessage, {
      onSuccess: () => {
        setMessage('');
      },
    });
  };

  const handleAccept = () => {
    acceptRequest(conversationId, {
      onSuccess: () => {
        window.location.reload();
      },
    });
  };

  const handleDecline = () => {
    declineRequest(conversationId, {
      onSuccess: () => {
        window.location.reload();
      },
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <span className="font-semibold">
        {conversation?.conversationType === 'direct'
          ? `${conversation.recipient.firstName} ${conversation.recipient.lastName}`
          : conversation?.workspaceName}
      </span>
      <div ref={scrollAreaRef}>
        <ScrollArea className="h-[calc(100dvh-275px)] pr-4">
          <div className="flex flex-col justify-end min-h-full gap-2">
            <div ref={setObserverElement}>
              {isFetchingMessages && <Spinner />}
            </div>
            {groupedMessages.map((group, i) => (
              <MessageGroup key={group.sender.userId + i}>
                <MessageHeader
                  className={cn(
                    '',
                    group.sender.userId === user?.userId
                      ? 'justify-end'
                      : 'justify-start',
                  )}
                >
                  {group.sender.firstName}
                </MessageHeader>
                {group.messages.map((message) => (
                  <Message
                    key={message.messageId}
                    align={
                      message.sender.userId === user?.userId ? 'end' : 'start'
                    }
                  >
                    <MessageContent>
                      <Bubble
                        variant={
                          message.sender.userId === user?.userId
                            ? 'default'
                            : 'secondary'
                        }
                      >
                        <BubbleContent>{message.messageContent}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                ))}
              </MessageGroup>
            ))}
          </div>
          <div ref={bottomRef} />
        </ScrollArea>
      </div>

      {conversation?.conversationType === 'direct' &&
      conversation?.status === 'pending' &&
      conversation?.requestRecipient === user?.userId ? (
        <div className="flex justify-center gap-6">
          <Button
            disabled={isDecliningRequest}
            onClick={handleDecline}
            className="px-6"
            variant="destructive"
          >
            Decline
          </Button>
          <Button
            disabled={isAcceptingRequest}
            onClick={handleAccept}
            className="px-6"
          >
            Accept
          </Button>
        </div>
      ) : conversation?.status === 'denied' ? (
        <div className="flex flex-col gap-1 items-center">
          <span className="text-center text-sm text-muted-foreground">
            Message request declined.
          </span>
          <Button
            onClick={handleAccept}
            disabled={isAcceptingRequest}
            className={'w-fit px-6'}
          >
            Accept
          </Button>
        </div>
      ) : (
        <div className="relative">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="pr-10"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Button onClick={handleSendMessage} variant="ghost" size="icon">
              <SendHorizontal className="size-5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationPage;
