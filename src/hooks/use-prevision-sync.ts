import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function usePrevisionProjects() {
  return useQuery({
    queryKey: ['prevision-projects'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('sync-prevision', {
        body: { action: 'list-projects' },
      });
      if (error) throw error;
      return data.projects as any[];
    },
    enabled: false, // only fetch on demand
  });
}

export function usePrevisionSchedule() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ previsionProjectId, type }: { previsionProjectId: string; type: string }) => {
      const action = type === 'incorporation' ? 'get-incorporation' : 'get-schedule';
      const { data, error } = await supabase.functions.invoke('sync-prevision', {
        body: { action, prevision_project_id: previsionProjectId },
      });
      if (error) throw error;
      return type === 'incorporation' ? data.incorporation : data.schedule;
    },
    onError: (err: any) => {
      toast({ title: 'Erro ao buscar cronograma', description: err.message, variant: 'destructive' });
    },
  });
}

export function useSyncPrevisionTasks() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      projectId,
      previsionProjectId,
      previsionType,
      activities,
    }: {
      projectId: string;
      previsionProjectId: string;
      previsionType: string;
      activities: any[];
    }) => {
      const { data, error } = await supabase.functions.invoke('sync-prevision', {
        body: {
          action: 'sync-tasks',
          project_id: projectId,
          prevision_project_id: previsionProjectId,
          prevision_type: previsionType,
          activities,
        },
      });
      if (error) throw error;
      return data as { created: number; updated: number };
    },
    onSuccess: (data) => {
      toast({ title: 'Sincronização concluída', description: `${data.created} criadas, ${data.updated} atualizadas` });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['prevision-sync'] });
    },
    onError: (err: any) => {
      toast({ title: 'Erro ao sincronizar', description: err.message, variant: 'destructive' });
    },
  });
}

export function usePrevisionSyncRecords() {
  return useQuery({
    queryKey: ['prevision-sync'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('prevision_sync' as any)
        .select('*');
      if (error) throw error;
      return data as any[];
    },
  });
}
