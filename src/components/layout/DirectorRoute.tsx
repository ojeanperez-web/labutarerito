import { Navigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface DirectorRouteProps {
  children: React.ReactNode;
}

export default function DirectorRoute({ children }: DirectorRouteProps) {
  const { role, isLoading, isAuthenticated } = useAuth();
  const toastShown = useRef(false);

  const isDirector = role === 'DIRECTOR';
  const shouldBlock = !isLoading && isAuthenticated && !isDirector;

  useEffect(() => {
    if (shouldBlock && !toastShown.current) {
      toastShown.current = true;
      toast({
        title: 'Acesso restrito',
        description: 'Apenas diretores podem acessar esta área.',
        variant: 'destructive',
      });
    }
  }, [shouldBlock]);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-sm text-muted-foreground">
        Carregando...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (!isDirector) {
    return <Navigate to="/meu-dia" replace />;
  }

  return <>{children}</>;
}
