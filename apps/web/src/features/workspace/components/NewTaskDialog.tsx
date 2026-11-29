import { Button } from '@/components/ui/button';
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
  FieldGroup,
  FieldLabel,
  FieldError,
} from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@tanstack/react-form';
import { NewTaskSchema } from '@taskmeup/shared';
import type { NewTask, SelectedTaskMembers } from '@taskmeup/shared';
import { useWorkspaceContext } from '@/hooks/useWorkspaceContext';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { formatISO } from 'date-fns';
import { formatHumanReadableDate } from '@/lib/date';
import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useCreateNewTask } from '@/features/task';
import { useGetWorkspaceMembers } from '@/features/workspace/hooks/useWorkspace';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';

type Props = {
  isDialogOpen: boolean;
  setIsDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  currentTab: string;
};

const NewTaskDialog = ({
  isDialogOpen,
  setIsDialogOpen,
  currentTab,
}: Props) => {
  const { workspaceId } = useWorkspaceContext();
  const { mutate: createNewTask, isPending: isCreatingTask } =
    useCreateNewTask(workspaceId);
  const { data: members, isPending: isFetchingMembers } =
    useGetWorkspaceMembers(workspaceId, currentTab);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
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
    onSubmit: async ({ value }) => {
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
          setIsDialogOpen(false);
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
    role: member.role,
    email: member.email,
  }));

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger
        render={
          <Button className={'w-fit'} variant="outline">
            <Plus /> New Task
          </Button>
        }
      ></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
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
                              (member) => (member.value = value as string),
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
                                console.log(e, 'Unformatted');
                                console.log(formatISO(e), 'Formatted');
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
