import { useState } from 'react';
import { Plus, Trash2, User, CalendarDays } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useSquadMembers } from '@/hooks/use-supabase-data';
import { supabase } from '@/integrations/supabase/client';

interface Props {
  task: any;
  checklist: any[];
  profiles: any[];
  checklistDone: number;
  checklistTotal: number;
  checklistPct: number;
  toggleCheck: (item: any) => void;
  removeCheckItem: (item: any) => void;
  updateCheckItemText: (item: any, text: string) => void;
  upsertCheckItem: any;
  newCheckItem: string;
  setNewCheckItem: (v: string) => void;
  addCheckItem: () => void;
}

export function ChecklistSection({
  task, checklist, profiles, checklistDone, checklistTotal, checklistPct,
  toggleCheck, removeCheckItem, updateCheckItemText, upsertCheckItem,
  newCheckItem, setNewCheckItem, addCheckItem,
}: Props) {
  const { data: squadMembers = [] } = useSquadMembers();

  // Get members of squads linked to this task
  const taskSquadIds = task.squad_id ? [task.squad_id] : [];
  const relevantMemberUserIds = squadMembers
    .filter((sm: any) => taskSquadIds.includes(sm.squad_id))
    .map((sm: any) => sm.user_id);
  const availableProfiles = profiles.filter((p: any) => relevantMemberUserIds.includes(p.user_id));
  // If no squad filter, show all profiles
  const assignableProfiles = availableProfiles.length > 0 ? availableProfiles : profiles;

  const handleAssign = (item: any, profileId: string | null) => {
    upsertCheckItem.mutate({
      id: item.id,
      task_id: task.id,
      text: item.text,
      is_done: item.is_done,
      assigned_to: profileId,
      due_date: (item as any).due_date || null,
    });

    // Create notification for assigned user
    if (profileId) {
      const assignedProfile = profiles.find((p: any) => p.id === profileId);
      if (assignedProfile) {
        supabase.from('notifications').insert({
          user_id: assignedProfile.user_id,
          type: 'checklist_assigned',
          title: 'Item de checklist atribuído',
          body: `Você foi atribuído ao item "${item.text}" na tarefa "${task.title}"`,
          link_url: '/tarefas',
        }).then(() => {});
      }
    }
  };

  const handleDueDate = (item: any, date: string | null) => {
    upsertCheckItem.mutate({
      id: item.id,
      task_id: task.id,
      text: item.text,
      is_done: item.is_done,
      assigned_to: (item as any).assigned_to || null,
      due_date: date,
    });
  };

  const getInitials = (name: string) =>
    name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <div className="space-y-3">
      {checklistTotal > 0 && (
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>{checklistDone}/{checklistTotal} concluídos</span>
            <span>{Math.round(checklistPct)}%</span>
          </div>
          <Progress value={checklistPct} className="h-1.5" />
        </div>
      )}
      <div className="space-y-1">
        {checklist.map(item => {
          const assignedProfile = profiles.find((p: any) => p.id === (item as any).assigned_to);
          const dueDate = (item as any).due_date;
          const isOverdue = dueDate && new Date(dueDate) < new Date() && !item.is_done;

          return (
            <div key={item.id} className="flex items-start gap-2 p-2 rounded-md hover:bg-muted/50 group">
              <Checkbox checked={item.is_done ?? false} onCheckedChange={() => toggleCheck(item)} className="mt-0.5" />
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={item.text}
                  onChange={e => updateCheckItemText(item, e.target.value)}
                  className={`text-sm w-full bg-transparent outline-none border-b border-transparent focus:border-primary/30 transition-colors ${item.is_done ? 'line-through text-muted-foreground' : ''}`}
                />
                <div className="flex items-center gap-2 mt-1">
                  {/* Assignee */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <button className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors">
                        {assignedProfile ? (
                          <>
                            <span className="h-4 w-4 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-semibold text-primary">
                              {getInitials(assignedProfile.name)}
                            </span>
                            <span>{assignedProfile.name.split(' ')[0]}</span>
                          </>
                        ) : (
                          <>
                            <User className="h-3 w-3" />
                            <span>Atribuir</span>
                          </>
                        )}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-48 p-1" align="start">
                      <div className="space-y-0.5">
                        {assignedProfile && (
                          <button
                            onClick={() => handleAssign(item, null)}
                            className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-muted text-destructive"
                          >
                            Remover atribuição
                          </button>
                        )}
                        {assignableProfiles.map((p: any) => (
                          <button
                            key={p.id}
                            onClick={() => handleAssign(item, p.id)}
                            className={`w-full text-left text-xs px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2 ${p.id === (item as any).assigned_to ? 'bg-primary/10' : ''}`}
                          >
                            <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-semibold text-primary shrink-0">
                              {getInitials(p.name)}
                            </span>
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>

                  {/* Due date */}
                  <div className="flex items-center gap-1">
                    <input
                      type="date"
                      value={dueDate || ''}
                      onChange={e => handleDueDate(item, e.target.value || null)}
                      className={`text-[10px] bg-transparent outline-none border-none w-[90px] cursor-pointer ${isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'}`}
                    />
                    {!dueDate && (
                      <CalendarDays className="h-3 w-3 text-muted-foreground pointer-events-none -ml-5" />
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => removeCheckItem(item)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive mt-0.5"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="Novo item..."
          value={newCheckItem}
          onChange={e => setNewCheckItem(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addCheckItem()}
          className="h-8 text-sm"
        />
        <Button size="sm" variant="ghost" onClick={addCheckItem} className="h-8 px-2">
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}