import { Button } from '@/components/ui/button';
import { Item, ItemContent, ItemGroup, ItemTitle } from '@/components/ui/item';
import { Spinner } from '@/components/ui/spinner';
import { useGetWorkspaceNotices } from '@/features/workspace/hooks/useWorkspace';
import { formatHumanReadableDateWithTime } from '@/lib/date';

const WorkspaceNotices = ({ workspaceId }: { workspaceId: string }) => {
  const { data, isPending, isError, refetch } =
    useGetWorkspaceNotices(workspaceId);

  if (isPending) return <Spinner />;
  if (isError) {
    return (
      <div role="alert">
        Could not load notices.
        <Button variant="link" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }
  if (!data.length) {
    return <p className="text-sm text-muted-foreground">No notices yet.</p>;
  }

  return (
    <ItemGroup className="gap-3">
      {data.map(({ noticeId, createdBy, createdAt, noticeContent }) => (
        <Item key={noticeId} variant="outline">
          <ItemContent className="min-w-0 gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <ItemTitle className="font-bold">
                {createdBy.firstName} {createdBy.lastName}
              </ItemTitle>
              <time
                dateTime={createdAt}
                className="text-xs text-muted-foreground"
              >
                {formatHumanReadableDateWithTime(createdAt)}
              </time>
            </div>
            <p className="whitespace-pre-wrap wrap-anywhere">{noticeContent}</p>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
};

export default WorkspaceNotices;
