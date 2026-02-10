import { useState } from 'react';
import {
  Target, CheckSquare, MessageSquare, Gavel, Link2, History, Clock,
  Send, Plus, Trash2, User, Calendar, AlertTriangle,
} from 'lucide-react';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import {
  mockChecklists, mockComments, mockStatusEvents, mockFocusSessions,
  getUserById, getProjectById, mockTasks,
} from '@/data/mock-data';
import type { Task, TaskStatus, TaskChecklistItem, TaskComment, TaskStatusEvent } from '@/types';

const statusLabels: Record<TaskStatus, string> = {
  BACKLOG: 'Backlog', TODO: 'A Fazer', DOING: 'Fazendo', BLOCKED: 'Bloqueado', DONE: 'Concluído',
};

const statusColors: Record<TaskStatus, string> = {
  BACKLOG: 'bg-[hsl(var(--status-backlog))]',
  TODO: 'bg-[hsl(var(--status-todo))]',
  DOING: 'bg-[hsl(var(--status-doing))]',
  BLOCKED: 'bg-[hsl(var(--status-blocked))]',
  DONE: 'bg-[hsl(var(--status-done))]',
};

const priorityLabels: Record<string, string> = {
  low: 'Baixa', medium: 'Média', high: 'Alta', critical: 'Crítica',
};

// ---- Section nav ----
const sections = [
  { id: 'purpose', icon: Target, label: 'Propósito' },
  { id: 'checklist', icon: CheckSquare, label: 'Checklist' },
  { id: 'comments', icon: MessageSquare, label: 'Comentários' },
  { id: 'decisions', icon: Gavel, label: 'Decisões' },
  { id: 'dependencies', icon: Link2, label: 'Dependências' },
  { id: 'history', icon: History, label: 'Histórico' },
  { id: 'time', icon: Clock, label: 'Tempo' },
] as const;

type SectionId = (typeof sections)[number]['id'];

interface Props {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskDetailDrawer({ task, open, onOpenChange }: Props) {
  const [activeSection, setActiveSection] = useState<SectionId>('purpose');
  const [newComment, setNewComment] = useState('');
  const [newCheckItem, setNewCheckItem] = useState('');
  const [checklist, setChecklist] = useState<TaskChecklistItem[]>([]);
  const [comments, setComments] = useState<TaskComment[]>([]);

  // Sync local state when task changes
  const taskId = task?.id;
  const [loadedTaskId, setLoadedTaskId] = useState<string | null>(null);
  if (taskId && taskId !== loadedTaskId) {
    setLoadedTaskId(taskId);
    setChecklist(mockChecklists.filter(c => c.task_id === taskId));
    setComments(mockComments.filter(c => c.task_id === taskId));
    setActiveSection('purpose');
  }

  if (!task) return null;

  const owner = getUserById(task.owner_id);
  const creator = getUserById(task.created_by);
  const project = getProjectById(task.project_id);
  const collaborators = task.collaborator_ids.map(getUserById).filter(Boolean);
  const statusEvents = mockStatusEvents.filter(e => e.task_id === task.id);
  const focusSessions = mockFocusSessions.filter(s => s.task_id === task.id);
  const dependencies = mockTasks.filter(t => t.id !== task.id && t.project_id === task.project_id && t.status !== 'DONE').slice(0, 3);

  const checklistDone = checklist.filter(c => c.is_done).length;
  const checklistTotal = checklist.length;
  const checklistPct = checklistTotal > 0 ? (checklistDone / checklistTotal) * 100 : 0;

  const totalFocusMin = focusSessions.reduce((s, f) => s + f.minutes, 0);
  const estimateH = task.estimate_minutes ? (task.estimate_minutes / 60).toFixed(1) : null;
  const actualH = (task.actual_minutes / 60).toFixed(1);

  const toggleCheck = (id: string) => {
    setChecklist(prev => prev.map(c => c.id === id ? { ...c, is_done: !c.is_done } : c));
  };

  const removeCheckItem = (id: string) => {
    setChecklist(prev => prev.filter(c => c.id !== id));
  };

  const updateCheckItemText = (id: string, text: string) => {
    setChecklist(prev => prev.map(c => c.id === id ? { ...c, text } : c));
  };

  const addCheckItem = () => {
    if (!newCheckItem.trim()) return;
    setChecklist(prev => [...prev, { id: `cl-new-${Date.now()}`, task_id: task.id, text: newCheckItem.trim(), is_done: false }]);
    setNewCheckItem('');
  };

  const addComment = () => {
    if (!newComment.trim()) return;
    setComments(prev => [...prev, { id: `cm-new-${Date.now()}`, task_id: task.id, user_id: 'u4', text: newComment.trim(), created_at: new Date().toISOString() }]);
    setNewComment('');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[520px] p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="p-5 pb-3 space-y-3 border-b">
          <div className="flex items-start gap-2">
            <div className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 ${statusColors[task.status]}`} />
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-base font-semibold leading-snug">{task.title}</SheetTitle>
              <p className="text-xs text-muted-foreground mt-0.5">{project?.name}</p>
            </div>
            <Badge variant="secondary" className="text-[10px] shrink-0">{statusLabels[task.status]}</Badge>
          </div>

          {/* Key info: who requested, owner, deadline, what to do */}
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 bg-muted/50 rounded-md px-2 py-1.5">
              <User className="h-3 w-3 text-muted-foreground shrink-0" />
              <div>
                <span className="text-muted-foreground">Solicitado por</span>
                <p className="font-medium text-foreground">{creator?.name || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-muted/50 rounded-md px-2 py-1.5">
              <User className="h-3 w-3 text-primary shrink-0" />
              <div>
                <span className="text-muted-foreground">Responsável</span>
                <p className="font-medium text-foreground">{owner?.name || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-muted/50 rounded-md px-2 py-1.5">
              <Calendar className="h-3 w-3 text-muted-foreground shrink-0" />
              <div>
                <span className="text-muted-foreground">Prazo</span>
                <p className="font-medium text-foreground">
                  {task.due_date ? new Date(task.due_date).toLocaleDateString('pt-BR') : 'Sem prazo'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-muted/50 rounded-md px-2 py-1.5">
              <span className={`text-xs font-semibold text-[hsl(var(--priority-${task.priority}))]`}>
                {task.priority === 'critical' ? '🔴' : task.priority === 'high' ? '●' : task.priority === 'medium' ? '◑' : '○'}
              </span>
              <div>
                <span className="text-muted-foreground">Prioridade</span>
                <p className="font-medium text-foreground">{priorityLabels[task.priority]}</p>
              </div>
            </div>
          </div>

          {/* Description / what to do */}
          <div className="bg-primary/5 border border-primary/10 rounded-lg p-3">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">O que fazer</p>
            <p className="text-sm leading-relaxed">{task.description || 'Sem descrição.'}</p>
          </div>
        </SheetHeader>

        {/* Section Nav */}
        <div className="flex gap-1 px-4 py-2 border-b overflow-x-auto">
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                activeSection === s.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              <s.icon className="h-3 w-3" />
              {s.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <ScrollArea className="flex-1 px-5 py-4">
          {/* PURPOSE */}
          {activeSection === 'purpose' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Por quê?</h4>
                <p className="text-sm leading-relaxed bg-primary/5 border border-primary/10 rounded-lg p-3">
                  {task.purpose || 'Sem propósito definido.'}
                </p>
              </div>
              <Separator />
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Descrição</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{task.description}</p>
              </div>
              {collaborators.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Colaboradores</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {collaborators.map(u => u && (
                        <Badge key={u.id} variant="outline" className="text-[10px]">{u.name}</Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* CHECKLIST */}
          {activeSection === 'checklist' && (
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
                {checklist.map(item => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 group"
                  >
                    <Checkbox checked={item.is_done} onCheckedChange={() => toggleCheck(item.id)} />
                    <input
                      type="text"
                      value={item.text}
                      onChange={e => updateCheckItemText(item.id, e.target.value)}
                      className={`text-sm flex-1 bg-transparent outline-none border-b border-transparent focus:border-primary/30 transition-colors ${item.is_done ? 'line-through text-muted-foreground' : ''}`}
                    />
                    <button
                      onClick={() => removeCheckItem(item.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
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
          )}

          {/* COMMENTS */}
          {activeSection === 'comments' && (
            <div className="space-y-3">
              {comments.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">Nenhum comentário ainda.</p>
              )}
              {comments.map(c => {
                const user = getUserById(c.user_id);
                return (
                  <div key={c.id} className="flex gap-2">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-semibold text-primary shrink-0 mt-0.5">
                      {user?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-medium">{user?.name}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(c.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">{c.text}</p>
                    </div>
                  </div>
                );
              })}
              <Separator />
              <div className="flex gap-2">
                <Textarea
                  placeholder="Escreva um comentário..."
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  className="min-h-[60px] text-sm"
                />
              </div>
              <Button size="sm" onClick={addComment} disabled={!newComment.trim()} className="gap-1">
                <Send className="h-3 w-3" /> Enviar
              </Button>
            </div>
          )}

          {/* DECISIONS */}
          {activeSection === 'decisions' && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground text-center py-6">
                <Gavel className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                Nenhuma decisão registrada.
              </p>
              <Button size="sm" variant="outline" className="w-full gap-1">
                <Plus className="h-3 w-3" /> Registrar Decisão
              </Button>
            </div>
          )}

          {/* DEPENDENCIES */}
          {activeSection === 'dependencies' && (
            <div className="space-y-3">
              {dependencies.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">Sem dependências.</p>
              ) : (
                dependencies.map(dep => (
                  <div key={dep.id} className="flex items-center gap-2 p-2 rounded-md border">
                    <div className={`h-2 w-2 rounded-full ${statusColors[dep.status]}`} />
                    <span className="text-sm flex-1">{dep.title}</span>
                    <Badge variant="outline" className="text-[10px]">{statusLabels[dep.status]}</Badge>
                  </div>
                ))
              )}
              <Button size="sm" variant="outline" className="w-full gap-1">
                <Link2 className="h-3 w-3" /> Vincular Tarefa
              </Button>
            </div>
          )}

          {/* HISTORY */}
          {activeSection === 'history' && (
            <div className="space-y-1">
              {statusEvents.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">Sem eventos de status.</p>
              ) : (
                <div className="relative pl-4 border-l-2 border-border space-y-4">
                  {statusEvents.map(ev => {
                    const user = getUserById(ev.user_id);
                    return (
                      <div key={ev.id} className="relative">
                        <div className="absolute -left-[calc(1rem+5px)] top-1 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background" />
                        <div className="text-sm">
                          <span className="font-medium">{user?.name}</span>{' '}
                          moveu de{' '}
                          <Badge variant="outline" className="text-[10px] mx-0.5">{ev.from_status || '—'}</Badge>
                          {' → '}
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

          {/* TIME TRACKING */}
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
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Progresso de tempo</span>
                    <span>{Math.min(100, Math.round((task.actual_minutes / (task.estimate_minutes || 1)) * 100))}%</span>
                  </div>
                  <Progress
                    value={Math.min(100, (task.actual_minutes / (task.estimate_minutes || 1)) * 100)}
                    className="h-1.5"
                  />
                </div>
              )}
              <Separator />
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Sessões de Foco</h4>
                {focusSessions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhuma sessão registrada.</p>
                ) : (
                  <div className="space-y-2">
                    {focusSessions.map(s => (
                      <div key={s.id} className="flex items-center justify-between p-2 rounded-md bg-muted/40 text-sm">
                        <span>{new Date(s.start_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
                        <span className="font-medium">{s.minutes}min</span>
                        {s.interruptions_count > 0 && (
                          <span className="flex items-center gap-0.5 text-[10px] text-destructive">
                            <AlertTriangle className="h-3 w-3" />{s.interruptions_count}
                          </span>
                        )}
                      </div>
                    ))}
                    <div className="text-right text-xs text-muted-foreground font-medium">
                      Total foco: {totalFocusMin}min
                    </div>
                  </div>
                )}
              </div>
              {task.reopened_count > 0 && (
                <>
                  <Separator />
                  <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                    Reaberta {task.reopened_count}x
                  </div>
                </>
              )}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
