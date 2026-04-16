import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// ─── all project_members / project_squads (para listas em /obras) ───
export function useAllProjectMembers() {
  return useQuery({
    queryKey: ['all-project-members'],
    queryFn: async () => {
      const { data, error } = await supabase.from('project_members').select('*');
      if (error) throw error;
      return data;
    },
  });
}

export function useAllProjectSquads() {
  return useQuery({
    queryKey: ['all-project-squads'],
    queryFn: async () => {
      const { data, error } = await supabase.from('project_squads').select('*');
      if (error) throw error;
      return data;
    },
  });
}
// ─── project_members ───
export function useProjectMembers(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project-members', projectId],
    enabled: !!projectId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_members')
        .select('*')
        .eq('project_id', projectId!);
      if (error) throw error;
      return data;
    },
  });
}

export function useAddProjectMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ project_id, profile_id, role }: { project_id: string; profile_id: string; role: string }) => {
      const { data, error } = await supabase
        .from('project_members')
        .insert({ project_id, profile_id, role })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['project-members', vars.project_id] });
      qc.invalidateQueries({ queryKey: ['all-project-members'] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useRemoveProjectMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, project_id }: { id: string; project_id: string }) => {
      const { error } = await supabase.from('project_members').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['project-members', vars.project_id] });
      qc.invalidateQueries({ queryKey: ['all-project-members'] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

// ─── project_squads ───
export function useProjectSquads(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project-squads', projectId],
    enabled: !!projectId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_squads')
        .select('*')
        .eq('project_id', projectId!);
      if (error) throw error;
      return data;
    },
  });
}

export function useAddProjectSquad() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ project_id, squad_id }: { project_id: string; squad_id: string }) => {
      const { data, error } = await supabase
        .from('project_squads')
        .insert({ project_id, squad_id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['project-squads', vars.project_id] });
      qc.invalidateQueries({ queryKey: ['all-project-squads'] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useRemoveProjectSquad() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, project_id }: { id: string; project_id: string }) => {
      const { error } = await supabase.from('project_squads').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['project-squads', vars.project_id] });
      qc.invalidateQueries({ queryKey: ['all-project-squads'] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}
