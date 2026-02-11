import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { AppRole } from '@/types';

export interface HierarchyScope {
  visibleUserIds: string[];
  visibleSquadIds: string[];
  role: AppRole | null;
  isLoading: boolean;
}

export function useHierarchyScope(): HierarchyScope {
  const { user, role } = useAuth();

  const { data: visibleUserIds = [], isLoading: loadingUsers } = useQuery({
    queryKey: ['hierarchy-visible-users', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_visible_user_ids', {
        _user_id: user!.id,
      });
      if (error) throw error;
      return (data as string[]) ?? [];
    },
  });

  const { data: visibleSquadIds = [], isLoading: loadingSquads } = useQuery({
    queryKey: ['hierarchy-visible-squads', user?.id, role],
    enabled: !!user && !!role,
    queryFn: async () => {
      if (role === 'DIRECTOR') {
        const { data } = await supabase.from('squads').select('id');
        return (data ?? []).map((s) => s.id);
      }
      if (role === 'MANAGER') {
        const { data } = await supabase
          .from('squads')
          .select('id')
          .eq('manager_id', user!.id);
        return (data ?? []).map((s) => s.id);
      }
      // COORDINATOR / COLLABORATOR: only their own squad
      const { data: profile } = await supabase
        .from('profiles')
        .select('squad_id')
        .eq('user_id', user!.id)
        .maybeSingle();
      return profile?.squad_id ? [profile.squad_id] : [];
    },
  });

  return {
    visibleUserIds,
    visibleSquadIds,
    role,
    isLoading: loadingUsers || loadingSquads,
  };
}
