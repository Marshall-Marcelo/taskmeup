import React from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { useGetUserInvites } from '@/features/workspace/hooks/useWorkspace';
import { formatHumanReadableDateWithTime } from '@/lib/date';

const UserWorkspaceInvitesPage = () => {
  const { data: invites = [], isPending: isFetchingInvites } =
    useGetUserInvites();

  if (isFetchingInvites) return <Spinner />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col">
        <h1 className="text-2xl font-semibold">Workspace Invitations</h1>
        <h2 className="text-xs text-muted-foreground">
          View invitations from different workspaces
        </h2>
      </div>
      <div className="flex flex-col">
        {invites.length > 0 ? (
          invites.map((invite) => {
            const fullName = `${invite.invitedBy.firstName} ${invite.invitedBy.lastName}`;
            return (
              <Card>
                <CardHeader>
                  <CardTitle>{invite.workspace.workspaceName}</CardTitle>
                  <CardDescription className="flex flex-col">
                    <span>Invited by: {fullName}</span>
                    <span>
                      Invited at:{' '}
                      {formatHumanReadableDateWithTime(invite.createdAt)}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardFooter className="justify-end gap-2">
                  <Button className="px-6" variant={'destructive'}>
                    Decline
                  </Button>
                  <Button className="px-6">Accept</Button>
                </CardFooter>
              </Card>
            );
          })
        ) : (
          <span>You don't have invites "-"</span>
        )}
      </div>
    </div>
  );
};

export default UserWorkspaceInvitesPage;
