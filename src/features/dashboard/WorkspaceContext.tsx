import { createContext, useContext, useState, type ReactNode } from 'react';
import { useWorkspace, type Agency } from './useWorkspace';

type Workspace = ReturnType<typeof useWorkspace> & {
  agency: Agency | undefined;
  selectAgency: (id: string) => void;
};
const Context = createContext<Workspace | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const workspace = useWorkspace();
  const [selected, setSelected] = useState<string>();
  const agency = workspace.data?.find((item) => item.id === selected) ?? workspace.data?.[0];
  return (
    <Context.Provider value={{ ...workspace, agency, selectAgency: setSelected }}>
      {children}
    </Context.Provider>
  );
}
export function useAgency() {
  const context = useContext(Context);
  if (!context) throw new Error('Workspace provider required');
  return context;
}
