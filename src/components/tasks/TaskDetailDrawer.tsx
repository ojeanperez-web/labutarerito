import { useState } from 'react';
import {
  Target, CheckSquare, MessageSquare, Gavel, Link2, History, Clock,
  Send, Plus, Trash2, User, Calendar, AlertTriangle, Play, Square, Users,
} from 'lucide-react';
import { useActiveFocusSession, useStartTaskWork, useStopTaskWork, useStopAllActiveSessions } from '@/hooks/use-task-timesheet';
import { ChecklistSection } from './ChecklistSection';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import {
  useChecklistItems, useUpsertChecklistItem, useDeleteChecklistItem,
  useTaskComments, useCreateComment,
  useTaskStatusEvents, useFocusSessions, useProfiles, useProjects, useTasks,
  useSquads, useTaskSquads, useAddTaskSquad, useRemoveTaskSquad, useUpdateTask,
} from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import type { Task, TaskStatus } from '@/types';

const statusLabels: Record<TaskStatus, string> = {
  BACKLOG: 'Backlog', TODO: 'A Fazer', DOING: 'Fazendo', BLOCKED: 'Bloqueado', DONE: 'Concluído',
};

const statusColors: Record<TaskStatus, string> = {
  BACKLOG: 'bg-[hsl(var(--status-backlog))]', TODO: 'bg-[hsl(var(--status-todo))]',
  DOING: 'bg-[hsl(var(--status-doing))]', BLOCKED: 'bg-[hsl(var(--status-blocked))]',
  DONE: 'bg-[hsl(var(--status-done))]',
};

const priorityLabels: Record<string, string> = {
  low: 'Baixa', medium: 'Média', high: 'Alta', critical: 'Crítica',
};

const sections = [
  { id: 'purpose', icon: Target, label: 'Propósito' },
  { id: 'checklist', icon: CheckSquare, label: 'Checklist' },
  { id: 'squads', icon: Users, label: 'Times' },
  { id: 'comments', icon: MessageSquare, label: 'Comentários' },
  { id: 'decisions', icon: Gavel, label: 'Decisões' },
  { id: 'dependencies', icon: Link2, label: 'Dependências' },
  { id: 'history', icon: History, label: 'Histórico' },
  { id: 'time', icon: Clock, label: 'Tempo' },
] as const;

type SectionId = (typeof sections)[number]['id'];

interface Props {
  task: any | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskDetailDrawer({ task, open, onOpenChange }: Props) {
  const { profile } = useAuth();
  const { data: profiles = [] } = useProfiles();
  const { data: projects = [] } = useProjects();
  const { data: allTasks = [] } = useTasks();
  const { data: allSquads = [] } = useSquads();

  const taskId = task?.id;
  const { data: checklist = [] } = useChecklistItems(taskId);
  const { data: comments = [] } = useTaskComments(taskId);
  const { data: statusEvents = [] } = useTaskStatusEvents(taskId);
  const { data: focusSessions = [] } = useFocusSessions(taskId);
  const { data: activeSession } = useActiveFocusSession(taskId);
  const { data: taskSquads = [] } = useTaskSquads(taskId);

  const startWork = useStartTaskWork();
  const stopWork = useStopTaskWork();
  const stopAll = useStopAllActiveSessions();

  const upsertCheckItem = useUpsertChecklistItem();
  const deleteCheckItem = useDeleteChecklistItem();
  const createComment = useCreateComment();
  const addSquad = useAddTaskSquad();
  const removeSquad = useRemoveTaskSquad();
  const updateTask = useUpdateTask();

  const [activeSection, setActiveSection] = useState<SectionId>('purpose');
  const [newComment, setNewComment] = useState('');
  const [newCheckItem, setNewCheckItem] = useState('');

  if (!task) return null;

  const isTracking = !!activeSession;

  const handleToggleTracking = () => {
    if (isTracking) {
      stopWork.mutate({ taskId: task.id, task });
    } else {
      stopAll.mutateAsync().then(() => {
        startWork.mutate({ taskId: task.id });
      });
    }
  };

  const owner = profiles.find(p => p.id === task.owner_id);
  const creator = profiles.find(p => p.id === task.created_by);
  const project = projects.find(p => p.id === task.project_id);
  const collaboratorIds: string[] = task.collaborator_ids || [];
  const collaborators = collaboratorIds.map(id => profiles.find(p => p.id === id)).filter(Boolean);
  const dependencies = allTasks.filter((t: any) => t.id !== task.id && t.project_id === task.project_id && t.status !== 'DONE').slice(0, 3);

  const checklistDone = checklist.filter(c => c.is_done).length;
  const checklistTotal = checklist.length;
  const checklistPct = checklistTotal > 0 ? (checklistDone / checklistTotal) * 100 : 0;

  const totalFocusMin = focusSessions.reduce((s, f) => s + (f.minutes || 0), 0);
  const estimateH = task.estimate_minutes ? (task.estimate_minutes / 60).toFixed(1) : null;
  const actualH = ((task.actual_minutes || 0) / 60).toFixed(1);

  const toggleCheck = (item: any) => {
    upsertCheckItem.mutate({ id: item.id, task_id: task.id, text: item.text, is_done: !item.is_done });
  };

  const removeCheckItem = (item: any) => {
    deleteCheckItem.mutate({ id: item.id, task_id: task.id });
  };

  const updateCheckItemText = (item: any, text: string) => {
    upsertCheckItem.mutate({ id: item.id, task_id: task.id, text, is_done: item.is_done });
  };

  const addCheckItem = () => {
    if (!newCheckItem.trim()) return;
    upsertCheckItem.mutate({ task_id: task.id, text: newCheckItem.trim(), is_done: false });
    setNewCheckItem('');
  };

  const addComment = () => {
    if (!newComment.trim()) return;
    createComment.mutate({ task_id: task.id, text: newComment.trim(), user_id: profile?.id || null });
    setNewComment('');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[520px] p-0 flex flex-col">
        <SheetHeader className="p-5 pb-3 space-y-3 border-b">
          <div className="flex items-start gap-2">
            <div className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 ${statusColors[task.status as TaskStatus]}`} />
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-base font-semibold leading-snug">{task.title}</SheetTitle>
              <p className="text-xs text-muted-foreground mt-0.5">{project?.name}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                size="sm"
                variant={isTracking ? 'destructive' : 'default'}
                className="gap-1 text-xs h-7 px-2.5"
                onClick={handleToggleTracking}
                disabled={startWork.isPending || stopWork.isPending}
              >
                {isTracking ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {isTracking ? 'Parar' : 'Iniciar'}
              </Button>
              <Badge variant="secondary" className="text-[10px] shrink-0">{statusLabels[task.status as TaskStatus]}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 bg-muted/50 rounded-md px-2 py-1.5">
              <User className="h-3 w-3 text-muted-foreground shrink-0" />
              <div><span className="text-muted-foreground">Solicitado por</span><p className="font-medium text-foreground">{creator?.name || '—'}</p></div>
            </div>
            <div className="flex items-center gap-1.5 bg-muted/50 rounded-md px-2 py-1.5">
              <User className="h-3 w-3 text-primary shrink-0" />
              <div><span className="text-muted-foreground">Responsável</span><p className="font-medium text-foreground">{owner?.name || '—'}</p></div>
            </div>
            <div className="flex items-center gap-1.5 bg-muted/50 rounded-md px-2 py-1.5">
              <Calendar className="h-3 w-3 text-muted-foreground shrink-0" />
              <div><span className="text-muted-foreground">Prazo</span><p className="font-medium text-foreground">{task.due_date ? new Date(task.due_date).toLocaleDateString('pt-BR') : 'Sem prazo'}</p></div>
            </div>
            <div className="flex items-center gap-1.5 bg-muted/50 rounded-md px-2 py-1.5">
              <span className={`text-xs font-semibold`}>
                {task.priority === 'critical' ? '🔴' : task.priority === 'high' ? '●' : task.priority === 'medium' ? '◑' : '○'}
              </span>
              <div><span className="text-muted-foreground">Prioridade</span><p className="font-medium text-foreground">{priorityLabels[task.priority]}</p></div>
            </div>
          </div>

          <div className="bg-primary/5 border border-primary/10 rounded-lg p-3">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">O que fazer</p>
            <p className="text-sm leading-relaxed">{task.description || 'Sem descrição.'}</p>
          </div>
        </SheetHeader>

        <div className="flex gap-1 px-4 py-2 border-b overflow-x-auto">
          {sections.map(s => (
            <button key={s.id} onClick={() => setActiveSection(s.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                activeSection === s.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'
              }`}>
              <s.icon className="h-3 w-3" />{s.label}
            </button>
          ))}
        </div>

        <ScrollArea className="flex-1 px-5 py-4">
          {activeSection === 'purpose' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Por quê?</h4>
                <p className="text-sm leading-relaxed bg-primary/5 border border-primary/10 rounded-lg p-3">{task.purpose || 'Sem propósito definido.'}</p>
              </div>
              <Separator />
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Descrição</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{task.description}</p>
              </div>
              <Separator />
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Colaboradores</h4>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px] gap-1">
                        <Plus className="h-3 w-3" /> Adicionar
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 p-1 max-h-64 overflow-auto" align="end">
                      <div className="space-y-0.5">
                        {profiles
                          .filter((p: any) => p.id !== task.owner_id && !collaboratorIds.includes(p.id))
                          .map((p: any) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => updateTask.mutate({ id: task.id, collaborator_ids: [...collaboratorIds, p.id] })}
                              className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2"
                            >
                              <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-semibold text-primary shrink-0">
                                {p.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || '?'}
                              </span>
                              <span className="flex-1">{p.name}</span>
                            </button>
                          ))}
                        {profiles.filter((p: any) => p.id !== task.owner_id && !collaboratorIds.includes(p.id)).length === 0 && (
                          <p className="text-[11px] text-muted-foreground text-center py-2">Sem pessoas disponíveis</p>
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
                {collaborators.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic">Nenhum colaborador. Apenas o responsável.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {collaborators.map((u: any) => u && (
                      <Badge key={u.id} variant="outline" className="text-[10px] gap-1 pr-1">
                        {u.name}
                        <button
                          onClick={() => updateTask.mutate({ id: task.id, collaborator_ids: collaboratorIds.filter(cid => cid !== u.id) })}
                          className="hover:text-destructive"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'checklist' && (
            <ChecklistSection
              task={task}
              checklist={checklist}
              profiles={profiles}
              checklistDone={checklistDone}
              checklistTotal={checklistTotal}
              checklistPct={checklistPct}
              toggleCheck={toggleCheck}
              removeCheckItem={removeCheckItem}
              updateCheckItemText={updateCheckItemText}
              upsertCheckItem={upsertCheckItem}
              newCheckItem={newCheckItem}
              setNewCheckItem={setNewCheckItem}
              addCheckItem={addCheckItem}
            />
          )}

          {activeSection === 'squads' && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Times vinculados</h4>
              {(taskSquads as any[]).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Nenhum time vinculado.</p>
              )}
              <div className="space-y-1.5">
                {(taskSquads as any[]).map((ts: any) => (
                  <div key={ts.id} className="flex items-center justify-between p-2 rounded-md border group">
                    <div className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5 text-primary" />
                      <span className="text-sm font-medium">{ts.squads?.name || 'Time'}</span>
                    </div>
                    <button
                      onClick={() => removeSquad.mutate({ id: ts.id, task_id: task.id })}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <Separator />
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Adicionar time</h4>
              <div className="flex flex-wrap gap-1.5">
                {(allSquads as any[])
                  .filter((s: any) => !(taskSquads as any[]).some((ts: any) => ts.squad_id === s.id))
                  .map((s: any) => (
                    <Button
                      key={s.id}
                      size="sm"
                      variant="outline"
                      className="text-xs h-7 gap-1"
                      onClick={() => addSquad.mutate({ task_id: task.id, squad_id: s.id })}
                    >
                      <Plus className="h-3 w-3" />
                      {s.name}
                    </Button>
                  ))}
              </div>
            </div>
          )}

          {activeSection === 'comments' && (
            <div className="space-y-3">
              {comments.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">Nenhum comentário ainda.</p>}
              {comments.map(c => {
                const user = profiles.find(p => p.id === c.user_id);
                return (
                  <div key={c.id} className="flex gap-2">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-semibold text-primary shrink-0 mt-0.5">
                      {user?.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-medium">{user?.name || 'Usuário'}</span>
                        <span className="text-[10px] text-muted-foreground">{new Date(c.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">{c.text}</p>
                    </div>
                  </div>
                );
              })}
              <Separator />
              <div className="flex gap-2"><Textarea placeholder="Escreva um comentário..." value={newComment} onChange={e => setNewComment(e.target.value)} className="min-h-[60px] text-sm" /></div>
              <Button size="sm" onClick={addComment} disabled={!newComment.trim()} className="gap-1"><Send className="h-3 w-3" /> Enviar</Button>
            </div>
          )}

          {activeSection === 'decisions' && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground text-center py-6"><Gavel className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />Nenhuma decisão registrada.</p>
              <Button size="sm" variant="outline" className="w-full gap-1"><Plus className="h-3 w-3" /> Registrar Decisão</Button>
            </div>
          )}

          {activeSection === 'dependencies' && (
            <div className="space-y-3">
              {dependencies.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">Sem dependências.</p>
              ) : (
                dependencies.map((dep: any) => (
                  <div key={dep.id} className="flex items-center gap-2 p-2 rounded-md border">
                    <div className={`h-2 w-2 rounded-full ${statusColors[dep.status as TaskStatus]}`} />
                    <span className="text-sm flex-1">{dep.title}</span>
                    <Badge variant="outline" className="text-[10px]">{statusLabels[dep.status as TaskStatus]}</Badge>
                  </div>
                ))
              )}
              <Button size="sm" variant="outline" className="w-full gap-1"><Link2 className="h-3 w-3" /> Vincular Tarefa</Button>
            </div>
          )}

          {activeSection === 'history' && (
            <div className="space-y-1">
              {statusEvents.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">Sem eventos de status.</p>
              ) : (
                <div className="relative pl-4 border-l-2 border-border space-y-4">
                  {statusEvents.map(ev => {
                    const user = profiles.find(p => p.id === ev.user_id);
                    return (
                      <div key={ev.id} className="relative">
                        <div className="absolute -left-[calc(1rem+5px)] top-1 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background" />
                        <div className="text-sm">
                          <span className="font-medium">{user?.name || 'Sistema'}</span>{' '}moveu de{' '}
                          <Badge variant="outline" className="text-[10px] mx-0.5">{ev.from_status || '—'}</Badge> →{' '}
                          <Badge variant="secondary" className="text-[10px] mx-0.5">{ev.to_status}</Badge>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(ev.changed_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeSection === 'time' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Estimativa</p>
                  <p className="text-lg font-bold">{estimateH ? `${estimateH}h` : '—'}</p>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Registrado</p>
                  <p className="text-lg font-bold">{actualH}h</p>
                </div>
              </div>
              {estimateH && (
                <div className="space-y-1">
                  <Progress value={Math.min(((task.actual_minutes || 0) / task.estimate_minutes!) * 100, 100)} className="h-2" />
                  <p className="text-[10px] text-muted-foreground text-center">
                    {Math.round(((task.actual_minutes || 0) / task.estimate_minutes!) * 100)}% da estimativa
                  </p>
                </div>
              )}
              <Separator />
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Sessões de Foco</h4>
                {focusSessions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhuma sessão registrada.</p>
                ) : (
                  <div className="space-y-2">
                    {focusSessions.slice(0, 5).map(s => (
                      <div key={s.id} className="flex items-center justify-between text-sm p-2 rounded-md bg-muted/50">
                        <span>{new Date(s.start_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{s.minutes || 0}min</span>
                          {(s.interruptions_count || 0) > 0 && (
                            <Badge variant="outline" className="text-[10px]">{s.interruptions_count} int.</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                    <p className="text-[10px] text-muted-foreground text-center">Total: {totalFocusMin}min em {focusSessions.length} sessões</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
