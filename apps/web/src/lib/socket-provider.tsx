import { useAuth } from '@/features/auth';
import { useNotificationSocket } from '@/hooks/useNotificationSocket';
import { useSocket } from '@/hooks/useSocket';

type Props = {
  children: React.ReactNode;
};

export function SocketProvider({ children }: Props) {
  const { isAuthenticated } = useAuth();
  useSocket(isAuthenticated);
  useNotificationSocket();

  return <>{children}</>;
}
