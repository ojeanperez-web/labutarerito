import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface WorkedTask {
  id: string;
  title: string;
  status: string;
  startedAt: string; // ISO timestamp when task entered DOING during this rito
}

interface RitoState {
  isOpen: boolean;
  openedAt: string | null; // ISO timestamp
  workedTasks: WorkedTask[];
}

interface RitoContextValue {
  isRitoOpen: boolean;
  openedAt: string | null;
  workedTasks: WorkedTask[];
  openRito: () => void;
  closeRito: () => void;
  trackTask: (task: { id: string; title: string; status: string }) => void;
}

const RitoContext = createContext<RitoContextValue | null>(null);

export function RitoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RitoState>({
    isOpen: false,
    openedAt: null,
    workedTasks: [],
  });

  const openRito = useCallback(() => {
    setState({
      isOpen: true,
      openedAt: new Date().toISOString(),
      workedTasks: [],
    });
  }, []);

  const closeRito = useCallback(() => {
    setState({
      isOpen: false,
      openedAt: null,
      workedTasks: [],
    });
  }, []);

  const trackTask = useCallback((task: { id: string; title: string; status: string }) => {
    setState(prev => {
      if (!prev.isOpen) return prev;
      // Only add if not already tracked
      if (prev.workedTasks.some(t => t.id === task.id)) {
        // Update status if changed
        return {
          ...prev,
          workedTasks: prev.workedTasks.map(t =>
            t.id === task.id ? { ...t, status: task.status } : t
          ),
        };
      }
      return {
        ...prev,
        workedTasks: [
          ...prev.workedTasks,
          { ...task, startedAt: new Date().toISOString() },
        ],
      };
    });
  }, []);

  return (
    <RitoContext.Provider value={{
      isRitoOpen: state.isOpen,
      openedAt: state.openedAt,
      workedTasks: state.workedTasks,
      openRito,
      closeRito,
      trackTask,
    }}>
      {children}
    </RitoContext.Provider>
  );
}

export function useRito() {
  const ctx = useContext(RitoContext);
  if (!ctx) throw new Error('useRito must be used within RitoProvider');
  return ctx;
}
