import type { WorkspaceMembers } from '@taskmeup/shared';
import { Ellipsis } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useAuth } from '@/features/auth';
import {
  useRemoveMember,
  useSetRoleToMember,
  useSetRoleToModerator,
} from '@/features/workspace/hooks/useWorkspace';
import { useWorkspaceContext } from '@/hooks/useWorkspaceContext';

type Props = {
  member: WorkspaceMembers;
  workspaceId: string;
};

const MemberDisplay = ({ member, workspaceId }: Props) => {
  const { role } = useWorkspaceContext();
  const { user } = useAuth();
  const { mutate: setToMember, isPending: isSettingToMember } =
    useSetRoleToMember(workspaceId);
  const { mutate: setToModerator, isPending: isSettingToModerator } =
    useSetRoleToModerator(workspaceId);
  const { mutate: removeMember, isPending: isRemovingMember } =
    useRemoveMember(workspaceId);

  const handleSetToMember = (memberId: string) => {
    setToMember(memberId, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });
  };

  const handleSetToModerator = (memberId: string) => {
    setToModerator(memberId, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });
  };

  const handleRemoveMember = (memberId: string) => {
    removeMember(memberId, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });
  };

  const formmatedRole = member.role.toUpperCase();
  return (
    <Item className="border border-gray-200">
      <ItemHeader className="font-semibold">
        {member.firstName} {member.lastName}
        {(role === 'moderator' || role === 'owner') &&
          user?.userId !== member.userId && (
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    variant="ghost"
                    disabled={
                      isSettingToMember ||
                      isSettingToModerator ||
                      isRemovingMember
                    }
                  >
                    <Ellipsis />
                  </Button>
                }
              />
              <PopoverContent className={'w-fit'}>
                {member.role === 'member' && role === 'owner' && (
                  <Item
                    onClick={() => handleSetToModerator(member.userId)}
                    className="p-0"
                  >
                    <ItemContent>
                      <ItemTitle>Set to moderator</ItemTitle>
                    </ItemContent>
                  </Item>
                )}
                {member.role === 'moderator' && role === 'owner' && (
                  <Item
                    onClick={() => handleSetToMember(member.userId)}
                    className="p-0"
                  >
                    <ItemContent>
                      <ItemTitle>Set to member</ItemTitle>
                    </ItemContent>
                  </Item>
                )}
                {role === 'owner' && (
                  <Item
                    onClick={() => handleRemoveMember(member.userId)}
                    className="p-0"
                  >
                    <ItemContent>
                      <ItemTitle className="text-red-500">Remove</ItemTitle>
                    </ItemContent>
                  </Item>
                )}
              </PopoverContent>
            </Popover>
          )}
      </ItemHeader>
      <ItemContent>
        <ItemTitle>{member.email}</ItemTitle>
        <ItemDescription>{formmatedRole}</ItemDescription>
      </ItemContent>
    </Item>
  );
};

export default MemberDisplay;
