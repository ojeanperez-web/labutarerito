import { useState, useMemo } from 'react';
import { Plus, Trash2, User, CalendarDays, ChevronRight, ChevronDown, Users, X, Ban } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useSquadMembers } from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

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

// Build tree from flat checklist items
function buildChecklistTree(items: any[]): any[] {
  const map = new Map<string, any>();
  const roots: any[] = [];

  // First pass: create entries
  for (const item of items) {
    map.set(item.id, { ...item, _children: [] });
  }

  // Second pass: link parents
  for (const item of items) {
    const node = map.get(item.id)!;
    if (item.parent_id && map.has(item.parent_id)) {
      map.get(item.parent_id)!._children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

// Count done/total recursively
function countRecursive(nodes: any[]): { done: number; total: number } {
  let done = 0, total = 0;
  for (const n of nodes) {
    if (n._children && n._children.length > 0) {
      const sub = countRecursive(n._children);
      done += sub.done;
      total += sub.total;
    } else {
      total++;
      if (n.is_done) done++;
    }
  }
  return { done, total };
}

function ChecklistItem({
  item, depth, profiles, assignableProfiles, task, upsertCheckItem, toggleCheck, removeCheckItem, updateCheckItemText, canMarkNA,
}: {
  item: any;
  depth: number;
  profiles: any[];
  assignableProfiles: any[];
  task: any;
  upsertCheckItem: any;
  toggleCheck: (item: any) => void;
  removeCheckItem: (item: any) => void;
  updateCheckItemText: (item: any, text: string) => void;
  canMarkNA: boolean;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = item._children && item._children.length > 0;
  const isNA = !!item.is_na;

  const childStats = useMemo(() => {
    if (!hasChildren) return null;
    return countRecursive(item._children);
  }, [item._children, hasChildren]);

  const assignedProfile = profiles.find((p: any) => p.id === item.assigned_to);
  const dueDate = item.due_date;
  const isOverdue = dueDate && new Date(dueDate) < new Date() && !item.is_done;

  const getInitials = (name: string) =>
    name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  const handleAssign = (profileId: string | null) => {
    upsertCheckItem.mutate({
      id: item.id,
      task_id: task.id,
      text: item.text,
      is_done: item.is_done,
      assigned_to: profileId,
      due_date: item.due_date || null,
    });
    if (profileId) {
      const ap = profiles.find((p: any) => p.id === profileId);
      if (ap) {
        supabase.from('notifications').insert({
          user_id: ap.user_id,
          type: 'checklist_assigned',
          title: 'Item de checklist atribuído',
          body: `Você foi atribuído ao item "${item.text}" na tarefa "${task.title}"`,
          link_url: '/tarefas',
        }).then(() => {});
      }
    }
  };

  const handleDueDate = (date: string | null) => {
    upsertCheckItem.mutate({
      id: item.id,
      task_id: task.id,
      text: item.text,
      is_done: item.is_done,
      assigned_to: item.assigned_to || null,
      due_date: date,
    });
  };

  const collaboratorIds: string[] = item.collaborator_ids || [];

  const toggleCollaborator = (profileId: string) => {
    const next = collaboratorIds.includes(profileId)
      ? collaboratorIds.filter(id => id !== profileId)
      : [...collaboratorIds, profileId];
    upsertCheckItem.mutate({
      id: item.id,
      task_id: task.id,
      text: item.text,
      is_done: item.is_done,
      assigned_to: item.assigned_to || null,
      due_date: item.due_date || null,
      collaborator_ids: next,
    } as any);
    // Notify newly added collaborator
    if (!collaboratorIds.includes(profileId)) {
      const ap = profiles.find((p: any) => p.id === profileId);
      if (ap) {
        supabase.from('notifications').insert({
          user_id: ap.user_id,
          type: 'checklist_collaborator',
          title: 'Você foi adicionado a um item',
          body: `Adicionado como colaborador no item "${item.text}" da tarefa "${task.title}"`,
          link_url: '/tarefas',
        }).then(() => {});
      }
    }
  };

  const handleToggleNA = () => {
    upsertCheckItem.mutate({
      id: item.id,
      task_id: task.id,
      text: item.text,
      is_done: item.is_done,
      assigned_to: item.assigned_to || null,
      due_date: item.due_date || null,
      collaborator_ids: collaboratorIds,
      is_na: !isNA,
    } as any);
  };

  return (
    <div>
      <div
        className={cn(
          'flex items-start gap-2 p-2 rounded-md hover:bg-muted/50 group',
          isNA && 'opacity-60 bg-muted/30',
        )}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
      >
        {hasChildren ? (
          <button
            onClick={() => setExpanded(!expanded)}
            className="shrink-0 mt-0.5 text-muted-foreground hover:text-foreground"
          >
            {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </button>
        ) : (
          <Checkbox
            checked={item.is_done ?? false}
            onCheckedChange={() => toggleCheck(item)}
            className="mt-0.5"
            disabled={isNA}
          />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={item.text}
              onChange={e => updateCheckItemText(item, e.target.value)}
              disabled={isNA}
              className={cn(
                'text-sm w-full bg-transparent outline-none border-b border-transparent focus:border-primary/30 transition-colors',
                (item.is_done || isNA) && 'line-through text-muted-foreground',
                hasChildren && 'font-medium',
              )}
            />
            {isNA && <Badge variant="outline" className="text-[9px] h-4 px-1 shrink-0">N/A</Badge>}
            {hasChildren && childStats && (
              <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                {childStats.done}/{childStats.total}
              </span>
            )}
          </div>
          {!hasChildren && (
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
                        onClick={() => handleAssign(null)}
                        className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-muted text-destructive"
                      >
                        Remover atribuição
                      </button>
                    )}
                    {assignableProfiles.map((p: any) => (
                      <button
                        key={p.id}
                        onClick={() => handleAssign(p.id)}
                        className={`w-full text-left text-xs px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2 ${p.id === item.assigned_to ? 'bg-primary/10' : ''}`}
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

              {/* Collaborators (multi) */}
              <Popover>
                <PopoverTrigger asChild>
                  <button className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors">
                    <Users className="h-3 w-3" />
                    {collaboratorIds.length > 0 ? (
                      <span>+{collaboratorIds.length}</span>
                    ) : (
                      <span>Adicionar</span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-56 p-1 max-h-64 overflow-auto" align="start">
                  <p className="text-[10px] text-muted-foreground px-2 py-1">Colaboradores adicionais</p>
                  <div className="space-y-0.5">
                    {assignableProfiles
                      .filter((p: any) => p.id !== item.assigned_to)
                      .map((p: any) => {
                        const selected = collaboratorIds.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => toggleCollaborator(p.id)}
                            className={`w-full text-left text-xs px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2 ${selected ? 'bg-primary/10' : ''}`}
                          >
                            <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-semibold text-primary shrink-0">
                              {getInitials(p.name)}
                            </span>
                            <span className="flex-1">{p.name}</span>
                            {selected && <span className="text-primary">✓</span>}
                          </button>
                        );
                      })}
                  </div>
                </PopoverContent>
              </Popover>

              {/* Due date */}
              <div className="flex items-center gap-1">
                <input
                  type="date"
                  value={dueDate || ''}
                  onChange={e => handleDueDate(e.target.value || null)}
                  className={`text-[10px] bg-transparent outline-none border-none w-[90px] cursor-pointer ${isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'}`}
                />
                {!dueDate && (
                  <CalendarDays className="h-3 w-3 text-muted-foreground pointer-events-none -ml-5" />
                )}
              </div>
            </div>
          )}
          {!hasChildren && collaboratorIds.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1 ml-0.5">
              {collaboratorIds.map(cid => {
                const cp = profiles.find((p: any) => p.id === cid);
                if (!cp) return null;
                return (
                  <Badge key={cid} variant="secondary" className="text-[9px] gap-0.5 pr-0.5 h-4">
                    {cp.name.split(' ')[0]}
                    <button onClick={() => toggleCollaborator(cid)} className="hover:text-destructive">
                      <X className="h-2 w-2" />
                    </button>
                  </Badge>
                );
              })}
            </div>
          )}
          {hasChildren && childStats && childStats.total > 0 && (
            <Progress value={(childStats.done / childStats.total) * 100} className="h-1 mt-1" />
          )}
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          {canMarkNA && (
            <button
              onClick={handleToggleNA}
              title={isNA ? 'Reativar item' : 'Marcar como Não se aplica'}
              className={cn(
                'transition-opacity',
                isNA ? 'text-primary opacity-100' : 'opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground',
              )}
            >
              <Ban className="h-3 w-3" />
            </button>
          )}
          <button
            onClick={() => removeCheckItem(item)}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>
      {expanded && hasChildren && item._children.map((child: any) => (
        <ChecklistItem
          key={child.id}
          item={child}
          depth={depth + 1}
          profiles={profiles}
          assignableProfiles={assignableProfiles}
          task={task}
          upsertCheckItem={upsertCheckItem}
          toggleCheck={toggleCheck}
          removeCheckItem={removeCheckItem}
          updateCheckItemText={updateCheckItemText}
          canMarkNA={canMarkNA}
        />
      ))}
    </div>
  );
}

export function ChecklistSection({
  task, checklist, profiles, checklistDone, checklistTotal, checklistPct,
  toggleCheck, removeCheckItem, updateCheckItemText, upsertCheckItem,
  newCheckItem, setNewCheckItem, addCheckItem,
}: Props) {
  const { data: squadMembers = [] } = useSquadMembers();
  const { role } = useAuth();
  const canMarkNA = role === 'DIRECTOR' || role === 'MANAGER' || role === 'COORDINATOR';

  const taskSquadIds = task.squad_id ? [task.squad_id] : [];
  const relevantMemberUserIds = squadMembers
    .filter((sm: any) => taskSquadIds.includes(sm.squad_id))
    .map((sm: any) => sm.user_id);
  const availableProfiles = profiles.filter((p: any) => relevantMemberUserIds.includes(p.user_id));
  const assignableProfiles = availableProfiles.length > 0 ? availableProfiles : profiles;

  // Build tree structure from flat checklist
  const tree = useMemo(() => buildChecklistTree(checklist), [checklist]);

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
        {tree.map(item => (
          <ChecklistItem
            key={item.id}
            item={item}
            depth={0}
            profiles={profiles}
            assignableProfiles={assignableProfiles}
            task={task}
            upsertCheckItem={upsertCheckItem}
            toggleCheck={toggleCheck}
            removeCheckItem={removeCheckItem}
            updateCheckItemText={updateCheckItemText}
            canMarkNA={canMarkNA}
          />
        ))}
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
