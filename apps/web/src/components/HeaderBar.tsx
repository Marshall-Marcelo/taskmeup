import { Link } from '@tanstack/react-router';
import type { Notification, WorkspaceList } from '@taskmeup/shared';
import { cn } from 'cn';
import { ArrowDown, Bell, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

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
import { useLogout } from '@/features/auth/hooks/useLogout';
import {
  useDeleteAllNotification,
  useDeleteNotification,
  useGetNotifications,
} from '@/features/user/hooks/useNotification';
import { useGetWorkspaces } from '@/features/workspace/hooks/useWorkspace';
import { useWorkspaceContext } from '@/hooks/useWorkspaceContext';
import { notificationTimeDateDisplay } from '@/lib/date';
type Props = {
  className?: string;
};

const HeaderBar = ({ className }: Props) => {
  const { data: workspaces, isPending: isFetchingWorkspaces } =
    useGetWorkspaces();
  const {
    data: paginatedNotifications,
    isPending: isFetchingNotifications,
    isError: isErrorFetchingNotifications,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetNotifications();
  const auth = useAuth();

  const notifications =
    paginatedNotifications?.pages.flatMap((page) => page.data) ?? [];

  const fetchNextPageNotifications = () => {
    fetchNextPage();
  };

  if (isFetchingWorkspaces || !workspaces) return <Spinner />;

  return (
    <div
      className={cn('shadow-xl p-4 flex flex-row justify-between', className)}
    >
      <HeaderDropdown workspaces={workspaces} />
      <div className="flex gap-4">
        <NotificationDrawer
          notifications={notifications}
          fetchPage={fetchNextPageNotifications}
          isFetchingNotifications={isFetchingNotifications}
          isErrorFetchingNotifications={isErrorFetchingNotifications}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
        />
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
    role: workspaces[0].role,
  };

  const { setWorkspaceId, setWorkspaceName, setRole, workspaceName } =
    useWorkspaceContext();

  useEffect(() => {
    setWorkspaceId(firstWorkspace.workspaceId);
    setWorkspaceName(firstWorkspace.workspaceName);
    setRole(firstWorkspace.role);
  }, [
    firstWorkspace.role,
    firstWorkspace.workspaceId,
    firstWorkspace.workspaceName,
    setWorkspaceName,
    setWorkspaceId,
    setRole,
  ]);

  const handleClick = (
    workspaceName: string,
    workspaceId: string,
    role: string | null | undefined,
  ) => {
    setWorkspaceName(workspaceName);
    setWorkspaceId(workspaceId);
    setRole(role);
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
                  handleClick(
                    workspace.workspaceName,
                    workspace.workspaceId,
                    workspace.role,
                  )
                }
                key={workspace.workspaceName}
                className="focus:bg-transparent data-highlighted:bg-transparent hover:cursor-pointer"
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
  const { mutate: logout, isPending } = useLogout();
  const handleLogout = () => {
    logout();
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger nativeButton={false} render={<Menu />} />
      <DropdownMenuContent className="w-max min-w-0">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Hi, {firstName}</DropdownMenuLabel>
          <DropdownMenuItem className="focus:bg-transparent data-highlighted:bg-transparent">
            <Link to="/settings">Settings</Link>
          </DropdownMenuItem>
          <DropdownMenuItem className="focus:bg-transparent data-highlighted:bg-transparent">
            <Button
              disabled={isPending}
              onClick={handleLogout}
              className="text-red-500 p-0 hover:bg-transparent hover:text-red-500"
              variant={'ghost'}
            >
              Log out
            </Button>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

type NotificationDrawerProps = {
  notifications: Notification[];
  fetchPage: () => void;
  isFetchingNotifications: boolean;
  isErrorFetchingNotifications: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
};

const NotificationDrawer = ({
  notifications,
  fetchPage,
  isFetchingNotifications,
  isErrorFetchingNotifications,
  hasNextPage,
  isFetchingNextPage,
}: NotificationDrawerProps) => {
  const { mutate: deleteNotification, isPending: isDeletingNotification } =
    useDeleteNotification();
  const {
    mutate: deleteAllNotification,
    isPending: isDeletingAllNotification,
  } = useDeleteAllNotification();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [observerElement, setObserverElement] = useState<HTMLDivElement | null>(
    null,
  );

  const handleDeleteNotification = (notificationId: string) => {
    const notifications: string[] = [notificationId];

    deleteNotification(notifications, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });
  };

  const handleDeleteAllNotification = () => {
    deleteAllNotification(undefined, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (data) => {
        toast.error(data.message);
      },
    });
  };

  useEffect(() => {
    if (!observerElement) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          console.log('Intersection:', entries[0].isIntersecting);

          fetchPage();
        }
      },
      {
        root: scrollAreaRef.current,
        rootMargin: '100px',
        threshold: 0,
      },
    );

    observer.observe(observerElement);

    return () => observer.disconnect();
  }, [observerElement, fetchPage, hasNextPage, isFetchingNextPage]);

  if (isErrorFetchingNotifications) return <h1>An Error has occured</h1>;

  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger nativeButton={false} render={<Bell />} />
      <DrawerContent>
        <DrawerHeader className="flex flex-row justify-between items-start">
          <div className="flex flex-col gap-1">
            <DrawerTitle>Notifications</DrawerTitle>
            {notifications.length > 0 && (
              <div className="text-muted-foreground ">
                <Button
                  className={'p-0'}
                  disabled={isDeletingNotification || isDeletingAllNotification}
                  onClick={handleDeleteAllNotification}
                  variant={'ghost'}
                >
                  Clear Notifications
                </Button>
              </div>
            )}
          </div>
          <DrawerClose
            render={
              <Button className={'p-0 h-fit'} variant={'ghost'}>
                <X />
              </Button>
            }
          />
        </DrawerHeader>

        <ScrollArea ref={scrollAreaRef} className="h-[calc(100dvh-90px)]">
          {notifications.length > 0 ? (
            <ItemGroup className="flex flex-col gap-2 p-4">
              {notifications.map((notification) => (
                <Item
                  className="relative"
                  key={notification.notificationId}
                  variant={'outline'}
                >
                  <Button
                    disabled={
                      isDeletingNotification || isDeletingAllNotification
                    }
                    onClick={() =>
                      handleDeleteNotification(notification.notificationId)
                    }
                    variant={'ghost'}
                    className="absolute -top-2 -right-2"
                  >
                    <X color="red" size={4} />
                  </Button>
                  <ItemContent>
                    <ItemTitle>{notification.title}</ItemTitle>
                    <ItemDescription>{notification.content}</ItemDescription>
                    <span className="self-end text-xs">
                      {notificationTimeDateDisplay(notification.createdAt)}
                    </span>
                  </ItemContent>
                </Item>
              ))}
              <div ref={setObserverElement}>
                {isFetchingNotifications && <Spinner />}
              </div>
            </ItemGroup>
          ) : (
            <div className="p-4">
              <span>No Notifications Found</span>
            </div>
          )}
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  );
};

export default HeaderBar;
