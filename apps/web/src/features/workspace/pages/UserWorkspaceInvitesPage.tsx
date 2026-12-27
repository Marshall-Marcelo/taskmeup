import type { AcceptWorkspaceInvite } from '@taskmeup/shared';
import { FaceSlightlyFrowning } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import {
  useAcceptWorkspaceInvite,
  useDenyWorkspaceInvite,
  useGetUserInvites,
} from '@/features/workspace/hooks/useWorkspace';
import { formatHumanReadableDateWithTime } from '@/lib/date';

const UserWorkspaceInvitesPage = () => {
  const { data: invites = [], isPending: isFetchingInvites } =
    useGetUserInvites();
  const { mutate: acceptInvite, isPending: isAcceptingInvite } =
    useAcceptWorkspaceInvite();
  const { mutate: declineInvite, isPending: isDeclineInvite } =
    useDenyWorkspaceInvite();

  const handleDecline = (invitationId: string) => {
    declineInvite(invitationId, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });
  };

  const handleAccept = (invitationId: string, workspaceId: string) => {
    const invitationDetails: AcceptWorkspaceInvite = {
      invitationId,
      workspaceId,
    };
    acceptInvite(invitationDetails, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });
  };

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
              <Card key={invite.invitationId}>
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
                  <Button
                    disabled={isAcceptingInvite || isDeclineInvite}
                    onClick={() => handleDecline(invite.invitationId)}
                    className="px-6"
                    variant={'destructive'}
                  >
                    Decline
                  </Button>
                  <Button
                    disabled={isAcceptingInvite || isDeclineInvite}
                    onClick={() =>
                      handleAccept(invite.invitationId, invite.workspaceId)
                    }
                    className="px-6"
                  >
                    Accept
                  </Button>
                </CardFooter>
              </Card>
            );
          })
        ) : (
          <div className="grid place-items-center">
            <FaceSlightlyFrowning />
            <span>No workspace invites</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserWorkspaceInvitesPage;
