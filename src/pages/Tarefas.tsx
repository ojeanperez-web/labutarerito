import { useState, useMemo } from 'react';
import { LayoutGrid, List, GanttChart, Plus, Filter, X, AlertTriangle } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { mockTasks as initialTasks, getUserById, getProjectById, mockProjects, mockUsers } from '@/data/mock-data';
import { toast } from '@/hooks/use-toast';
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
  BACKLOG: 'Backlog',
  TODO: 'A Fazer',
  DOING: 'Fazendo',
  BLOCKED: 'Bloqueado',
  DONE: 'Concluído',
};

const priorityColors: Record<string, string> = {
  low: 'text-priority-low',
  medium: 'text-priority-medium',
  high: 'text-priority-high',
  critical: 'text-priority-critical',
};

function TaskCard({ task, isDragging, onClick }: { task: Task; isDragging?: boolean; onClick?: () => void }) {
  const owner = getUserById(task.owner_id);
  const project = getProjectById(task.project_id);

  return (
    <Card onClick={onClick} className={`cursor-grab active:cursor-grabbing transition-shadow border border-border/60 ${isDragging ? 'shadow-lg ring-2 ring-primary/20 rotate-1' : 'hover:shadow-md'}`}>
      <CardContent className="p-3 space-y-2">
        {project && (
          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
            {project.name}
          </p>
        )}
        <p className="text-sm font-medium leading-snug">{task.title}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className={`text-xs font-semibold ${priorityColors[task.priority]}`}>
              {task.priority === 'critical' ? '🔴' : task.priority === 'high' ? '●' : task.priority === 'medium' ? '◑' : '○'}
            </span>
            {task.due_date && (
              <span className="text-[10px] text-muted-foreground">
                {new Date(task.due_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
              </span>
            )}
          </div>
          {owner && (
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[9px] font-semibold text-primary">
              {owner.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Tarefas() {
  const [view, setView] = useState<'board' | 'list' | 'timeline'>('board');
  const [tasks, setTasks] = useState<Task[]>([...initialTasks]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [blockerOpen, setBlockerOpen] = useState(false);
  const [templateData, setTemplateData] = useState<TaskTemplateData | null>(null);
  const [filterProject, setFilterProject] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterOwner, setFilterOwner] = useState<string>('all');

  const hasFilters = filterProject !== 'all' || filterPriority !== 'all' || filterOwner !== 'all';

  const clearFilters = () => {
    setFilterProject('all');
    setFilterPriority('all');
    setFilterOwner('all');
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (filterProject !== 'all' && t.project_id !== filterProject) return false;
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
      if (filterOwner !== 'all' && t.owner_id !== filterOwner) return false;
      return true;
    });
  }, [tasks, filterProject, filterPriority, filterOwner]);

  // Unique owners from tasks
  const taskOwnerIds = [...new Set(tasks.map(t => t.owner_id))];

  const openTask = (task: Task) => {
    setSelectedTask(task);
    setDrawerOpen(true);
  };

  const handleTaskCreated = (task: Task) => {
    setTasks(prev => [...prev, task]);
    setTemplateData(null);
  };

  const handleTemplateSelect = (template: TaskTemplate) => {
    setTemplateData({
      title: template.title,
      description: template.description,
      purpose: template.purpose,
      priority: template.priority,
    });
    setNewTaskOpen(true);
  };

  const handleBlock = (taskId: string, blockerType: BlockerType, reason: string) => {
    setTasks(prev => prev.map(t =>
      t.id === taskId
        ? { ...t, status: 'BLOCKED' as TaskStatus, updated_at: new Date().toISOString() }
        : t
    ));
  };

  const handleDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStatus = destination.droppableId as TaskStatus;
    const oldStatus = source.droppableId as TaskStatus;

    setTasks(prev => {
      const updated = [...prev];
      const taskIndex = updated.findIndex(t => t.id === draggableId);
      if (taskIndex === -1) return prev;

      const task = { ...updated[taskIndex] };
      task.status = newStatus;
      task.updated_at = new Date().toISOString();

      // Set completed_at when moving to DONE
      if (newStatus === 'DONE' && oldStatus !== 'DONE') {
        task.completed_at = new Date().toISOString();
      } else if (newStatus !== 'DONE') {
        task.completed_at = null;
      }

      // Set first_progress_at when first moving out of BACKLOG
      if (!task.first_progress_at && oldStatus === 'BACKLOG' && newStatus !== 'BACKLOG') {
        task.first_progress_at = new Date().toISOString();
      }

      updated[taskIndex] = task;
      return updated;
    });

    toast({
      title: `Tarefa movida para ${statusLabels[newStatus]}`,
      description: `"${tasks.find(t => t.id === draggableId)?.title}"`,
    });
  };

  // Group tasks by status preserving order
  const getTasksForColumn = (status: TaskStatus) => filteredTasks.filter(t => t.status === status);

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
              <TabsTrigger value="board" className="gap-1 text-xs px-2">
                <LayoutGrid className="h-3 w-3" /> Board
              </TabsTrigger>
              <TabsTrigger value="list" className="gap-1 text-xs px-2">
                <List className="h-3 w-3" /> Lista
              </TabsTrigger>
              <TabsTrigger value="timeline" className="gap-1 text-xs px-2">
                <GanttChart className="h-3 w-3" /> Timeline
              </TabsTrigger>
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
          <SelectTrigger className="h-8 w-[150px] text-xs">
            <SelectValue placeholder="Projeto" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos projetos</SelectItem>
            {mockProjects.map(p => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="h-8 w-[130px] text-xs">
            <SelectValue placeholder="Prioridade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="critical">🔴 Crítica</SelectItem>
            <SelectItem value="high">● Alta</SelectItem>
            <SelectItem value="medium">◑ Média</SelectItem>
            <SelectItem value="low">○ Baixa</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterOwner} onValueChange={setFilterOwner}>
          <SelectTrigger className="h-8 w-[150px] text-xs">
            <SelectValue placeholder="Responsável" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {taskOwnerIds.map(id => {
              const u = getUserById(id);
              return u ? <SelectItem key={id} value={id}>{u.name}</SelectItem> : null;
            })}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2 text-xs gap-1 text-muted-foreground">
            <X className="h-3 w-3" /> Limpar
          </Button>
        )}
      </div>

      {/* Kanban Board with Drag & Drop */}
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
                    <Badge variant="secondary" className="text-[10px] px-1.5 h-4">
                      {columnTasks.length}
                    </Badge>
                  </div>
                  <Droppable droppableId={col.status}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`space-y-2 min-h-[200px] p-2 rounded-lg transition-colors ${
                          snapshot.isDraggingOver
                            ? 'bg-primary/5 ring-2 ring-primary/20 ring-dashed'
                            : 'bg-muted/30'
                        }`}
                      >
                        {columnTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                              >
                                <TaskCard task={task} isDragging={snapshot.isDragging} onClick={() => openTask(task)} />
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
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map(task => {
                const owner = getUserById(task.owner_id);
                return (
                  <tr key={task.id} className="border-b hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => openTask(task)}>
                    <td className="p-3 font-medium">{task.title}</td>
                    <td className="p-3">
                      <Badge variant="secondary" className="text-[10px]">{task.status}</Badge>
                    </td>
                    <td className="p-3">
                      <span className={`text-xs font-semibold ${priorityColors[task.priority]}`}>{task.priority}</span>
                    </td>
                    <td className="p-3 text-muted-foreground">{owner?.name || '—'}</td>
                    <td className="p-3 text-muted-foreground">
                      {task.due_date ? new Date(task.due_date).toLocaleDateString('pt-BR') : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Timeline View */}
      {view === 'timeline' && (
        <TaskTimeline tasks={filteredTasks} onTaskClick={openTask} />
      )}
      <TaskDetailDrawer task={selectedTask} open={drawerOpen} onOpenChange={setDrawerOpen} />
      <NewTaskModal open={newTaskOpen} onOpenChange={setNewTaskOpen} onTaskCreated={handleTaskCreated} templateData={templateData} />
      <QuickBlockerModal open={blockerOpen} onOpenChange={setBlockerOpen} tasks={tasks} onBlock={handleBlock} />
    </div>
  );
}
