import { createContext, useState } from 'react';

interface WorkspaceContextType {
  workspaceId: string;
  setWorkspaceId: React.Dispatch<React.SetStateAction<string>>;
  workspaceName: string;
  setWorkspaceName: React.Dispatch<React.SetStateAction<string>>;
  role: string | null | undefined;
  setRole: React.Dispatch<React.SetStateAction<string | null | undefined>>;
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

  return (
    <WorkspaceContext.Provider
      value={{
        workspaceId,
        setWorkspaceId,
        workspaceName,
        setWorkspaceName,
        role,
        setRole,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
