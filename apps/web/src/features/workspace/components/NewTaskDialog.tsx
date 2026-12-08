import { useForm } from '@tanstack/react-form';
import type {
  NewTask,
  SelectedTaskMembers,
  WorkspaceMembers,
} from '@taskmeup/shared';
import { NewTaskSchema } from '@taskmeup/shared';
import { formatISO } from 'date-fns';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useCreateNewTask } from '@/features/task';
import { useWorkspaceContext } from '@/hooks/useWorkspaceContext';
import { formatHumanReadableDate } from '@/lib/date';

type Props = {
  members: WorkspaceMembers[] | undefined;
  isFetchingMembers: boolean;
};

const NewTaskDialog = ({ members, isFetchingMembers }: Props) => {
  const { workspaceId } = useWorkspaceContext();
  const { mutate: createNewTask, isPending: isCreatingTask } =
    useCreateNewTask(workspaceId);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<SelectedTaskMembers[]>(
    [],
  );
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const handleMemberSelect = (member: SelectedTaskMembers) => {
    const isMemberSelected = selectedMembers.some(
      (existing) => existing.value === member.value,
    );

    if (isMemberSelected) return;

    setSelectedMembers((prev) => [...prev, member]);
  };

  const handleDeleteMember = (member: SelectedTaskMembers) => {
    setSelectedMembers((prev) =>
      prev.filter((existing) => existing.value !== member.value),
    );
  };

  const handleFormReset = () => {
    form.reset();
    setSelectedMembers([]);
  };

  const form = useForm({
    defaultValues: {
      workspaceId: workspaceId,
      taskName: '',
      taskDescription: '',
      status: 'todo',
      priority: 'low',
      dueDate: null,
      members: [],
    } as NewTask,
    validators: {
      onSubmit: NewTaskSchema,
    },
    onSubmit: ({ value }) => {
      const selectedMembersId =
        selectedMembers.length > 0
          ? selectedMembers.map((member) => member.value)
          : null;

      const newTask: NewTask = {
        workspaceId: value.workspaceId,
        taskName: value.taskName,
        taskDescription: value.taskDescription,
        status: value.status,
        priority: value.priority,
        dueDate: value.dueDate,
        members: selectedMembersId,
      };

      createNewTask(newTask, {
        onSuccess: (data) => {
          handleFormReset();
          setIsOpen(false);
          toast.success(data.message);
        },
        onError: (data) => {
          toast.error(data.message);
        },
      });
    },
  });

  if (!members || isFetchingMembers) {
    return <Spinner />;
  }

  const statusItems = [
    { label: 'To-Do', value: 'todo' },
    { label: 'On Going', value: 'ongoing' },
    { label: 'In Review', value: 'review' },
    { label: 'Cancelled', value: 'cancelled' },
    { label: 'Completed', value: 'completed' },
  ];

  const priorityItems = [
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
  ];

  const parsedMembers: SelectedTaskMembers[] = members.map((member) => ({
    label: `${member.firstName} ${member.lastName}`,
    value: member.userId,
  }));

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);

        if (!open) {
          handleFormReset();
        }
      }}
    >
      <DialogTrigger
        render={
          <Button className={'w-fit'} variant="outline">
            <Plus /> New Task
          </Button>
        }
      ></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className={'text-lg'}>Create New Task</DialogTitle>
        </DialogHeader>
        <ScrollArea className={'h-125 pr-3'}>
          <form
            id="new-task-form"
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.Field
                name="taskName"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Task Name</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="New Task"
                        autoComplete="off"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="taskDescription"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Task Description
                      </FieldLabel>
                      <Textarea
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Task Description"
                        autoComplete="off"
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="members"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <>
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          Assigned To
                        </FieldLabel>
                        <Select
                          onValueChange={(value) => {
                            const member = parsedMembers.find(
                              (member) => member.value === (value as string),
                            );
                            if (member) handleMemberSelect(member);
                          }}
                        >
                          <SelectTrigger id={field.name}>
                            <SelectValue>
                              {selectedMembers.length} Members
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {parsedMembers?.map((member) => (
                                <SelectItem
                                  key={member.value}
                                  value={member.value}
                                >
                                  {member.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        {selectedMembers.length > 0 && (
                          <div className="flex gap-2 flex-wrap">
                            {selectedMembers.map((member) => (
                              <>
                                <Badge
                                  key={member.value}
                                  className="p-2"
                                  variant="secondary"
                                >
                                  {member.label}

                                  <Button
                                    nativeButton={true}
                                    variant="ghost"
                                    type="button"
                                    onClick={() => handleDeleteMember(member)}
                                    className="hover:text-destructive p-0"
                                  >
                                    <X />
                                  </Button>
                                </Badge>
                              </>
                            ))}
                          </div>
                        )}
                      </Field>
                    </>
                  );
                }}
              />
              <form.Field
                name="status"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Task Status</FieldLabel>
                      <Select
                        items={statusItems}
                        name={field.name}
                        value={field.state.value}
                        onValueChange={(value) => {
                          if (value !== null) {
                            field.handleChange(value);
                          }
                        }}
                      >
                        <SelectTrigger id={field.name}>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {statusItems.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="priority"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Task Priority
                      </FieldLabel>
                      <Select
                        items={priorityItems}
                        name={field.name}
                        value={field.state.value}
                        onValueChange={(value) => {
                          if (value !== null) {
                            field.handleChange(value);
                          }
                        }}
                      >
                        <SelectTrigger id={field.name}>
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {priorityItems.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="dueDate"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Due Date</FieldLabel>
                      <Popover
                        open={isCalendarOpen}
                        onOpenChange={setIsCalendarOpen}
                      >
                        <PopoverTrigger
                          className={
                            'text-start bg-[#f1f3f4] px-3 py-2 rounded-3xl'
                          }
                        >
                          {field.state.value !== null
                            ? formatHumanReadableDate(
                                new Date(field.state.value),
                              )
                            : 'Select'}
                        </PopoverTrigger>
                        <PopoverContent>
                          <Calendar
                            id={field.name}
                            onSelect={(e) => {
                              if (e !== undefined) {
                                field.handleChange(formatISO(e));
                                setIsCalendarOpen(false);
                              }
                            }}
                            className="w-full"
                            mode="single"
                            timeZone={timeZone}
                          />
                        </PopoverContent>
                      </Popover>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
            </FieldGroup>
          </form>
          <DialogFooter className="pt-7">
            <Field className="justify-end" orientation={'horizontal'}>
              <Button
                disabled={isCreatingTask}
                className={'px-6'}
                type="button"
                variant={'outline'}
                onClick={handleFormReset}
              >
                Reset
              </Button>
              <Button
                disabled={isCreatingTask}
                className={'px-6'}
                type="submit"
                form="new-task-form"
              >
                Submit
              </Button>
            </Field>
          </DialogFooter>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default NewTaskDialog;
