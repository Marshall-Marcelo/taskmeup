import { CreateNoticeSchema } from '@taskmeup/shared';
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
import { Textarea } from '@/components/ui/textarea';
import { useCreateNotice } from '@/features/workspace/hooks/useWorkspace';

const CreateNoticeDialog = ({ workspaceId }: { workspaceId: string }) => {
  const { mutate, isPending } = useCreateNotice(workspaceId);
  const [isOpen, setIsOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (isPending) return;
    const result = CreateNoticeSchema.safeParse({ noticeContent: notice });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    mutate(result.data, {
      onSuccess: (data) => {
        setNotice('');
        setError('');
        setIsOpen(false);
        toast.success(data.message);
      },
      onError: (error) => setError(error.message),
    });
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (isPending) return;
        setIsOpen(open);

        if (!open) {
          setNotice('');
          setError('');
        }
      }}
    >
      <DialogTrigger
        render={
          <Button className={'w-fit'} variant="outline">
            <Plus /> New Notice
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle className={'text-lg'}>Create New Notice</DialogTitle>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="notice-content">Notice Content</FieldLabel>
          <Textarea
            id="notice-content"
            disabled={isPending}
            aria-invalid={!!error}
            placeholder="Meeting in 10 minutes"
            value={notice}
            onChange={(e) => {
              setNotice(e.target.value);
              setError('');
            }}
          />
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <DialogFooter>
          <Button className="px-6" disabled={isPending} onClick={handleSubmit}>
            {isPending ? 'Posting…' : 'Post notice'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateNoticeDialog;
