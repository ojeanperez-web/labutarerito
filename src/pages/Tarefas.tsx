import { useState, useMemo } from 'react';
import { LayoutGrid, List, GanttChart, Plus, Filter, X, AlertTriangle, Loader2, Link2, ArrowUpDown, CalendarIcon, Check, UserPlus, Ban } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { useTasks, useUpdateTask, useCreateTask, useCreateStatusEvent, useProjects, useProfiles, useAllProjectPhases, useTaskDependencies } from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import { useRito } from '@/contexts/RitoContext';
import { toast } from '@/hooks/use-toast';
import { useStartTaskWork, useStopTaskWork, useStopAllActiveSessions } from '@/hooks/use-task-timesheet';
import { TaskDetailDrawer } from '@/components/tasks/TaskDetailDrawer';
import { NewTaskModal, type TaskTemplateData } from '@/components/tasks/NewTaskModal';
import { TaskTimeline } from '@/components/tasks/TaskTimeline';
import { TaskTemplates, type TaskTemplate } from '@/components/tasks/TaskTemplates';
import { QuickBlockerModal } from '@/components/tasks/QuickBlockerModal';
import type { Task, TaskStatus, TaskPriority, BlockerType } from '@/types';

const statusColumns: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'BACKLOG', label: 'Backlog', color: 'bg-status-backlog' },
  { status: 'TODO', label: 'A Fazer', color: 'bg-status-todo' },
  { status: 'DOING', label: 'Fazendo', color: 'bg-status-doing' },
  { status: 'BLOCKED', label: 'Bloqueado', color: 'bg-status-blocked' },
  { status: 'DONE', label: 'Concluído', color: 'bg-status-done' },
];

const statusLabels: Record<TaskStatus, string> = {
  BACKLOG: 'Backlog', TODO: 'A Fazer', DOING: 'Fazendo', BLOCKED: 'Bloqueado', DONE: 'Concluído',
};

const priorityColors: Record<string, string> = {
  low: 'text-priority-low', medium: 'text-priority-medium', high: 'text-priority-high', critical: 'text-priority-critical',
};

function AssigneesStack({ owner, collaborators, max = 3 }: { owner: any; collaborators: any[]; max?: number }) {
  const extras = collaborators.filter((c) => c && c.id !== owner?.id);
  const visible = extras.slice(0, max);
  const overflow = extras.length - visible.length;
  const initials = (n: string) => (n || '?').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="flex items-center -space-x-1.5">
      {owner && (
        <div
          title={`Responsável: ${owner.name}`}
          className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground ring-2 ring-background"
        >
          {initials(owner.name)}
        </div>
      )}
      {visible.map((c) => (
        <div
          key={c.id}
          title={c.name}
          className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-foreground ring-2 ring-background"
        >
          {initials(c.name)}
        </div>
      ))}
      {overflow > 0 && (
        <div
          title={extras.slice(max).map((c) => c.name).join(', ')}
          className="flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-muted-foreground ring-2 ring-background"
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}

function QuickAssignees({
  task, profiles, onUpdate,
}: { task: any; profiles: any[]; onUpdate: (taskId: string, patch: { owner_id?: string | null; collaborator_ids?: string[] }) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const owner = profiles.find((p) => p.id === task.owner_id);
  const collaboratorIds: string[] = task.collaborator_ids || [];
  const collaborators = collaboratorIds.map((id) => profiles.find((p) => p.id === id)).filter(Boolean);

  const filtered = profiles.filter((p: any) =>
    !search || (p.name || '').toLowerCase().includes(search.toLowerCase()),
  );

  const toggleCollaborator = (profileId: string) => {
    if (profileId === task.owner_id) return; // owner não vai pra lista de collabs
    const next = collaboratorIds.includes(profileId)
      ? collaboratorIds.filter((id) => id !== profileId)
      : [...collaboratorIds, profileId];
    onUpdate(task.id, { collaborator_ids: next });
  };

  const setOwner = (profileId: string) => {
    // remove do collaborator_ids se estiver lá
    const cleaned = collaboratorIds.filter((id) => id !== profileId);
    onUpdate(task.id, { owner_id: profileId, collaborator_ids: cleaned });
  };

  const clearOwner = () => onUpdate(task.id, { owner_id: null });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center rounded transition-opacity hover:opacity-80"
          title="Editar responsáveis"
        >
          {owner || collaborators.length > 0 ? (
            <AssigneesStack owner={owner} collaborators={collaborators} />
          ) : (
            <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-muted-foreground/60 hover:bg-muted hover:text-foreground">
              <UserPlus className="h-3 w-3" /> Atribuir
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="end" onClick={(e) => e.stopPropagation()}>
        <div className="border-b p-2">
          <input
            type="text"
            placeholder="Buscar pessoa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded border-0 bg-transparent px-1 py-1 text-xs outline-none focus:ring-0"
            autoFocus
          />
        </div>
        <div className="max-h-64 overflow-y-auto p-1">
          {filtered.length === 0 && (
            <p className="px-2 py-3 text-center text-xs text-muted-foreground">Nenhuma pessoa encontrada</p>
          )}
          {filtered.map((p: any) => {
            const isOwner = p.id === task.owner_id;
            const isCollab = collaboratorIds.includes(p.id);
            const initials = (p.name || '?').split(' ').map((s: string) => s[0]).join('').slice(0, 2).toUpperCase();
            return (
              <div
                key={p.id}
                className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-muted/60"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-[10px] font-semibold">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{p.name}</p>
                  {isOwner && <p className="text-[9px] text-primary font-medium">Responsável</p>}
                  {isCollab && !isOwner && <p className="text-[9px] text-muted-foreground">Colaborador</p>}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => isOwner ? clearOwner() : setOwner(p.id)}
                    className={cn(
                      'rounded px-1.5 py-0.5 text-[9px] font-medium transition-colors',
                      isOwner
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-border text-muted-foreground hover:border-primary hover:text-primary',
                    )}
                    title={isOwner ? 'Remover como responsável' : 'Definir como responsável'}
                  >
                    Resp.
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCollaborator(p.id)}
                    disabled={isOwner}
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded transition-colors',
                      isCollab ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted',
                      isOwner && 'opacity-30 cursor-not-allowed',
                    )}
                    title={isCollab ? 'Remover colaborador' : 'Adicionar colaborador'}
                  >
                    {isCollab ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function QuickDueDate({ task, onChange }: { task: any; onChange: (iso: string | null) => void }) {
  const [open, setOpen] = useState(false);
  const value = task.due_date ? new Date(task.due_date + 'T00:00:00') : undefined;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const isOverdue = value && task.status !== 'DONE' && value < today;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] transition-colors hover:bg-muted',
            value ? (isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground') : 'text-muted-foreground/60 hover:text-foreground',
          )}
          title={value ? 'Alterar prazo' : 'Definir prazo'}
        >
          <CalendarIcon className="h-3 w-3" />
          {value
            ? value.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
            : 'Prazo'}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start" onClick={(e) => e.stopPropagation()}>
        <Calendar
          mode="single"
          selected={value}
          onSelect={(d) => {
            onChange(d ? d.toISOString().slice(0, 10) : null);
            setOpen(false);
          }}
          initialFocus
          className={cn('p-3 pointer-events-auto')}
        />
        {value && (
          <div className="border-t p-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-muted-foreground"
              onClick={(e) => { e.stopPropagation(); onChange(null); setOpen(false); }}
            >
              <X className="h-3 w-3 mr-1" /> Remover prazo
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

function TaskCard({ task, profiles, projects, isDragging, onClick, blockedByDeps, onDueDateChange, onAssigneesUpdate, canMarkNA, onToggleNA }: {
  task: any; profiles: any[]; projects: any[]; isDragging?: boolean; onClick?: () => void; blockedByDeps?: boolean;
  onDueDateChange: (taskId: string, iso: string | null) => void;
  onAssigneesUpdate: (taskId: string, patch: { owner_id?: string | null; collaborator_ids?: string[] }) => void;
  canMarkNA?: boolean;
  onToggleNA?: (taskId: string, next: boolean) => void;
}) {
  const project = projects.find(p => p.id === task.project_id);
  const isNA = !!task.is_na;

  return (
    <Card
      onClick={onClick}
      className={cn(
        'cursor-grab active:cursor-grabbing transition-shadow border border-border/60',
        isDragging ? 'shadow-lg ring-2 ring-primary/20 rotate-1' : 'hover:shadow-md',
        blockedByDeps && !isNA ? 'border-destructive/40' : '',
        isNA && 'opacity-60 bg-muted/40 border-dashed',
      )}
    >
      <CardContent className="p-3 space-y-2">
        {project && (
          <p className={cn('text-[10px] font-medium uppercase tracking-wide', isNA ? 'text-muted-foreground/60 line-through' : 'text-muted-foreground')}>{project.name}</p>
        )}
        <div className="flex items-start justify-between gap-2">
          <p className={cn('text-sm font-medium leading-snug flex-1', isNA && 'line-through text-muted-foreground')}>{task.title}</p>
          {isNA && <Badge variant="outline" className="text-[9px] h-4 px-1 shrink-0">N/A</Badge>}
        </div>
        {blockedByDeps && !isNA && (
          <div className="flex items-center gap-1 text-[10px] text-destructive font-medium">
            <Link2 className="h-3 w-3" />
            Aguardando pré-requisitos
          </div>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className={cn('text-xs font-semibold', priorityColors[task.priority], isNA && 'opacity-50')}>
              {task.priority === 'critical' ? '🔴' : task.priority === 'high' ? '●' : task.priority === 'medium' ? '◑' : '○'}
            </span>
            <QuickDueDate task={task} onChange={(iso) => onDueDateChange(task.id, iso)} />
          </div>
          <div className="flex items-center gap-1">
            <QuickAssignees task={task} profiles={profiles} onUpdate={onAssigneesUpdate} />
            {canMarkNA && onToggleNA && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onToggleNA(task.id, !isNA); }}
                title={isNA ? 'Reativar tarefa' : 'Marcar como Não se aplica'}
                className={cn(
                  'inline-flex items-center justify-center h-5 w-5 rounded transition-colors',
                  isNA ? 'text-primary hover:bg-primary/10' : 'text-muted-foreground/60 hover:text-foreground hover:bg-muted',
                )}
              >
                <Ban className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Tarefas() {
  const { profile, role } = useAuth();
  const canMarkNA = role === 'DIRECTOR' || role === 'MANAGER' || role === 'COORDINATOR';
  const { data: tasks = [], isLoading } = useTasks();
  const { data: projects = [] } = useProjects();
  const { data: profiles = [] } = useProfiles();
  const { data: allPhases = [] } = useAllProjectPhases();
  const { data: taskDependencies = [] } = useTaskDependencies();
  const updateTask = useUpdateTask();
  const createTask = useCreateTask();
  const createStatusEvent = useCreateStatusEvent();
  const startTaskWork = useStartTaskWork();
  const stopTaskWork = useStopTaskWork();
  const stopAllActive = useStopAllActiveSessions();
  const { trackTask } = useRito();

  const [view, setView] = useState<'board' | 'list' | 'timeline'>('board');
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [blockerOpen, setBlockerOpen] = useState(false);
  const [templateData, setTemplateData] = useState<TaskTemplateData | null>(null);
  const [filterProject, setFilterProject] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterOwner, setFilterOwner] = useState<string>('all');
  const [filterPhase, setFilterPhase] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('created_desc');

  const hasFilters = filterProject !== 'all' || filterPriority !== 'all' || filterOwner !== 'all' || filterPhase !== 'all';
  const clearFilters = () => { setFilterProject('all'); setFilterPriority('all'); setFilterOwner('all'); setFilterPhase('all'); };

  // Coordenadores/Colaboradores: só listar projetos que possuem tarefas visíveis ao usuário
  const visibleProjects = useMemo(() => {
    if (role === 'DIRECTOR' || role === 'MANAGER') return projects;
    const ids = new Set((tasks as any[]).map((t) => t.project_id).filter(Boolean));
    return (projects as any[]).filter((p) => ids.has(p.id));
  }, [projects, tasks, role]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t: any) => {
      if (filterProject !== 'all' && t.project_id !== filterProject) return false;
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
      if (filterOwner !== 'all' && t.owner_id !== filterOwner) return false;
      if (filterPhase !== 'all' && t.phase_id !== filterPhase) return false;
      return true;
    });
  }, [tasks, filterProject, filterPriority, filterOwner, filterPhase]);

  const sortedTasks = useMemo(() => {
    const arr = [...filteredTasks];
    const farFuture = 8640000000000000;
    const numFromTitle = (t: string) => {
      const m = (t || '').match(/\d+(\.\d+)?/);
      return m ? parseFloat(m[0]) : NaN;
    };
    arr.sort((a: any, b: any) => {
      switch (sortBy) {
        case 'title_asc': return (a.title || '').localeCompare(b.title || '', 'pt-BR');
        case 'title_desc': return (b.title || '').localeCompare(a.title || '', 'pt-BR');
        case 'created_desc': return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'created_asc': return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'due_asc': {
          const da = a.due_date ? new Date(a.due_date).getTime() : farFuture;
          const db = b.due_date ? new Date(b.due_date).getTime() : farFuture;
          return da - db;
        }
        case 'due_desc': {
          const da = a.due_date ? new Date(a.due_date).getTime() : -farFuture;
          const db = b.due_date ? new Date(b.due_date).getTime() : -farFuture;
          return db - da;
        }
        case 'num_asc': {
          const na = numFromTitle(a.title); const nb = numFromTitle(b.title);
          if (isNaN(na) && isNaN(nb)) return 0;
          if (isNaN(na)) return 1;
          if (isNaN(nb)) return -1;
          return na - nb;
        }
        case 'num_desc': {
          const na = numFromTitle(a.title); const nb = numFromTitle(b.title);
          if (isNaN(na) && isNaN(nb)) return 0;
          if (isNaN(na)) return 1;
          if (isNaN(nb)) return -1;
          return nb - na;
        }
        default: return 0;
      }
    });
    return arr;
  }, [filteredTasks, sortBy]);

  const taskOwnerIds = [...new Set(tasks.map((t: any) => t.owner_id).filter(Boolean))];

  const openTask = (task: any) => { setSelectedTask(task); setDrawerOpen(true); };

  const handleQuickDueDate = (taskId: string, iso: string | null) => {
    updateTask.mutate({ id: taskId, due_date: iso } as any);
    toast({ title: iso ? 'Prazo atualizado' : 'Prazo removido', description: iso ? new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') : undefined });
  };

  const handleAssigneesUpdate = (taskId: string, patch: { owner_id?: string | null; collaborator_ids?: string[] }) => {
    updateTask.mutate({ id: taskId, ...patch } as any);
  };

  const handleToggleNA = (taskId: string, next: boolean) => {
    updateTask.mutate({ id: taskId, is_na: next } as any);
    toast({ title: next ? 'Marcada como N/A' : 'Tarefa reativada', description: next ? 'Esta tarefa não conta no progresso da etapa.' : undefined });
  };

  const handleTaskCreated = (taskData: Task) => {
    createTask.mutate({
      title: taskData.title,
      description: taskData.description,
      purpose: taskData.purpose,
      priority: taskData.priority,
      status: taskData.status,
      due_date: taskData.due_date,
      project_id: taskData.project_id || null,
      owner_id: taskData.owner_id || profile?.id || null,
      created_by: profile?.id || null,
      squad_id: taskData.squad_id || null,
      collaborator_ids: taskData.collaborator_ids || [],
    });
    setTemplateData(null);
  };

  const handleTemplateSelect = (template: TaskTemplate) => {
    setTemplateData({ title: template.title, description: template.description, purpose: template.purpose, priority: template.priority });
    setNewTaskOpen(true);
  };

  const handleBlock = (taskId: string, blockerType: BlockerType, reason: string) => {
    const task = tasks.find((t: any) => t.id === taskId);
    updateTask.mutate({ id: taskId, status: 'BLOCKED' });
    if (task) {
      createStatusEvent.mutate({ task_id: taskId, from_status: task.status, to_status: 'BLOCKED', user_id: profile?.id || null });
    }
  };

  const handleDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStatus = destination.droppableId as TaskStatus;
    const oldStatus = source.droppableId as TaskStatus;
    const task = tasks.find((t: any) => t.id === draggableId);

    // Check if task has incomplete dependencies — warn user
    const hasIncompleteDeps = (newStatus === 'TODO' || newStatus === 'DOING') && taskDependencies.some((d: any) => {
      if (d.task_id !== draggableId) return false;
      const depTask = tasks.find((t: any) => t.id === d.depends_on_task_id);
      return depTask && depTask.status !== 'DONE';
    });

    if (hasIncompleteDeps) {
      toast({ title: 'Pré-requisitos pendentes', description: 'Esta tarefa será mantida como bloqueada até que seus pré-requisitos sejam concluídos.', variant: 'destructive' });
      return;
    }

    const updates: Record<string, any> = { id: draggableId, status: newStatus };
    if (newStatus === 'DONE' && oldStatus !== 'DONE') updates.completed_at = new Date().toISOString();
    else if (newStatus !== 'DONE') updates.completed_at = null;
    if (!task?.first_progress_at && oldStatus === 'BACKLOG' && newStatus !== 'BACKLOG') {
      updates.first_progress_at = new Date().toISOString();
    }

    updateTask.mutate(updates as { id: string } & Record<string, any>);
    createStatusEvent.mutate({ task_id: draggableId, from_status: oldStatus, to_status: newStatus, user_id: profile?.id || null });

    // ── Auto-timesheet: start/stop tracking ──
    if (newStatus === 'DOING' && oldStatus !== 'DOING') {
      // Track in rito + stop any other active sessions first, then start this one
      if (task) trackTask({ id: task.id, title: task.title, status: newStatus });
      stopAllActive.mutateAsync().then(() => {
        startTaskWork.mutate({ taskId: draggableId });
      });
    } else if (oldStatus === 'DOING' && newStatus !== 'DOING') {
      // Update tracked task status + stop tracking
      if (task) trackTask({ id: task.id, title: task.title, status: newStatus });
      stopTaskWork.mutate({ taskId: draggableId, task });
    }

    toast({ title: `Tarefa movida para ${statusLabels[newStatus]}`, description: `"${task?.title}"` });
  };

  const getTasksForColumn = (status: TaskStatus) => sortedTasks.filter((t: any) => t.status === status);

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">Tarefas</h1>
          <p className="text-sm text-muted-foreground">Gerencie suas entregas com clareza.</p>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={view} onValueChange={(v) => setView(v as any)}>
            <TabsList className="h-8">
              <TabsTrigger value="board" className="gap-1 text-xs px-2"><LayoutGrid className="h-3 w-3" /> Board</TabsTrigger>
              <TabsTrigger value="list" className="gap-1 text-xs px-2"><List className="h-3 w-3" /> Lista</TabsTrigger>
              <TabsTrigger value="timeline" className="gap-1 text-xs px-2"><GanttChart className="h-3 w-3" /> Timeline</TabsTrigger>
            </TabsList>
          </Tabs>
          <TaskTemplates onSelect={handleTemplateSelect} />
          <Button variant="outline" size="sm" className="gap-1 text-xs text-destructive" onClick={() => setBlockerOpen(true)}>
            <AlertTriangle className="h-3 w-3" /> Bloqueio
          </Button>
          <Button size="sm" className="gap-1" onClick={() => { setTemplateData(null); setNewTaskOpen(true); }}>
            <Plus className="h-3 w-3" /> Nova Tarefa
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-3.5 w-3.5 text-muted-foreground" />
        <Select value={filterProject} onValueChange={setFilterProject}>
          <SelectTrigger className="h-8 w-[150px] text-xs"><SelectValue placeholder="Projeto" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos projetos</SelectItem>
            {visibleProjects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="h-8 w-[130px] text-xs"><SelectValue placeholder="Prioridade" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="critical">🔴 Crítica</SelectItem>
            <SelectItem value="high">● Alta</SelectItem>
            <SelectItem value="medium">◑ Média</SelectItem>
            <SelectItem value="low">○ Baixa</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterOwner} onValueChange={setFilterOwner}>
          <SelectTrigger className="h-8 w-[150px] text-xs"><SelectValue placeholder="Responsável" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {taskOwnerIds.map(id => {
              const u = profiles.find((p: any) => p.id === id);
              return u ? <SelectItem key={id as string} value={id as string}>{u.name}</SelectItem> : null;
            })}
          </SelectContent>
        </Select>
        <Select value={filterPhase} onValueChange={setFilterPhase}>
          <SelectTrigger className="h-8 w-[150px] text-xs"><SelectValue placeholder="Etapa" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas etapas</SelectItem>
            {(allPhases as any[]).map((ph: any) => (
              <SelectItem key={ph.id} value={ph.id}>{ph.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-1">
          <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="h-8 w-[180px] text-xs"><SelectValue placeholder="Ordenar" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="created_desc">Mais recentes</SelectItem>
              <SelectItem value="created_asc">Mais antigas</SelectItem>
              <SelectItem value="title_asc">Título A-Z</SelectItem>
              <SelectItem value="title_desc">Título Z-A</SelectItem>
              <SelectItem value="due_asc">Prazo (mais próximo)</SelectItem>
              <SelectItem value="due_desc">Prazo (mais distante)</SelectItem>
              <SelectItem value="num_asc">Numerais ↑</SelectItem>
              <SelectItem value="num_desc">Numerais ↓</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2 text-xs gap-1 text-muted-foreground">
            <X className="h-3 w-3" /> Limpar
          </Button>
        )}
      </div>

      {/* Kanban Board */}
      {view === 'board' && (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {statusColumns.map(col => {
              const columnTasks = getTasksForColumn(col.status);
              return (
                <div key={col.status} className="flex-shrink-0 w-[280px]">
                  <div className="flex items-center gap-2 mb-3 px-1">
                    <div className={`h-2 w-2 rounded-full ${col.color}`} />
                    <span className="text-sm font-semibold text-foreground">{col.label}</span>
                    <Badge variant="secondary" className="text-[10px] px-1.5 h-4">{columnTasks.length}</Badge>
                  </div>
                  <Droppable droppableId={col.status}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`space-y-2 min-h-[200px] p-2 rounded-lg transition-colors ${
                          snapshot.isDraggingOver ? 'bg-primary/5 ring-2 ring-primary/20 ring-dashed' : 'bg-muted/30'
                        }`}
                      >
                        {columnTasks.map((task: any, index: number) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided, snapshot) => (
                              <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                                <TaskCard
                                  task={task}
                                  profiles={profiles}
                                  projects={projects}
                                  isDragging={snapshot.isDragging}
                                  onClick={() => openTask(task)}
                                  blockedByDeps={task.status === 'BLOCKED' && taskDependencies.some((d: any) => {
                                    if (d.task_id !== task.id) return false;
                                    const depTask = tasks.find((t: any) => t.id === d.depends_on_task_id);
                                    return depTask && depTask.status !== 'DONE';
                                  })}
                                  onDueDateChange={handleQuickDueDate}
                                  onAssigneesUpdate={handleAssigneesUpdate}
                                  canMarkNA={canMarkNA}
                                  onToggleNA={handleToggleNA}
                                />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium text-muted-foreground">Tarefa</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Prioridade</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Responsável</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Prazo</th>
                <th className="text-left p-3 font-medium text-muted-foreground w-20">Ações</th>
              </tr>
            </thead>
            <tbody>
              {sortedTasks.map((task: any) => {
                const owner = profiles.find((p: any) => p.id === task.owner_id);
                const isNA = !!task.is_na;
                return (
                  <tr
                    key={task.id}
                    className={cn(
                      'border-b hover:bg-muted/30 cursor-pointer transition-colors',
                      isNA && 'opacity-60 bg-muted/20',
                    )}
                    onClick={() => openTask(task)}
                  >
                    <td className={cn('p-3 font-medium', isNA && 'line-through text-muted-foreground')}>
                      <span className="inline-flex items-center gap-2">
                        {task.title}
                        {isNA && <Badge variant="outline" className="text-[9px] h-4 px-1">N/A</Badge>}
                      </span>
                    </td>
                    <td className="p-3"><Badge variant="secondary" className="text-[10px]">{task.status}</Badge></td>
                    <td className="p-3"><span className={`text-xs font-semibold ${priorityColors[task.priority]}`}>{task.priority}</span></td>
                    <td className="p-3">
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <QuickAssignees task={task} profiles={profiles} onUpdate={handleAssigneesUpdate} />
                        <span className="text-xs text-muted-foreground">{owner?.name || '—'}</span>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">{task.due_date ? new Date(task.due_date).toLocaleDateString('pt-BR') : '—'}</td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      {canMarkNA && (
                        <button
                          type="button"
                          onClick={() => handleToggleNA(task.id, !isNA)}
                          title={isNA ? 'Reativar' : 'Marcar como N/A'}
                          className={cn(
                            'inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] transition-colors',
                            isNA ? 'text-primary hover:bg-primary/10' : 'text-muted-foreground/70 hover:text-foreground hover:bg-muted',
                          )}
                        >
                          <Ban className="h-3 w-3" />
                          {isNA ? 'Reativar' : 'N/A'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Timeline View */}
      {view === 'timeline' && <TaskTimeline tasks={sortedTasks} onTaskClick={openTask} />}

      <TaskDetailDrawer task={selectedTask} open={drawerOpen} onOpenChange={setDrawerOpen} />
      <NewTaskModal open={newTaskOpen} onOpenChange={setNewTaskOpen} onTaskCreated={handleTaskCreated} templateData={templateData} />
      <QuickBlockerModal open={blockerOpen} onOpenChange={setBlockerOpen} tasks={tasks} onBlock={handleBlock} />
    </div>
  );
}
