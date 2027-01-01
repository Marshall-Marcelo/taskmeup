import { useState } from 'react';
import { Fragment } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Item, ItemContent, ItemGroup, ItemTitle } from '@/components/ui/item';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TaskDisplay } from '@/features/task';
import { useGetWorkspaceTasks } from '@/features/task/hooks/useTask';
import CreateNoticeDialog from '@/features/workspace/components/CreateNoticeDialog';
import InviteMemberDialog from '@/features/workspace/components/InviteMemberDialog';
import MemberDisplay from '@/features/workspace/components/MemberDisplay';
import NewTaskDialog from '@/features/workspace/components/NewTaskDialog';
import PendingInvites from '@/features/workspace/components/PendingInvites';
import WorkspaceNotices from '@/features/workspace/components/WorkspaceNotices';
import {
  useDeleteWorkspace,
  useGetWorkspaceDetails,
  useGetWorkspaceMembers,
  useRenameWorkspace,
} from '@/features/workspace/hooks/useWorkspace';
import { useWorkspaceContext } from '@/hooks/useWorkspaceContext';
type Props = {
  workspaceId: string;
};

const SelectedWorkspacePage = ({ workspaceId }: Props) => {
  const [activeTab, setActiveTab] = useState('notice');
  const { role } = useWorkspaceContext();
  const isNotMember = role === 'owner' || role === 'moderator';

  const {
    data: workspace,
    isPending: isFetchingWorkspaceDetails,
    isError,
    isFetching,
  } = useGetWorkspaceDetails(workspaceId);

  const { data: tasks, isPending: isFetchingTasks } = useGetWorkspaceTasks(
    workspaceId,
    activeTab,
  );

  const { data: workspaceMembers, isPending: isFetchingMembers } =
    useGetWorkspaceMembers(workspaceId, activeTab);

  if (isError) return <div>Forbidden</div>;
  if (isFetchingWorkspaceDetails || isFetching) return <Spinner />;

  const canInvite = isNotMember && !workspace.isPrimary;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col">
        <h1 className="text-2xl font-semibold">{workspace.workspaceName}</h1>
        <h2 className="text-xs text-muted-foreground">
          {workspace.workspaceId}
        </h2>
      </div>

      <Tabs
        defaultValue={activeTab}
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <TabsList>
          <TabsTrigger value="notice">Notices</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          {role === 'owner' && (
            <TabsTrigger value="settings">Settings</TabsTrigger>
          )}
        </TabsList>
        <TabsContent value="notice">
          <Card>
            <CardHeader className="flex flex-row justify-between">
              <CardTitle>Notices</CardTitle>
              {isNotMember && (
                <CreateNoticeDialog
                  key={workspaceId}
                  workspaceId={workspaceId}
                />
              )}
            </CardHeader>
            <CardContent>
              {activeTab === 'notice' && (
                <WorkspaceNotices workspaceId={workspaceId} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent className="flex flex-col gap-2 items-start" value="tasks">
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="flex flex-row items-center justify-between">
                <span>Tasks</span>
                <NewTaskDialog
                  members={workspaceMembers}
                  isFetchingMembers={isFetchingMembers}
                />
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              {isFetchingTasks ? (
                <Spinner />
              ) : (
                tasks?.map(({ priority, tasks }) => (
                  <Fragment key={priority}>
                    {priority === 'high' && (
                      <div className="flex flex-col gap-1">
                        <h3 className="border-b-2 border-red-500 font-bold">
                          High Priority Tasks
                        </h3>
                        {tasks.length !== 0 ? (
                          tasks.map((task) => (
                            <TaskDisplay
                              key={task.taskId}
                              taskId={task.taskId}
                              canDelete={
                                role === 'owner' || role === 'moderator'
                              }
                              workspaceId={task.workspaceId}
                              taskName={task.taskName}
                              taskDescription={task.taskDescription}
                              createdBy={task.createdBy}
                              status={task.status}
                              priority={task.priority}
                              dueDate={task.dueDate}
                              createdAt={task.createdAt}
                              updatedAt={task.updatedAt}
                              members={task.members}
                              taskCreator={task.taskCreator}
                              workspaceMembers={workspaceMembers}
                              isFetchingWorkspaceMembers={isFetchingMembers}
                            />
                          ))
                        ) : (
                          <>No tasks</>
                        )}
                      </div>
                    )}
                    {priority === 'medium' && (
                      <div className="flex flex-col">
                        <h3 className="border-b-2 border-yellow-500 font-bold">
                          Medium Priority Tasks
                        </h3>
                        {tasks.length !== 0 ? (
                          tasks.map((task) => (
                            <TaskDisplay
                              key={task.taskId}
                              taskId={task.taskId}
                              canDelete={
                                role === 'owner' || role === 'moderator'
                              }
                              workspaceId={task.workspaceId}
                              taskName={task.taskName}
                              taskDescription={task.taskDescription}
                              createdBy={task.createdBy}
                              status={task.status}
                              priority={task.priority}
                              dueDate={task.dueDate}
                              createdAt={task.createdAt}
                              updatedAt={task.updatedAt}
                              members={task.members}
                              taskCreator={task.taskCreator}
                              workspaceMembers={workspaceMembers}
                              isFetchingWorkspaceMembers={isFetchingMembers}
                            />
                          ))
                        ) : (
                          <>No tasks</>
                        )}
                      </div>
                    )}
                    {priority === 'low' && (
                      <div className="flex flex-col gap-1">
                        <h3 className="border-b-2 border-green-500 font-bold">
                          Low Priority Tasks
                        </h3>
                        {tasks.length !== 0 ? (
                          tasks.map((task) => (
                            <TaskDisplay
                              key={task.taskId}
                              taskId={task.taskId}
                              canDelete={
                                role === 'owner' || role === 'moderator'
                              }
                              workspaceId={task.workspaceId}
                              taskName={task.taskName}
                              taskDescription={task.taskDescription}
                              createdBy={task.createdBy}
                              status={task.status}
                              priority={task.priority}
                              dueDate={task.dueDate}
                              createdAt={task.createdAt}
                              updatedAt={task.updatedAt}
                              members={task.members}
                              taskCreator={task.taskCreator}
                              workspaceMembers={workspaceMembers}
                              isFetchingWorkspaceMembers={isFetchingMembers}
                            />
                          ))
                        ) : (
                          <>No tasks</>
                        )}
                      </div>
                    )}
                    {priority === 'completed' && (
                      <div className="flex flex-col gap-1">
                        <h3 className="border-b-2 border-blue-500 font-bold">
                          Completed Tasks
                        </h3>
                        {tasks.length !== 0 ? (
                          tasks.map((task) => (
                            <TaskDisplay
                              key={task.taskId}
                              taskId={task.taskId}
                              canDelete={
                                role === 'owner' || role === 'moderator'
                              }
                              workspaceId={task.workspaceId}
                              taskName={task.taskName}
                              taskDescription={task.taskDescription}
                              createdBy={task.createdBy}
                              status={task.status}
                              priority={task.priority}
                              dueDate={task.dueDate}
                              createdAt={task.createdAt}
                              updatedAt={task.updatedAt}
                              members={task.members}
                              taskCreator={task.taskCreator}
                              workspaceMembers={workspaceMembers}
                              isFetchingWorkspaceMembers={isFetchingMembers}
                            />
                          ))
                        ) : (
                          <>No tasks</>
                        )}
                      </div>
                    )}
                  </Fragment>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="members" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex flex-row items-center justify-between">
                <span>Members</span>
                {canInvite && <InviteMemberDialog />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ItemGroup>
                {workspaceMembers?.map((member) => (
                  <MemberDisplay
                    key={member.userId}
                    member={member}
                    workspaceId={workspace.workspaceId}
                  />
                ))}
              </ItemGroup>
            </CardContent>
          </Card>
          {activeTab === 'members' && canInvite && (
            <PendingInvites workspaceId={workspaceId} role={role} />
          )}
        </TabsContent>
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Workspace Settings</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Item>
                <ItemContent>
                  <ItemTitle>Rename Workspace</ItemTitle>
                  <RenameDialog
                    workspaceName={workspace.workspaceName}
                    workspaceId={workspace.workspaceId}
                  />
                </ItemContent>
              </Item>
              <Item>
                <ItemContent>
                  <ItemTitle>Delete Workspace</ItemTitle>
                  <DeletWorkspaceDialog
                    workspaceId={workspace.workspaceId}
                    workspaceName={workspace.workspaceName}
                  />
                </ItemContent>
              </Item>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

type DialogProps = {
  workspaceName: string;
  workspaceId: string;
};

const RenameDialog = ({ workspaceName, workspaceId }: DialogProps) => {
  const { mutate: rename, isPending } = useRenameWorkspace(workspaceId);
  const [currName, setCurrName] = useState(workspaceName);
  const [open, setIsOpen] = useState(false);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setCurrName(workspaceName);
    }
  };

  const handleSubmit = () => {
    rename(currName, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant={'outline'}>Change</Button>} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename Workspace</DialogTitle>
        </DialogHeader>
        <Input value={currName} onChange={(e) => setCurrName(e.target.value)} />
        <Button
          disabled={
            currName.length === 0 || currName === workspaceName || isPending
          }
          className={'ml-auto w-fit px-6'}
          onClick={handleSubmit}
        >
          Submit
        </Button>
      </DialogContent>
    </Dialog>
  );
};

const DeletWorkspaceDialog = ({ workspaceName, workspaceId }: DialogProps) => {
  const { mutate: deleteWorkspace, isPending } =
    useDeleteWorkspace(workspaceId);
  const [currName, setCurrName] = useState('');
  const [open, setIsOpen] = useState(false);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setCurrName('');
    }
  };

  const handleSubmit = () => {
    deleteWorkspace(undefined, {
      onSuccess: (data) => {
        toast.success(data.message);
        window.location.reload();
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant={'destructive'}>Delete</Button>} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Workspace</DialogTitle>
          <DialogDescription className={'text-xs'}>
            Type <span className="text-red-500 italic">{workspaceName}</span> to
            proceed with deletion
          </DialogDescription>
        </DialogHeader>
        <Input value={currName} onChange={(e) => setCurrName(e.target.value)} />
        <Button
          onClick={handleSubmit}
          disabled={currName !== workspaceName || isPending}
          variant={'destructive'}
          className={'ml-auto w-fit px-6'}
        >
          Submit
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default SelectedWorkspacePage;
