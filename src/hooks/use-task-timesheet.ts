import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

/**
 * Hook to find an active (open) focus session for a given task.
 */
export function useActiveFocusSession(taskId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['active-focus-session', taskId],
    enabled: !!user && !!taskId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('focus_sessions')
        .select('*')
        .eq('user_id', user!.id)
        .eq('task_id', taskId!)
        .is('end_at', null)
        .order('start_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

/**
 * Start work on a task: creates a focus_session with no end_at.
 */
export function useStartTaskWork() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId }: { taskId: string }) => {
      if (!user) throw new Error('Usuário não autenticado');

      // Check if there's already an active session for this task
      const { data: existing } = await supabase
        .from('focus_sessions')
        .select('id')
        .eq('user_id', user.id)
        .eq('task_id', taskId)
        .is('end_at', null)
        .maybeSingle();

      if (existing) return existing; // Already tracking

      const { data, error } = await supabase
        .from('focus_sessions')
        .insert({
          user_id: user.id,
          task_id: taskId,
          start_at: new Date().toISOString(),
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['focus-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['active-focus-session', vars.taskId] });
      toast({ title: '⏱️ Timesheet iniciado', description: 'O tempo está sendo registrado automaticamente.' });
    },
  });
}

/**
 * Stop work on a task: closes the focus_session and creates a timesheet_entry.
 */
export function useStopTaskWork() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, task }: { taskId: string; task?: any }) => {
      if (!user) throw new Error('Usuário não autenticado');

      // Find the active focus session
      const { data: session } = await supabase
        .from('focus_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('task_id', taskId)
        .is('end_at', null)
        .order('start_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!session) return null; // No active session

      const now = new Date();
      const startAt = new Date(session.start_at);
      const diffMinutes = Math.max(1, Math.round((now.getTime() - startAt.getTime()) / 60000));
      const diffHours = Math.round((diffMinutes / 60) * 100) / 100;

      // Close the focus session
      const { error: updateError } = await supabase
        .from('focus_sessions')
        .update({
          end_at: now.toISOString(),
          minutes: diffMinutes,
        })
        .eq('id', session.id);
      if (updateError) throw updateError;

      // Create timesheet entry if task has a project
      if (task?.project_id) {
        const { error: tsError } = await supabase
          .from('timesheet_entries')
          .insert({
            user_id: user.id,
            project_id: task.project_id,
            task_id: taskId,
            date: format(now, 'yyyy-MM-dd'),
            hours: diffHours,
            activity_description: task?.title || 'Tarefa',
          } as any);
        if (tsError) throw tsError;
      }

      return { minutes: diffMinutes, hours: diffHours };
    },
    onSuccess: (result, vars) => {
      queryClient.invalidateQueries({ queryKey: ['focus-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['active-focus-session', vars.taskId] });
      queryClient.invalidateQueries({ queryKey: ['timesheet'] });
      if (result) {
        toast({
          title: '⏹️ Timesheet encerrado',
          description: `${result.minutes} min registrados no timesheet.`,
        });
      }
    },
  });
}

/**
 * Stop ALL active focus sessions for the current user (used when starting a new task).
 */
export function useStopAllActiveSessions() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!user) return;

      // Find all active sessions
      const { data: sessions } = await supabase
        .from('focus_sessions')
        .select('*, tasks(title, project_id)')
        .eq('user_id', user.id)
        .is('end_at', null);

      if (!sessions || sessions.length === 0) return;

      const now = new Date();

      for (const session of sessions) {
        const startAt = new Date(session.start_at);
        const diffMinutes = Math.max(1, Math.round((now.getTime() - startAt.getTime()) / 60000));
        const diffHours = Math.round((diffMinutes / 60) * 100) / 100;

        // Close session
        await supabase
          .from('focus_sessions')
          .update({ end_at: now.toISOString(), minutes: diffMinutes })
          .eq('id', session.id);

        // Create timesheet entry if project exists
        const taskData = session.tasks as any;
        if (taskData?.project_id && session.task_id) {
          await supabase
            .from('timesheet_entries')
            .insert({
              user_id: user.id,
              project_id: taskData.project_id,
              task_id: session.task_id,
              date: format(now, 'yyyy-MM-dd'),
              hours: diffHours,
              activity_description: taskData?.title || 'Tarefa',
            } as any);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['focus-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['active-focus-session'] });
      queryClient.invalidateQueries({ queryKey: ['timesheet'] });
    },
  });
}
