import { useForm } from '@tanstack/react-form';
import type {
  SelectedTaskMembers,
  Task,
  TaskStatus,
  UpdateTask,
  WorkspaceMembers,
} from '@taskmeup/shared';
import { UpdateTaskSchema } from '@taskmeup/shared';
import { cn } from 'cn';
import { formatISO } from 'date-fns';
import { Check, ChevronRight, Edit, Pen, Trash, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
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
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@/components/ui/item';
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
import TaskDisplayBadge from '@/features/task/components/TaskDisplayBadge';
import {
  useTaskAction,
  useUpdateSelectedTask,
} from '@/features/task/hooks/useTask';
import { formatDeadline, formatHumanReadableDate } from '@/lib/date';

export interface TaskDisplayProps extends Task {
  workspaceMembers?: WorkspaceMembers[] | undefined;
  isFetchingWorkspaceMembers?: boolean;
  displayActions?: boolean;
  canDelete?: boolean;
}

const TaskDisplay = ({
  taskId,
  workspaceId,
  taskName,
  taskDescription,
  createdBy,
  status,
  priority,
  dueDate,
  createdAt,
  updatedAt,
  members,
  taskCreator,
  workspaceMembers,
  isFetchingWorkspaceMembers,
  canDelete,
  displayActions = true,
}: TaskDisplayProps) => {
  const statusBackground: Record<TaskStatus, string> = {
    todo: 'bg-gray-500 ',
    ongoing: 'bg-yellow-500',
    review: 'bg-yellow-500',
    cancelled: 'bg-red-500',
    completed: 'bg-blue-500',
  };
  return (
    <div className="flex flex-row justify-between items-center rounded-md shadow p-2">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1 ">
          <div
            className={cn(
              'rounded-full h-2 w-2 bg-black',
              statusBackground[status],
            )}
          ></div>
          <span className="font-semibold">{taskName}</span>
        </div>
        {status === 'completed' ? (
          'Finished'
        ) : (
          <span>{formatDeadline(dueDate)}</span>
        )}
      </div>
      <TaskInformationDialog
        taskId={taskId}
        workspaceId={workspaceId}
        taskName={taskName}
        taskDescription={taskDescription}
        createdBy={createdBy}
        status={status}
        priority={priority}
        dueDate={dueDate}
        createdAt={createdAt}
        updatedAt={updatedAt}
        members={members}
        taskCreator={taskCreator}
        workspaceMembers={workspaceMembers}
        isFetchingWorkspaceMembers={isFetchingWorkspaceMembers}
        canDelete={canDelete}
        displayActions={displayActions}
      />
    </div>
  );
};

const TaskInformationDialog = ({
  taskId,
  workspaceId,
  taskName,
  taskDescription,
  createdBy,
  status,
  priority,
  dueDate,
  createdAt,
  updatedAt,
  members,
  taskCreator,
  workspaceMembers = [],
  isFetchingWorkspaceMembers,
  displayActions,
  canDelete,
}: TaskDisplayProps) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { mutate: runAction, isPending } = useTaskAction(workspaceId, taskId);
  const [isEditEnabled, setIsEditEnabled] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { mutate: updateTask, isPending: isUpdatingTask } =
    useUpdateSelectedTask(workspaceId);

  const initialAssignedMembersId =
    members.length > 0 ? members.map((member) => member.userId) : null;

  const allMembers: SelectedTaskMembers[] = workspaceMembers?.map((member) => ({
    label: `${member.firstName} ${member.lastName}`,
    value: member.userId,
  }));

  const initialExistingMembers: SelectedTaskMembers[] = allMembers.filter(
    (all) => members.some((selected) => all.value === selected.userId),
  );

  const [selectedMembers, setSelectedMembers] = useState<SelectedTaskMembers[]>(
    initialExistingMembers,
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

  const handleDialogClose = () => {
    form.reset();
    setSelectedMembers(initialExistingMembers);
    setIsEditEnabled(false);
    setConfirmDelete(false);
    setIsDialogOpen(false);
  };

  const handleAction = (action: 'complete' | 'delete') => {
    runAction(action, {
      onSuccess: (data) => {
        handleDialogClose();
        toast.success(data.message);
      },
      onError: (error) => toast.error(error.message),
    });
  };

  const handleFormReset = () => {
    form.reset();
    setSelectedMembers(initialExistingMembers);
  };

  const form = useForm({
    defaultValues: {
      taskId,
      workspaceId,
      taskName,
      taskDescription,
      status,
      priority,
      dueDate,
      members: initialAssignedMembersId,
    } as UpdateTask,
    validators: {
      onSubmit: UpdateTaskSchema,
    },
    onSubmit: ({ value }) => {
      const selectedMembersId =
        selectedMembers.length > 0
          ? selectedMembers.map((member) => member.value)
          : null;

      const updatedTask: UpdateTask = {
        taskId: value.taskId,
        workspaceId: value.workspaceId,
        taskName: value.taskName,
        taskDescription: value.taskDescription,
        status: value.status,
        priority: value.priority,
        dueDate: value.dueDate,
        members: selectedMembersId,
      };

      updateTask(updatedTask, {
        onSuccess: (data) => {
          handleDialogClose();
          toast.success(data.message);
        },
        onError: (data) => {
          toast.error(data.message);
        },
      });
    },
  });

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

  return (
    <Dialog
      open={isDialogOpen}
      onOpenChange={(open) =>
        open ? setIsDialogOpen(true) : handleDialogClose()
      }
    >
      <DialogTrigger
        nativeButton={false}
        render={<ChevronRight />}
      ></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className={'text-lg'}>
            {isEditEnabled ? (
              <span>
                Editing <span className="font-bold">{taskName}</span>
              </span>
            ) : (
              <span>
                Viewing <span className="font-bold">{taskName}</span>
              </span>
            )}
          </DialogTitle>
          <Field>
            <div className="flex gap-2">
              <TaskDisplayBadge value={status} valueKey={'status'} />
              <TaskDisplayBadge value={priority} valueKey={'priority'} />
            </div>
            {confirmDelete ? (
              <>
                <p>Permanently delete this task for everyone?</p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    disabled={isPending}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={isPending}
                    onClick={() => handleAction('delete')}
                  >
                    Delete task
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex gap-2">
                {displayActions && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={isEditEnabled ? 'Cancel editing' : 'Edit task'}
                    disabled={isPending || isUpdatingTask}
                    onClick={() => {
                      setIsEditEnabled(!isEditEnabled);
                      handleFormReset();
                    }}
                  >
                    {isEditEnabled ? <Pen /> : <Edit />}
                  </Button>
                )}
                {!isEditEnabled && canDelete && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete task"
                    disabled={isPending}
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash className="text-destructive" />
                  </Button>
                )}
                {!isEditEnabled && status !== 'completed' && (
                  <Button
                    variant="ghost"
                    disabled={isPending}
                    onClick={() => handleAction('complete')}
                  >
                    <Check className="text-green-500" />
                  </Button>
                )}
              </div>
            )}
          </Field>
        </DialogHeader>
        {isEditEnabled ? (
          <>
            <ScrollArea className={'h-125 pr-3'}>
              <form
                id="update-task-form"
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
                          <FieldLabel htmlFor={field.name}>
                            Task Name
                          </FieldLabel>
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
                                const member = allMembers.find(
                                  (member) =>
                                    member.value === (value as string),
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
                                {isFetchingWorkspaceMembers ? (
                                  <Spinner />
                                ) : (
                                  <SelectGroup>
                                    {allMembers?.map((member) => (
                                      <SelectItem
                                        key={member.value}
                                        value={member.value}
                                      >
                                        {member.label}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                )}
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
                                        onClick={() =>
                                          handleDeleteMember(member)
                                        }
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
                          <FieldLabel htmlFor={field.name}>
                            Task Status
                          </FieldLabel>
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
                                  <SelectItem
                                    key={item.value}
                                    value={item.value}
                                  >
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
                                  <SelectItem
                                    key={item.value}
                                    value={item.value}
                                  >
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
                    onClick={handleFormReset}
                    disabled={isUpdatingTask}
                    className={'px-6'}
                    type="button"
                    variant={'outline'}
                  >
                    Reset
                  </Button>
                  <Button
                    disabled={isUpdatingTask}
                    className={'px-6'}
                    type="submit"
                    form="update-task-form"
                  >
                    Submit
                  </Button>
                </Field>
              </DialogFooter>
            </ScrollArea>
          </>
        ) : (
          <>
            <ItemGroup>
              <Item className="p-0">
                <ItemContent>
                  <ItemTitle>Task Description</ItemTitle>
                  <ItemDescription>{taskDescription}</ItemDescription>
                </ItemContent>
              </Item>
              <Item className="p-0">
                <ItemContent>
                  <ItemTitle>Assigned To</ItemTitle>
                  {members.length > 0 ? (
                    members.map((member) => (
                      <ItemDescription key={member.userId}>
                        {member.firstName} {member.lastName}
                      </ItemDescription>
                    ))
                  ) : (
                    <ItemDescription>Not Specified</ItemDescription>
                  )}
                </ItemContent>
              </Item>
              <Accordion className="bg-white p-0">
                <AccordionItem>
                  <AccordionTrigger>Details</AccordionTrigger>
                  <AccordionContent>
                    <Item className="p-0">
                      <ItemContent className="flex flex-row justify-between">
                        <ItemTitle key={createdBy}>Created By</ItemTitle>
                        <ItemDescription>
                          {taskCreator.firstName} {taskCreator.lastName}
                        </ItemDescription>
                      </ItemContent>
                    </Item>
                    <Item className="p-0">
                      <ItemContent className="flex flex-row justify-between">
                        <ItemTitle>Due Date</ItemTitle>
                        <ItemDescription>
                          {!dueDate
                            ? 'Not Specified'
                            : formatHumanReadableDate(dueDate)}
                        </ItemDescription>
                      </ItemContent>
                    </Item>

                    <Item className="p-0">
                      <ItemContent className="flex flex-row justify-between">
                        <ItemTitle>Task Created</ItemTitle>
                        <ItemDescription>
                          {formatHumanReadableDate(createdAt)}
                        </ItemDescription>
                      </ItemContent>
                    </Item>
                    <Item className="p-0">
                      <ItemContent className="flex flex-row justify-between">
                        <ItemTitle>Last Updated</ItemTitle>
                        <ItemDescription>
                          {!updatedAt
                            ? 'Never'
                            : formatHumanReadableDate(updatedAt)}
                        </ItemDescription>
                      </ItemContent>
                    </Item>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </ItemGroup>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TaskDisplay;
