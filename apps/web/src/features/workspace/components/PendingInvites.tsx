import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@/components/ui/item';
import { Spinner } from '@/components/ui/spinner';
import {
  useCancelWorkspaceInvite,
  useGetWorkspacePendingInvites,
} from '@/features/workspace/hooks/useWorkspace';
import { formatHumanReadableDate } from '@/lib/date';

type Props = {
  workspaceId: string;
  role: string;
};

const PendingInvites = ({ workspaceId, role }: Props) => {
  const { data, isPending, isError, refetch } = useGetWorkspacePendingInvites(
    workspaceId,
    role,
  );
  const cancelInvite = useCancelWorkspaceInvite(workspaceId);

  const handleCancel = (invitationId: string) => {
    cancelInvite.mutate(invitationId, {
      onSuccess: (response) => toast.success(response.message),
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Invitations</CardTitle>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Spinner />
        ) : isError ? (
          <div role="alert">
            Could not load pending invitations.
            <Button variant="link" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : data.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No pending invitations
          </p>
        ) : (
          <ItemGroup>
            {data.map((invite) => (
              <Item key={invite.invitationId} variant="outline">
                <ItemContent>
                  <ItemTitle>
                    {invite.firstName} {invite.lastName}
                  </ItemTitle>
                  <ItemDescription>{invite.email}</ItemDescription>
                  <ItemDescription>
                    Invited {formatHumanReadableDate(invite.createdAt)}
                  </ItemDescription>
                </ItemContent>
                <Button
                  variant="destructive"
                  size="sm"
                  aria-label={`Cancel invite for ${invite.email}`}
                  disabled={cancelInvite.isPending}
                  onClick={() => handleCancel(invite.invitationId)}
                >
                  {cancelInvite.isPending &&
                    cancelInvite.variables === invite.invitationId && (
                      <Spinner />
                    )}
                  Cancel invite
                </Button>
              </Item>
            ))}
          </ItemGroup>
        )}
      </CardContent>
    </Card>
  );
};

export default PendingInvites;
