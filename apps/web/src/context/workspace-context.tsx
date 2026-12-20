import { createContext, useState } from 'react';

// import { useGetWorkspaceRole } from '@/features/workspace/hooks/useWorkspace';

interface WorkspaceContextType {
  workspaceId: string;
  setWorkspaceId: React.Dispatch<React.SetStateAction<string>>;
  workspaceName: string;
  setWorkspaceName: React.Dispatch<React.SetStateAction<string>>;
  role: string | null | undefined;
  setRole: React.Dispatch<React.SetStateAction<string | null | undefined>>;

  // isRefreshingRole: boolean;
}

export const WorkspaceContext = createContext<WorkspaceContextType | undefined>(
  undefined,
);

type Props = {
  children: React.ReactNode;
};

export function WorkspaceProvider({ children }: Props) {
  const [workspaceId, setWorkspaceId] = useState<string>('');
  const [workspaceName, setWorkspaceName] = useState<string>('');
  const [role, setRole] = useState<string | null | undefined>(null);
  // const { data: role, isPending: isRefreshingRole } =
  //   useGetWorkspaceRole(workspaceId);

  console.log(role, workspaceId);

  return (
    <WorkspaceContext.Provider
      value={{
        workspaceId,
        setWorkspaceId,
        workspaceName,
        setWorkspaceName,
        role,
        setRole,
        // isRefreshingRole,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
