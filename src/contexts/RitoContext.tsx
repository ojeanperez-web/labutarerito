import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';

interface WorkedTask {
  id: string;
  title: string;
  status: string;
  startedAt: string;
}

interface RitoState {
  isOpen: boolean;
  openedAt: string | null;
  workedTasks: WorkedTask[];
  focusMinutesAccumulated: number;
  focusSessionsCount: number;
}

interface RitoContextValue {
  isRitoOpen: boolean;
  openedAt: string | null;
  workedTasks: WorkedTask[];
  focusMinutesAccumulated: number;
  focusSessionsCount: number;
  openRito: () => void;
  closeRito: () => void;
  trackTask: (task: { id: string; title: string; status: string }) => void;
  addFocusSession: (minutes: number) => void;
}

const STORAGE_KEY = 'rito-state';

function loadState(): RitoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RitoState;
      if (parsed.isOpen) return parsed;
    }
  } catch {}
  return { isOpen: false, openedAt: null, workedTasks: [], focusMinutesAccumulated: 0, focusSessionsCount: 0 };
}

function saveState(state: RitoState) {
  try {
    if (state.isOpen) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {}
}

const RitoContext = createContext<RitoContextValue | null>(null);

export function RitoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RitoState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const openRito = useCallback(() => {
    setState({
      isOpen: true,
      openedAt: new Date().toISOString(),
      workedTasks: [],
      focusMinutesAccumulated: 0,
      focusSessionsCount: 0,
    });
  }, []);

  const closeRito = useCallback(() => {
    setState({
      isOpen: false,
      openedAt: null,
      workedTasks: [],
      focusMinutesAccumulated: 0,
      focusSessionsCount: 0,
    });
  }, []);

  const trackTask = useCallback((task: { id: string; title: string; status: string }) => {
    setState(prev => {
      if (!prev.isOpen) return prev;
      if (prev.workedTasks.some(t => t.id === task.id)) {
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

  const addFocusSession = useCallback((minutes: number) => {
    setState(prev => ({
      ...prev,
      focusMinutesAccumulated: prev.focusMinutesAccumulated + minutes,
      focusSessionsCount: prev.focusSessionsCount + 1,
    }));
  }, []);

  return (
    <RitoContext.Provider value={{
      isRitoOpen: state.isOpen,
      openedAt: state.openedAt,
      workedTasks: state.workedTasks,
      focusMinutesAccumulated: state.focusMinutesAccumulated,
      focusSessionsCount: state.focusSessionsCount,
      openRito,
      closeRito,
      trackTask,
      addFocusSession,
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
