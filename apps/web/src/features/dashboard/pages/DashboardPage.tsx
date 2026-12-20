import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

import { Spinner } from '@/components/ui/spinner';
import { useDoesWorkspaceExist } from '@/features/workspace/hooks/useWorkspace';
import SelectedWorkspacePage from '@/features/workspace/pages/SelectedWorkspacePage';
import { useWorkspaceContext } from '@/hooks/useWorkspaceContext';

const DashboardPage = () => {
  const { workspaceId } = useWorkspaceContext();
  const navigate = useNavigate();

  const {
    data: doesWorkspaceExist,
    isPending,
    isError,
  } = useDoesWorkspaceExist(workspaceId);

  useEffect(() => {
    if (!isPending && !isError && doesWorkspaceExist === false) {
      navigate({ to: '/forbidden' });
    }
  }, [isPending, isError, doesWorkspaceExist, navigate]);

  if (isPending) return <Spinner />;

  if (isError) return <h1>Failed to verify workspace.</h1>;

  if (!doesWorkspaceExist) return null;

  return <SelectedWorkspacePage workspaceId={workspaceId} />;
};

export default DashboardPage;
