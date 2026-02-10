import { createContext, useContext, useState, type ReactNode } from 'react';
import type { User, AppRole } from '@/types';
import { mockUsers } from '@/data/mock-data';

interface AuthContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchRole: (role: AppRole) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (v: boolean) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User>(mockUsers[3]); // Diego - COLLABORATOR
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Start authenticated for demo

  const switchRole = (role: AppRole) => {
    const user = mockUsers.find(u => u.role === role);
    if (user) setCurrentUser(user);
  };

  return (
    <AuthContext.Provider value={{ currentUser, setCurrentUser, switchRole, isAuthenticated, setIsAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
