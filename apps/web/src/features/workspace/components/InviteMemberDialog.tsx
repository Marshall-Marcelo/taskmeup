import { InviteMemberSchema } from '@taskmeup/shared';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useInviteUser } from '@/features/workspace/hooks/useWorkspace';
import { useWorkspaceContext } from '@/hooks/useWorkspaceContext';
const InviteMemberDialog = () => {
  const { workspaceId } = useWorkspaceContext();
  const [isOpen, setIsOpen] = useState(false);
  const [userInput, setUserInput] = useState<string>('');
  const [error, setError] = useState('');

  const { mutate: inviteUser, isPending: isInvitingUser } =
    useInviteUser(workspaceId);

  const handleSubmit = () => {
    const result = InviteMemberSchema.safeParse({
      userEmailOrIdInput: userInput,
    });

    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    const { userEmailOrIdInput } = result.data;

    inviteUser(userEmailOrIdInput, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });

    setError('');
    setUserInput('');
    setIsOpen(false);
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);

        if (!open) {
          setUserInput('');
          setError('');
        }
      }}
    >
      <DialogTrigger
        render={
          <Button className={'w-fit'} variant={'outline'}>
            <Plus /> Invite
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle className={'text-lg'}>Invite New Member</DialogTitle>
        </DialogHeader>
        <Field>
          <FieldLabel>Email / User ID</FieldLabel>
          <Input
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="john.doe@sample.com"
          />
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <DialogFooter>
          <Button
            disabled={isInvitingUser}
            onClick={handleSubmit}
            className="w-fit ml-auto px-6"
          >
            {isInvitingUser ? <Spinner /> : 'Submit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default InviteMemberDialog;
