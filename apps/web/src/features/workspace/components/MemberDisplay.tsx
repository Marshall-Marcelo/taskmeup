import type { WorkspaceMembers } from '@taskmeup/shared';
import { Ellipsis } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item';

type Props = {
  member: WorkspaceMembers;
};

const MemberDisplay = ({ member }: Props) => {
  const formmatedRole = member.role.toUpperCase();
  return (
    <Item className="border border-gray-200">
      <ItemHeader className="font-semibold">
        {member.firstName} {member.lastName}
        <Button variant="ghost">
          <Ellipsis />
        </Button>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>{member.email}</ItemTitle>
        <ItemDescription>{formmatedRole}</ItemDescription>
      </ItemContent>
    </Item>
  );
};

export default MemberDisplay;
