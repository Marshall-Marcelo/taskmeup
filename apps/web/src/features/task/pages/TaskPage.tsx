import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import TaskDisplay from '@/features/task/components/TaskDisplay';
import { useGetAssignedTasks } from '@/features/task/hooks/useTask';

const TaskPage = () => {
  const { data: workspaces = [], isPending: isFetchingUserTasks } =
    useGetAssignedTasks();

  if (isFetchingUserTasks) return <Spinner />;

  console.log(workspaces);
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Assigned Tasks</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {workspaces.length > 0 ? (
          workspaces.map((workspace) => (
            <div key={workspace.workspaceId} className="flex flex-col gap-1">
              <h1 className="font-bold border-b-2">
                {workspace.workspaceName}
              </h1>
              {workspace.tasks.map((task) => (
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
                  displayActions={false}
                />
              ))}
            </div>
          ))
        ) : (
          <span>Assigned tasks to you will appear here</span>
        )}
      </CardContent>
    </Card>
  );
};

export default TaskPage;
