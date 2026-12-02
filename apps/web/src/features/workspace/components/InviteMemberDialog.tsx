import { InviteMemberSchema } from '@taskmeup/shared';
import { Plus } from 'lucide-react';
import { useState } from 'react';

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
const InviteMemberDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userInput, setUserInput] = useState<string>('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const result = InviteMemberSchema.safeParse(userInput);

    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    console.log(result.data);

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
          <Button onClick={handleSubmit} className="w-fit ml-auto px-6">
            Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default InviteMemberDialog;
