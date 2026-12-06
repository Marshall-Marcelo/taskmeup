import { Link } from '@tanstack/react-router';
import type { Notification, WorkspaceList } from '@taskmeup/shared';
import { cn } from 'cn';
import { ArrowDown, Bell, Menu, X } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@/components/ui/item';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Spinner } from '@/components/ui/spinner';
import { useAuth } from '@/features/auth';
import { useGetNotifications } from '@/features/user/hooks/useNotification';
import { useGetWorkspaces } from '@/features/workspace/hooks/useWorkspace';
import { useWorkspaceContext } from '@/hooks/useWorkspaceContext';
import { formatHumanReadableDateWithTime } from '@/lib/date';
type Props = {
  className?: string;
};

const HeaderBar = ({ className }: Props) => {
  const { data: workspaces, isPending } = useGetWorkspaces();
  const { data: notifications, isPending: isFetchingNotifications } =
    useGetNotifications();
  const auth = useAuth();

  if (isPending || !workspaces || !notifications || isFetchingNotifications)
    return <Spinner />;

  return (
    <div
      className={cn('shadow-xl p-4 flex flex-row justify-between', className)}
    >
      <HeaderDropdown workspaces={workspaces} />
      <div className="flex gap-4">
        <NotificationDrawer notifications={notifications} />
        <HeaderMenuDropdown firstName={auth.user?.firstName} />
      </div>
    </div>
  );
};

type HeaderDropdownProps = {
  workspaces: WorkspaceList[];
};

const HeaderDropdown = ({ workspaces }: HeaderDropdownProps) => {
  const firstWorkspace: WorkspaceList = {
    workspaceId: workspaces[0].workspaceId,
    workspaceName: workspaces[0].workspaceName,
  };

  const { setWorkspaceId, workspaceName, setWorkspaceName } =
    useWorkspaceContext();

  useEffect(() => {
    setWorkspaceId(firstWorkspace.workspaceId);
    setWorkspaceName(firstWorkspace.workspaceName);
  }, [
    firstWorkspace.workspaceId,
    firstWorkspace.workspaceName,
    setWorkspaceName,
    setWorkspaceId,
  ]);

  const handleClick = (workspaceName: string, workspaceId: string) => {
    setWorkspaceName(workspaceName);
    setWorkspaceId(workspaceId);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        nativeButton={false}
        render={
          <span className="flex items-center gap-1">
            {workspaceName}
            <ArrowDown size={14} />
          </span>
        }
      />
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
          {workspaces.length !== 0 ? (
            workspaces.map((workspace) => (
              <DropdownMenuItem
                onClick={() =>
                  handleClick(workspace.workspaceName, workspace.workspaceId)
                }
                key={workspace.workspaceName}
                className="focus:bg-transparent data-highlighted:bg-transparent"
              >
                {workspace.workspaceName}
              </DropdownMenuItem>
            ))
          ) : (
            <DropdownMenuItem className="focus:bg-transparent data-highlighted:bg-transparent">
              No Workspaces Found
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem className="focus:bg-transparent data-highlighted:bg-transparent">
            <Link to="/workspace/new">Create new workspace</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

type HeaderMenuDropdownProps = {
  firstName?: string;
};

const HeaderMenuDropdown = ({ firstName }: HeaderMenuDropdownProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger nativeButton={false} render={<Menu />} />
      <DropdownMenuContent className="w-max min-w-0">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Hi, {firstName}</DropdownMenuLabel>
          <DropdownMenuItem className="focus:bg-transparent data-highlighted:bg-transparent">
            <Link to="/workspace/new">Settings</Link>
          </DropdownMenuItem>
          <DropdownMenuItem className="focus:bg-transparent data-highlighted:bg-transparent">
            <Link className="text-red-500" to="/workspace/new">
              Log out
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

type NotificationDrawerProps = {
  notifications: Notification[];
};

const NotificationDrawer = ({ notifications }: NotificationDrawerProps) => {
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger nativeButton={false} render={<Bell />} />
      <DrawerContent>
        <DrawerHeader className="flex flex-row justify-between items-center">
          <DrawerTitle>Notifications</DrawerTitle>
          <DrawerClose
            render={
              <Button className={'p-0 h-fit'} variant={'ghost'}>
                <X />
              </Button>
            }
          />
        </DrawerHeader>
        <ScrollArea className="h-[calc(100dvh-50px)]">
          <ItemGroup className="flex flex-col gap-2 p-4">
            {notifications.map((notification) => (
              <Item key={notification.notificationId} variant={'outline'}>
                <ItemContent>
                  <ItemTitle>{notification.title}</ItemTitle>
                  <ItemDescription>{notification.content}</ItemDescription>
                  <span className="self-end text-muted-foreground text-xs">
                    {formatHumanReadableDateWithTime(notification.createdAt)}
                  </span>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  );
};

export default HeaderBar;
