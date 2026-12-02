import { useState } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ItemGroup } from '@/components/ui/item';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TaskDisplay } from '@/features/task';
import { useGetWorkspaceTasks } from '@/features/task/hooks/useTask';
import InviteMemberDialog from '@/features/workspace/components/InviteMemberDialog';
import MemberDisplay from '@/features/workspace/components/MemberDisplay';
import NewTaskDialog from '@/features/workspace/components/NewTaskDialog';
import {
  useGetWorkspaceDetails,
  useGetWorkspaceMembers,
} from '@/features/workspace/hooks/useWorkspace';

type Props = {
  workspaceId: string;
};

const SelectedWorkspacePage = ({ workspaceId }: Props) => {
  const [activeTab, setActiveTab] = useState('overview');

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
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
              <CardDescription>Overview</CardDescription>
            </CardHeader>
            <CardContent>Overview</CardContent>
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
                  <>
                    {priority === 'high' && (
                      <div key="high-task" className="flex flex-col gap-1">
                        <h3 className="border-b-2 border-red-500 font-bold">
                          High Priority Tasks
                        </h3>
                        {tasks.length !== 0 ? (
                          tasks.map((task) => (
                            <TaskDisplay
                              key={task.taskId}
                              taskId={task.taskId}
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
                      <div key="medium-task" className="flex flex-col">
                        <h3 className="border-b-2 border-yellow-500 font-bold">
                          Medium Priority Tasks
                        </h3>
                        {tasks.length !== 0 ? (
                          tasks.map((task) => (
                            <TaskDisplay
                              key={task.taskId}
                              taskId={task.taskId}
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
                      <div key="low-task" className="flex flex-col gap-1">
                        <h3 className="border-b-2 border-green-500 font-bold">
                          Low Priority Tasks
                        </h3>
                        {tasks.length !== 0 ? (
                          tasks.map((task) => (
                            <TaskDisplay
                              key={task.taskId}
                              taskId={task.taskId}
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
                      <div key="complete-task" className="flex flex-col gap-1">
                        <h3 className="border-b-2 border-blue-500 font-bold">
                          Completed Tasks
                        </h3>
                        {tasks.length !== 0 ? (
                          tasks.map((task) => (
                            <TaskDisplay
                              key={task.taskId}
                              taskId={task.taskId}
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
                  </>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="members">
          <Card>
            <CardHeader>
              <CardTitle className="flex flex-row items-center justify-between">
                <span>Members</span>
                <InviteMemberDialog />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ItemGroup>
                {workspaceMembers?.map((member) => (
                  <MemberDisplay key={member.userId} member={member} />
                ))}
              </ItemGroup>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
              <CardDescription>Settings</CardDescription>
            </CardHeader>
            <CardContent>Settings</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SelectedWorkspacePage;
