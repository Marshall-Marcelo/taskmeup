import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@/components/ui/item';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useGetDirectConversations,
  useGetGroupConversations,
} from '@/features/messaging/hooks/useMessage';
import { notificationTimeDateDisplay } from '@/lib/date';

const NoConversations = () => (
  <p role="status" className="p-4 text-center text-sm text-muted-foreground">
    No Conversation Found
  </p>
);

const MessagePage = () => {
  const [activeTab, setActiveTab] = useState('direct');

  const {
    data: directConversations = [],
    isSuccess: directLoaded,
    isPending: isFetchingDirectConversations,
  } = useGetDirectConversations(activeTab);

  const {
    data: groupConversations = [],
    isSuccess: groupLoaded,
    isPending: isFetchingGroupConversations,
  } = useGetGroupConversations(activeTab);

  return (
    <div className="flex flex-col gap-4">
      <Link className="ml-auto" to="/messages/new">
        <Button className={'w-fit'} variant="outline">
          <Plus /> New Message
        </Button>
      </Link>
      <Tabs
        defaultValue={activeTab}
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <TabsList>
          <TabsTrigger value={'direct'}>Direct</TabsTrigger>
          <TabsTrigger value={'group'}>Group</TabsTrigger>
          <TabsTrigger value={'declined'}>Declined</TabsTrigger>
        </TabsList>
        <TabsContent value={'direct'}>
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Direct Messages</CardTitle>
            </CardHeader>
            {isFetchingDirectConversations ? (
              <Spinner />
            ) : directLoaded && directConversations.length === 0 ? (
              <NoConversations />
            ) : (
              <ItemGroup className="p-4">
                {directConversations.map((convo) => (
                  <Link
                    key={convo.recipient.userId}
                    to="/messages/convo/$conversationId"
                    params={{ conversationId: convo.conversationId }}
                  >
                    <Item variant={'outline'}>
                      <ItemContent>
                        <ItemTitle>
                          {convo.recipient.firstName} {convo.recipient.lastName}
                        </ItemTitle>
                        <ItemDescription>
                          {convo.updatedAt
                            ? notificationTimeDateDisplay(convo.updatedAt)
                            : 'New'}
                        </ItemDescription>
                      </ItemContent>
                    </Item>
                  </Link>
                ))}
              </ItemGroup>
            )}
          </Card>
        </TabsContent>
        <TabsContent value={'group'}>
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Group Messages</CardTitle>
            </CardHeader>
            {isFetchingGroupConversations ? (
              <Spinner />
            ) : groupLoaded && groupConversations.length === 0 ? (
              <NoConversations />
            ) : (
              <ItemGroup className="p-4">
                {groupConversations.map((convo) => (
                  <Link
                    key={convo.conversationId}
                    to="/messages/convo/$conversationId"
                    params={{ conversationId: convo.conversationId }}
                  >
                    <Item variant={'outline'}>
                      <ItemContent>
                        <ItemTitle>{convo.workspaceName}</ItemTitle>
                        <ItemDescription>
                          {convo.updatedAt
                            ? notificationTimeDateDisplay(convo.updatedAt)
                            : 'New'}
                        </ItemDescription>
                      </ItemContent>
                    </Item>
                  </Link>
                ))}
              </ItemGroup>
            )}
          </Card>
        </TabsContent>
        <TabsContent value={'declined'}>
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Declined Messages</CardTitle>
            </CardHeader>
            {isFetchingDirectConversations ? (
              <Spinner />
            ) : directLoaded && directConversations.length === 0 ? (
              <NoConversations />
            ) : (
              <ItemGroup className="p-4">
                {directConversations.map((convo) => (
                  <Link
                    key={convo.conversationId}
                    to="/messages/convo/$conversationId"
                    params={{ conversationId: convo.conversationId }}
                  >
                    <Item variant={'outline'}>
                      <ItemContent>
                        <ItemTitle>
                          {convo.recipient.firstName} {convo.recipient.lastName}
                        </ItemTitle>
                        <ItemDescription>
                          {convo.updatedAt
                            ? notificationTimeDateDisplay(convo.updatedAt)
                            : 'New'}
                        </ItemDescription>
                      </ItemContent>
                    </Item>
                  </Link>
                ))}
              </ItemGroup>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MessagePage;
