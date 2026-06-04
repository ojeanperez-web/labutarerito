import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

// ─── Tasks ───
export function useTasks() {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useMyTasks() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['my-tasks', user?.id],
    enabled: !!user,
    queryFn: async () => {
      // Get profile id for current user
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (!profile) return [];
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .or(`owner_id.eq.${profile.id},collaborator_ids.cs.{${profile.id}}`)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Record<string, any>) => {
      const { data, error } = await supabase
        .from('tasks')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks-by-phase'] });
      queryClient.invalidateQueries({ queryKey: ['project-phases'] });
      queryClient.invalidateQueries({ queryKey: ['all-project-phases'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (task: Record<string, any>) => {
      const { data, error } = await supabase
        .from('tasks')
        .insert([task] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks-by-phase'] });
      queryClient.invalidateQueries({ queryKey: ['project-phases'] });
      queryClient.invalidateQueries({ queryKey: ['all-project-phases'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

// ─── Tasks by Phase ───
export function useTasksByPhase(phaseId?: string) {
  return useQuery({
    queryKey: ['tasks-by-phase', phaseId],
    enabled: !!phaseId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('phase_id', phaseId!)
        .order('created_at');
      if (error) throw error;
      return data;
    },
  });
}

// ─── Projects ───
export function useProjects() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const { data, error } = await supabase.from('projects').select('*').order('name');
      if (error) throw error;
      return data;
    },
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
    staleTime: 0,
  });

  // Realtime: auto-refresh when other users insert/update/delete projects
  useEffect(() => {
    const channel = supabase
      .channel('projects-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        queryClient.invalidateQueries({ queryKey: ['projects'] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return query;
}

// ─── Squads ───
export function useSquads() {
  return useQuery({
    queryKey: ['squads'],
    queryFn: async () => {
      const { data, error } = await supabase.from('squads').select('*').order('name');
      if (error) throw error;
      return data;
    },
  });
}

// ─── Profiles ───
const PROFILE_COLUMNS = 'id, user_id, name, avatar_url, manager_id, squad_id, org_id, created_at, updated_at';

export function useProfiles() {
  return useQuery({
    queryKey: ['profiles'],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select(PROFILE_COLUMNS);
      if (error) throw error;
      return data;
    },
  });
}

// ─── Checklist Items ───
export function useChecklistItems(taskId: string | undefined) {
  return useQuery({
    queryKey: ['checklist', taskId],
    enabled: !!taskId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('task_checklist_items')
        .select('*')
        .eq('task_id', taskId!)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useUpsertChecklistItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item: { id?: string; task_id: string; text: string; is_done?: boolean; assigned_to?: string | null; due_date?: string | null; parent_id?: string | null; sort_order?: number; wbs_code?: string | null; collaborator_ids?: string[]; is_na?: boolean }) => {
      const { data, error } = await supabase
        .from('task_checklist_items')
        .upsert(item as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['checklist', vars.task_id] });
    },
  });
}

export function useDeleteChecklistItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, task_id }: { id: string; task_id: string }) => {
      const { error } = await supabase.from('task_checklist_items').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['checklist', vars.task_id] });
    },
  });
}

// ─── Comments ───
export function useTaskComments(taskId: string | undefined) {
  return useQuery({
    queryKey: ['comments', taskId],
    enabled: !!taskId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('task_comments')
        .select('*')
        .eq('task_id', taskId!)
        .order('created_at');
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (comment: { task_id: string; text: string; user_id?: string }) => {
      const { data, error } = await supabase
        .from('task_comments')
        .insert(comment)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['comments', vars.task_id] });
    },
  });
}

// ─── Status Events ───
export function useTaskStatusEvents(taskId: string | undefined) {
  return useQuery({
    queryKey: ['status-events', taskId],
    enabled: !!taskId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('task_status_events')
        .select('*')
        .eq('task_id', taskId!)
        .order('changed_at');
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateStatusEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (event: { task_id: string; from_status?: string | null; to_status: string; user_id?: string | null }) => {
      const { data, error } = await supabase
        .from('task_status_events')
        .insert([event] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['status-events', vars.task_id] });
    },
  });
}

// ─── Focus Sessions ───
export function useFocusSessions(taskId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['focus-sessions', user?.id, taskId],
    enabled: !!user,
    queryFn: async () => {
      let query = supabase.from('focus_sessions').select('*').eq('user_id', user!.id);
      if (taskId) query = query.eq('task_id', taskId);
      const { data, error } = await query.order('start_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// ─── Checkins ───
export function useCheckins() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['checkins', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('daily_checkins')
        .select('*')
        .eq('user_id', user!.id)
        .order('date', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateCheckin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (checkin: Record<string, any>) => {
      const { data, error } = await supabase
        .from('daily_checkins')
        .insert([checkin] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkins'] });
    },
  });
}

// ─── Checkouts ───
export function useCreateCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (checkout: Record<string, any>) => {
      const { data, error } = await supabase
        .from('daily_checkouts')
        .insert([checkout] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkouts'] });
    },
  });
}

// ─── Help Requests ───
export function useHelpRequests() {
  return useQuery({
    queryKey: ['help-requests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('help_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateHelpRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (req: Record<string, any>) => {
      const { data, error } = await supabase
        .from('help_requests')
        .insert([req] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['help-requests'] });
    },
  });
}

// ─── NR1 Reports ───
export function useNR1Reports() {
  return useQuery({
    queryKey: ['nr1-reports'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('nr1_reports')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateNR1Report() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (report: Record<string, any>) => {
      const { data, error } = await supabase
        .from('nr1_reports')
        .insert(report)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nr1-reports'] });
    },
  });
}

// ─── NR1 Actions ───
export function useNR1Actions() {
  return useQuery({
    queryKey: ['nr1-actions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('nr1_actions')
        .select('*')
        .order('due_date');
      if (error) throw error;
      return data;
    },
  });
}

// ─── Notifications ───
export function useNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['notifications', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
    refetchInterval: 30000,
  });
}

export function useUnreadNotificationCount() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['notifications-unread-count', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .eq('is_read', false);
      if (error) throw error;
      return count || 0;
    },
    refetchInterval: 15000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user!.id)
        .eq('is_read', false);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
}

// ─── Squad Members (for user lookups) ───
export function useSquadMembers() {
  return useQuery({
    queryKey: ['squad-members'],
    queryFn: async () => {
      const { data, error } = await supabase.from('squad_members').select('*');
      if (error) throw error;
      return data;
    },
  });
}

// ─── Measurements ───
export function useMeasurements() {
  return useQuery({
    queryKey: ['measurements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('measurements')
        .select('*, projects(name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateMeasurement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (measurement: Record<string, any>) => {
      const { data, error } = await supabase
        .from('measurements')
        .insert([measurement] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['measurements'] });
    },
  });
}

// ─── Timesheet ───
export function useTimesheetEntries(startDate?: string, endDate?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['timesheet', user?.id, startDate, endDate],
    enabled: !!user,
    queryFn: async () => {
      let query = supabase
        .from('timesheet_entries')
        .select('*, projects(name)')
        .order('date', { ascending: true });
      if (startDate) query = query.gte('date', startDate);
      if (endDate) query = query.lte('date', endDate);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateTimesheetEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (entry: Record<string, any>) => {
      const { data, error } = await supabase
        .from('timesheet_entries')
        .insert([entry] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheet'] });
    },
  });
}

// ─── Create Project (Obra) ───
export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (project: Record<string, any>) => {
      const { data, error } = await supabase
        .from('projects')
        .insert([project] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Record<string, any>) => {
      const { data, error } = await supabase
        .from('projects')
        .update({ ...updates, updated_at: new Date().toISOString() } as any)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

// ─── Project Phases ───
export function useProjectPhases(projectId?: string) {
  return useQuery({
    queryKey: ['project-phases', projectId],
    enabled: !!projectId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_phases')
        .select('*')
        .eq('project_id', projectId!)
        .order('sort_order');
      if (error) throw error;
      return data;
    },
  });
}

export function useAllProjectPhases() {
  return useQuery({
    queryKey: ['all-project-phases'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_phases')
        .select('*')
        .order('sort_order');
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateProjectPhase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (phase: Record<string, any>) => {
      const { data, error } = await supabase
        .from('project_phases')
        .insert([phase] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['project-phases', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['all-project-phases'] });
    },
  });
}

export function useUpdateProjectPhase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Record<string, any>) => {
      const { data, error } = await supabase
        .from('project_phases')
        .update({ ...updates, updated_at: new Date().toISOString() } as any)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['project-phases', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['all-project-phases'] });
    },
  });
}

export function useDeleteProjectPhase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, project_id }: { id: string; project_id: string }) => {
      const { error } = await supabase.from('project_phases').delete().eq('id', id);
      if (error) throw error;
      return { project_id };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['project-phases', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['all-project-phases'] });
    },
  });
}

// ─── Budget Items ───
export function useBudgetItems(projectId?: string) {
  return useQuery({
    queryKey: ['budget-items', projectId],
    enabled: !!projectId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('budget_items' as any)
        .select('*')
        .eq('project_id', projectId!)
        .order('created_at');
      if (error) throw error;
      return data;
    },
  });
}

export function useAllBudgetItems() {
  return useQuery({
    queryKey: ['all-budget-items'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('budget_items' as any)
        .select('*')
        .order('created_at');
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateBudgetItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item: Record<string, any>) => {
      const { data, error } = await supabase
        .from('budget_items' as any)
        .insert([item])
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['budget-items', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['all-budget-items'] });
    },
  });
}

export function useUpdateBudgetItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Record<string, any>) => {
      const { data, error } = await supabase
        .from('budget_items' as any)
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['budget-items', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['all-budget-items'] });
    },
  });
}

export function useDeleteBudgetItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, project_id }: { id: string; project_id: string }) => {
      const { error } = await supabase.from('budget_items' as any).delete().eq('id', id);
      if (error) throw error;
      return { project_id };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['budget-items', data.project_id] });
      queryClient.invalidateQueries({ queryKey: ['all-budget-items'] });
    },
  });
}

// ─── WBS Templates ───
export function useWbsTemplates() {
  return useQuery({
    queryKey: ['wbs-templates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('wbs_templates' as any)
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });
}

export function useCreateWbsTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (template: { label: string; emoji: string; description: string; themes: any; created_by: string }) => {
      const { data, error } = await supabase
        .from('wbs_templates' as any)
        .insert([template])
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wbs-templates'] });
    },
  });
}

export function useDeleteWbsTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('wbs_templates' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wbs-templates'] });
    },
  });
}

// ─── Task Squads (N:N) ───
export function useTaskSquads(taskId?: string) {
  return useQuery({
    queryKey: ['task-squads', taskId],
    enabled: !!taskId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('task_squads')
        .select('*, squads(*)')
        .eq('task_id', taskId!);
      if (error) throw error;
      return data;
    },
  });
}

export function useAddTaskSquad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { task_id: string; squad_id: string; role?: string }) => {
      const { data, error } = await supabase
        .from('task_squads')
        .insert([params])
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['task-squads', vars.task_id] });
    },
  });
}

export function useRemoveTaskSquad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, task_id }: { id: string; task_id: string }) => {
      const { error } = await supabase.from('task_squads').delete().eq('id', id);
      if (error) throw error;
      return task_id;
    },
    onSuccess: (task_id) => {
      queryClient.invalidateQueries({ queryKey: ['task-squads', task_id] });
    },
  });
}

// ─── Project Templates ───
export function useProjectTemplates() {
  return useQuery({
    queryKey: ['project-templates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_templates')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateProjectTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (template: Record<string, any>) => {
      const { data, error } = await supabase
        .from('project_templates')
        .insert([template] as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-templates'] });
    },
  });
}

export function useDeleteProjectTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('project_templates')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-templates'] });
    },
  });
}

// ─── All Task Squads (for dashboard) ───
export function useAllTaskSquads() {
  return useQuery({
    queryKey: ['all-task-squads'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('task_squads')
        .select('*');
      if (error) throw error;
      return data;
    },
  });
}

// ─── All Task Status Events (for dashboard) ───
export function useAllTaskStatusEvents() {
  return useQuery({
    queryKey: ['all-task-status-events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('task_status_events')
        .select('*')
        .order('changed_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

// ─── Task Dependencies ───
export function useTaskDependencies() {
  return useQuery({
    queryKey: ['task-dependencies'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('task_dependencies')
        .select('*');
      if (error) throw error;
      return data;
    },
  });
}
