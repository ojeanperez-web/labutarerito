import { useState, useMemo } from 'react';
import { BarChart3, Users, TrendingUp, Clock, AlertTriangle, Target, HelpCircle, Info, ArrowLeft, ExternalLink, ShieldAlert, CalendarClock, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useTasks, useSquads, useProjects, useProfiles, useHelpRequests, useAllTaskSquads, useAllTaskStatusEvents } from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import { useHierarchyScope } from '@/hooks/use-hierarchy-scope';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { TaskDetailDrawer } from '@/components/tasks/TaskDetailDrawer';

function MetricCard({ label, value, sub, icon: Icon, tooltip, variant }: {
  label: string; value: string | number; sub?: string; icon: any; tooltip?: string; variant?: 'danger' | 'warning' | 'info';
}) {
  const colorMap = {
    danger: 'bg-destructive/10 text-destructive',
    warning: 'bg-yellow-500/10 text-yellow-600',
    info: 'bg-primary/10 text-primary',
  };
  const iconClass = variant ? colorMap[variant] : 'bg-primary/10 text-primary';

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1">
              <p className="text-xs text-muted-foreground font-medium">{label}</p>
              {tooltip && (
                <Tooltip>
                  <TooltipTrigger><Info className="h-3 w-3 text-muted-foreground/50" /></TooltipTrigger>
                  <TooltipContent className="max-w-[200px] text-xs">{tooltip}</TooltipContent>
                </Tooltip>
              )}
            </div>
            <p className="text-2xl font-display font-bold mt-1">{value}</p>
            {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${iconClass}`}>
            <Icon className="h-4 w-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const throughputData = [
  { week: 'Sem 1', tarefas: 4 },
  { week: 'Sem 2', tarefas: 7 },
  { week: 'Sem 3', tarefas: 5 },
  { week: 'Sem 4', tarefas: 8 },
];

const cycleTimeData = [
  { week: 'Sem 1', dias: 3.2 },
  { week: 'Sem 2', dias: 2.8 },
  { week: 'Sem 3', dias: 4.1 },
  { week: 'Sem 4', dias: 2.5 },
];

type BottleneckType = 'blocked' | 'overdue' | 'at_risk';

interface BottleneckTask {
  task: any;
  type: BottleneckType;
  days: number;
  projectName: string;
  squadNames: string[];
  ownerName: string;
}

export default function Dashboards() {
  const { data: tasks = [] } = useTasks();
  const { data: squads = [] } = useSquads();
  const { data: projects = [] } = useProjects();
  const { data: profiles = [] } = useProfiles();
  const { data: helpRequests = [] } = useHelpRequests();
  const { data: taskSquads = [] } = useAllTaskSquads();
  const { data: statusEvents = [] } = useAllTaskStatusEvents();
  const { profile: currentProfile } = useAuth();
  const { visibleUserIds, visibleSquadIds, isLoading: scopeLoading } = useHierarchyScope();

  const [tab, setTab] = useState('squad');
  const [filterSquad, setFilterSquad] = useState('all');
  const [filterProject, setFilterProject] = useState('all');
  const [drillUser, setDrillUser] = useState<string | null>(null);
  const [individualUser, setIndividualUser] = useState<string>('me');
  const [selectedTask, setSelectedTask] = useState<any>(null);

  // Filter squads by hierarchy scope
  const scopedSquads = squads.filter((s: any) => visibleSquadIds.includes(s.id));

  // Filter profiles by visible user ids
  const scopedProfiles = profiles.filter((p: any) => visibleUserIds.includes(p.user_id));

  const filteredTasks = tasks.filter((t: any) => {
    const ownerProfile = profiles.find((p: any) => p.id === t.owner_id);
    if (ownerProfile && !visibleUserIds.includes(ownerProfile.user_id)) return false;
    if (filterSquad !== 'all' && t.squad_id !== filterSquad) return false;
    if (filterProject !== 'all' && t.project_id !== filterProject) return false;
    return true;
  });

  const completedTasks = filteredTasks.filter((t: any) => t.status === 'DONE');
  const blockedTasks = filteredTasks.filter((t: any) => t.status === 'BLOCKED');
  const openHelp = helpRequests.filter((h: any) => h.status !== 'RESOLVED');

  const squadMembers = scopedProfiles.filter((p: any) => {
    if (filterSquad !== 'all') return p.squad_id === filterSquad;
    return true;
  });

  const drillUserData = drillUser ? profiles.find((p: any) => p.id === drillUser) : null;
  const drillUserTasks = drillUser ? filteredTasks.filter((t: any) => t.owner_id === drillUser) : [];

  // ─── Bottleneck calculations ───
  const bottleneckData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const riskThreshold = new Date(today);
    riskThreshold.setDate(riskThreshold.getDate() + 7);

    const bottlenecks: BottleneckTask[] = [];

    filteredTasks.forEach((task: any) => {
      if (task.status === 'DONE') return;

      const project = projects.find((p: any) => p.id === task.project_id);
      const owner = profiles.find((p: any) => p.id === task.owner_id);
      const tSquads = taskSquads
        .filter((ts: any) => ts.task_id === task.id)
        .map((ts: any) => squads.find((s: any) => s.id === ts.squad_id)?.name || '—');
      // Also include task's direct squad
      if (task.squad_id) {
        const directSquad = squads.find((s: any) => s.id === task.squad_id)?.name;
        if (directSquad && !tSquads.includes(directSquad)) tSquads.unshift(directSquad);
      }

      if (task.status === 'BLOCKED') {
        // Find how long it's been blocked
        const blockedEvent = statusEvents.find(
          (e: any) => e.task_id === task.id && e.to_status === 'BLOCKED'
        );
        const blockedSince = blockedEvent ? new Date(blockedEvent.changed_at) : new Date(task.updated_at);
        const days = Math.max(0, Math.floor((today.getTime() - blockedSince.getTime()) / (1000 * 60 * 60 * 24)));
        bottlenecks.push({
          task, type: 'blocked', days,
          projectName: project?.name || '—',
          squadNames: tSquads.length ? tSquads : ['—'],
          ownerName: owner?.name || '—',
        });
      } else if (task.due_date) {
        const dueDate = new Date(task.due_date + 'T00:00:00');
        if (dueDate < today) {
          const days = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
          bottlenecks.push({
            task, type: 'overdue', days,
            projectName: project?.name || '—',
            squadNames: tSquads.length ? tSquads : ['—'],
            ownerName: owner?.name || '—',
          });
        } else if (dueDate <= riskThreshold && task.status !== 'BLOCKED') {
          const days = Math.floor((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          bottlenecks.push({
            task, type: 'at_risk', days,
            projectName: project?.name || '—',
            squadNames: tSquads.length ? tSquads : ['—'],
            ownerName: owner?.name || '—',
          });
        }
      }
    });

    // Sort: blocked first, then overdue, then at_risk; within type sort by days desc
    const typeOrder: Record<BottleneckType, number> = { blocked: 0, overdue: 1, at_risk: 2 };
    bottlenecks.sort((a, b) => typeOrder[a.type] - typeOrder[b.type] || b.days - a.days);

    // Stats
    const blocked = bottlenecks.filter(b => b.type === 'blocked');
    const overdue = bottlenecks.filter(b => b.type === 'overdue');
    const atRisk = bottlenecks.filter(b => b.type === 'at_risk');
    const avgBlockedDays = blocked.length
      ? Math.round(blocked.reduce((s, b) => s + b.days, 0) / blocked.length)
      : 0;

    // By squad chart data
    const squadMap = new Map<string, { name: string; blocked: number; overdue: number; at_risk: number }>();
    bottlenecks.forEach(b => {
      b.squadNames.forEach(sn => {
        if (!squadMap.has(sn)) squadMap.set(sn, { name: sn, blocked: 0, overdue: 0, at_risk: 0 });
        squadMap.get(sn)![b.type]++;
      });
    });
    const bySquad = Array.from(squadMap.values()).sort((a, b) =>
      (b.blocked + b.overdue + b.at_risk) - (a.blocked + a.overdue + a.at_risk)
    );

    // By project
    const projMap = new Map<string, { name: string; blocked: number; overdue: number; at_risk: number }>();
    bottlenecks.forEach(b => {
      if (!projMap.has(b.projectName)) projMap.set(b.projectName, { name: b.projectName, blocked: 0, overdue: 0, at_risk: 0 });
      projMap.get(b.projectName)![b.type]++;
    });
    const byProject = Array.from(projMap.values()).sort((a, b) =>
      (b.blocked + b.overdue + b.at_risk) - (a.blocked + a.overdue + a.at_risk)
    );

    return { bottlenecks, blocked, overdue, atRisk, avgBlockedDays, bySquad, byProject };
  }, [filteredTasks, projects, profiles, taskSquads, squads, statusEvents]);

  const typeLabel: Record<BottleneckType, { label: string; color: string; badge: string }> = {
    blocked: { label: 'Bloqueada', color: 'text-destructive', badge: 'bg-destructive/10 text-destructive border-destructive/20' },
    overdue: { label: 'Atrasada', color: 'text-yellow-600', badge: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20' },
    at_risk: { label: 'Em risco', color: 'text-orange-500', badge: 'bg-orange-500/10 text-orange-600 border-orange-500/20' },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Dashboards</h1>
        <p className="text-sm text-muted-foreground">Aqui a gente mede entrega — e protege gente.</p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Select value={filterSquad} onValueChange={(v) => { setFilterSquad(v); setDrillUser(null); }}>
          <SelectTrigger className="h-8 w-[150px] text-xs"><SelectValue placeholder="Squad" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos squads</SelectItem>
            {scopedSquads.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterProject} onValueChange={setFilterProject}>
          <SelectTrigger className="h-8 w-[150px] text-xs"><SelectValue placeholder="Projeto" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos projetos</SelectItem>
            {projects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Tabs value={tab} onValueChange={(v) => { setTab(v); setDrillUser(null); }}>
        <TabsList>
          <TabsTrigger value="squad">Produtividade por Squad</TabsTrigger>
          <TabsTrigger value="individual">Produtividade por Colaborador</TabsTrigger>
          <TabsTrigger value="bottlenecks" className="gap-1">
            <ShieldAlert className="h-3.5 w-3.5" /> Gargalos
            {bottleneckData.bottlenecks.length > 0 && (
              <span className="ml-1 h-4 min-w-4 rounded-full bg-destructive text-destructive-foreground text-[10px] flex items-center justify-center px-1">
                {bottleneckData.bottlenecks.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="squad" className="mt-4 space-y-4">
          {drillUser && drillUserData ? (
            <div className="space-y-4">
              <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => setDrillUser(null)}>
                <ArrowLeft className="h-3 w-3" /> Voltar para squad
              </Button>
              <h3 className="text-lg font-display font-semibold">Tarefas — {drillUserData.name}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard label="Concluídas" value={drillUserTasks.filter((t: any) => t.status === 'DONE').length} icon={Target} />
                <MetricCard label="Em andamento" value={drillUserTasks.filter((t: any) => t.status === 'DOING').length} icon={Clock} />
                <MetricCard label="Bloqueadas" value={drillUserTasks.filter((t: any) => t.status === 'BLOCKED').length} icon={AlertTriangle} />
                <MetricCard label="Total" value={drillUserTasks.length} icon={BarChart3} />
              </div>
              <div className="rounded-lg border overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium text-muted-foreground">Tarefa</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Prioridade</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Prazo</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Est. vs Real</th>
                    </tr>
                  </thead>
                  <tbody>
                    {drillUserTasks.map((task: any) => (
                      <tr key={task.id} className="border-b hover:bg-muted/30 cursor-pointer" onClick={() => setSelectedTask(task)}>
                        <td className="p-3 font-medium text-primary hover:underline">{task.title}</td>
                        <td className="p-3"><Badge variant="secondary" className="text-[10px]">{task.status}</Badge></td>
                        <td className="p-3 text-muted-foreground">{task.priority}</td>
                        <td className="p-3 text-muted-foreground">{task.due_date ? new Date(task.due_date).toLocaleDateString('pt-BR') : '—'}</td>
                        <td className="p-3 text-muted-foreground">
                          {task.estimate_minutes ? `${Math.round(task.estimate_minutes / 60)}h` : '—'} / {task.actual_minutes ? `${Math.round(task.actual_minutes / 60)}h` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard label="Tarefas Concluídas" value={completedTasks.length} icon={Target} tooltip="Total de tarefas com status DONE" />
                <MetricCard label="Throughput" value="—/sem" sub="tarefas por semana" icon={TrendingUp} tooltip="Média de tarefas concluídas por semana" />
                <MetricCard label="Cycle Time Médio" value="—" sub="created → done" icon={Clock} tooltip="Tempo médio desde criação até conclusão" />
                <MetricCard label="On-time Rate" value="—" sub="no prazo" icon={BarChart3} tooltip="% de tarefas concluídas antes do prazo" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard label="Blocked" value={blockedTasks.length} icon={AlertTriangle} />
                <MetricCard label="Focus Total" value="—" sub="esta semana" icon={Clock} />
                <MetricCard label="WIP Médio" value="—" icon={Users} />
                <MetricCard label="Help Requests" value={openHelp.length} icon={HelpCircle} />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm font-display">Throughput semanal</CardTitle></CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={throughputData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Bar dataKey="tarefas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm font-display">Cycle Time (dias)</CardTitle></CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={cycleTimeData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Line type="monotone" dataKey="dias" stroke="hsl(var(--secondary))" strokeWidth={2} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-display">
                    Membros {filterSquad !== 'all' ? `— ${squads.find((s: any) => s.id === filterSquad)?.name}` : '— Todos'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border overflow-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="text-left p-3 font-medium text-muted-foreground">Membro</th>
                          <th className="text-left p-3 font-medium text-muted-foreground">Concluídas</th>
                          <th className="text-left p-3 font-medium text-muted-foreground">Em andamento</th>
                          <th className="text-left p-3 font-medium text-muted-foreground">Bloqueadas</th>
                          <th className="text-left p-3 font-medium text-muted-foreground">Ajuda</th>
                        </tr>
                      </thead>
                      <tbody>
                        {squadMembers.map((user: any) => (
                          <tr key={user.id} className="border-b hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => setDrillUser(user.id)}>
                            <td className="p-3 font-medium text-primary hover:underline">{user.name}</td>
                            <td className="p-3">{filteredTasks.filter((t: any) => t.owner_id === user.id && t.status === 'DONE').length}</td>
                            <td className="p-3">{filteredTasks.filter((t: any) => t.owner_id === user.id && t.status === 'DOING').length}</td>
                            <td className="p-3">{filteredTasks.filter((t: any) => t.owner_id === user.id && t.status === 'BLOCKED').length}</td>
                            <td className="p-3">
                              <Badge variant="secondary" className="text-[10px]">
                                {openHelp.filter((h: any) => h.requested_by_user_id === user.id).length} aberto
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {openHelp.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-display flex items-center gap-2">
                      <HelpCircle className="h-4 w-4 text-accent" /> Pedidos de Ajuda ({openHelp.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {openHelp.map((hr: any) => {
                      const requester = profiles.find((p: any) => p.id === hr.requested_by_user_id);
                      return (
                        <div key={hr.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div>
                            <p className="text-sm font-medium">{requester?.name || 'Usuário'}</p>
                            <p className="text-xs text-muted-foreground">{hr.reason_text}</p>
                          </div>
                          <Badge variant={hr.status === 'OPEN' ? 'destructive' : 'secondary'} className="text-[10px]">
                            {hr.status === 'OPEN' ? 'Aberto' : 'Em progresso'}
                          </Badge>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="individual" className="mt-4 space-y-4">
          {(() => {
            const selectedProfileId = individualUser === 'me' ? currentProfile?.id : individualUser;
            const selectedProfile = profiles.find((p: any) => p.id === selectedProfileId);
            const userTasks = tasks.filter((t: any) => t.owner_id === selectedProfileId);
            const userDone = userTasks.filter((t: any) => t.status === 'DONE');
            const userDoing = userTasks.filter((t: any) => t.status === 'DOING');
            const userBlocked = userTasks.filter((t: any) => t.status === 'BLOCKED');

            return (
              <>
                <div className="flex items-center gap-3">
                  <Select value={individualUser} onValueChange={setIndividualUser}>
                    <SelectTrigger className="h-8 w-[220px] text-xs"><SelectValue placeholder="Selecionar colaborador" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="me">Eu ({currentProfile?.name})</SelectItem>
                      {scopedProfiles
                        .filter((p: any) => p.id !== currentProfile?.id)
                        .map((p: any) => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {selectedProfile && selectedProfile.id !== currentProfile?.id && (
                    <span className="text-xs text-muted-foreground">
                      {selectedProfile.email}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <MetricCard label="Concluídas" value={userDone.length} icon={Target} />
                  <MetricCard label="Em andamento" value={userDoing.length} icon={Clock} />
                  <MetricCard label="Bloqueadas" value={userBlocked.length} icon={AlertTriangle} />
                  <MetricCard label="Total" value={userTasks.length} icon={BarChart3} />
                </div>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-display">
                      Tarefas — {selectedProfile?.name || 'Colaborador'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {userTasks.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-4 text-center">Nenhuma tarefa encontrada para este colaborador.</p>
                    ) : (
                      <div className="rounded-lg border overflow-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b bg-muted/50">
                              <th className="text-left p-3 font-medium text-muted-foreground">Tarefa</th>
                              <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                              <th className="text-left p-3 font-medium text-muted-foreground">Prioridade</th>
                              <th className="text-left p-3 font-medium text-muted-foreground">Prazo</th>
                              <th className="text-left p-3 font-medium text-muted-foreground">Est. vs Real</th>
                            </tr>
                          </thead>
                          <tbody>
                            {userTasks.map((task: any) => (
                              <tr key={task.id} className="border-b hover:bg-muted/30 cursor-pointer" onClick={() => setSelectedTask(task)}>
                                <td className="p-3 font-medium text-primary hover:underline">{task.title}</td>
                                <td className="p-3"><Badge variant="secondary" className="text-[10px]">{task.status}</Badge></td>
                                <td className="p-3 text-muted-foreground">{task.priority}</td>
                                <td className="p-3 text-muted-foreground">{task.due_date ? new Date(task.due_date).toLocaleDateString('pt-BR') : '—'}</td>
                                <td className="p-3 text-muted-foreground">
                                  {task.estimate_minutes ? `${Math.round(task.estimate_minutes / 60)}h` : '—'} / {task.actual_minutes ? `${Math.round(task.actual_minutes / 60)}h` : '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            );
          })()}
        </TabsContent>

        {/* ─── Bottlenecks Tab ─── */}
        <TabsContent value="bottlenecks" className="mt-4 space-y-4">
          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard
              label="Bloqueadas"
              value={bottleneckData.blocked.length}
              icon={ShieldAlert}
              variant="danger"
              tooltip="Tarefas com status BLOCKED"
            />
            <MetricCard
              label="Atrasadas"
              value={bottleneckData.overdue.length}
              icon={CalendarClock}
              variant="warning"
              tooltip="Tarefas com prazo vencido e não concluídas"
            />
            <MetricCard
              label="Em risco"
              value={bottleneckData.atRisk.length}
              icon={AlertCircle}
              variant="info"
              tooltip="Tarefas com prazo nos próximos 7 dias"
            />
            <MetricCard
              label="Tempo médio bloqueado"
              value={bottleneckData.avgBlockedDays ? `${bottleneckData.avgBlockedDays}d` : '—'}
              icon={Clock}
              tooltip="Média de dias que as tarefas ficam bloqueadas"
            />
          </div>

          {/* Critical bottlenecks table */}
          {bottleneckData.bottlenecks.length > 0 ? (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-display">Gargalos Críticos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium text-muted-foreground">Tarefa</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Projeto</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Time(s)</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Responsável</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Dias</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Prioridade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bottleneckData.bottlenecks.map((b) => {
                        const tl = typeLabel[b.type];
                        return (
                          <tr key={b.task.id} className="border-b hover:bg-muted/30 cursor-pointer" onClick={() => setSelectedTask(b.task)}>
                            <td className="p-3 font-medium text-primary hover:underline max-w-[200px] truncate">{b.task.title}</td>
                            <td className="p-3 text-muted-foreground text-xs">{b.projectName}</td>
                            <td className="p-3">
                              <div className="flex flex-wrap gap-1">
                                {b.squadNames.map((sn, i) => (
                                  <Badge key={i} variant="outline" className="text-[10px]">{sn}</Badge>
                                ))}
                              </div>
                            </td>
                            <td className="p-3 text-muted-foreground text-xs">{b.ownerName}</td>
                            <td className="p-3">
                              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tl.badge}`}>
                                {tl.label}
                              </span>
                            </td>
                            <td className={`p-3 font-medium text-xs ${tl.color}`}>
                              {b.type === 'at_risk' ? `${b.days}d restantes` : `${b.days}d`}
                            </td>
                            <td className="p-3">
                              <Badge variant="secondary" className="text-[10px]">{b.task.priority}</Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <ShieldAlert className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">Nenhum gargalo identificado. Tudo fluindo bem! 🎉</p>
              </CardContent>
            </Card>
          )}

          {/* Charts row */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* By squad chart */}
            {bottleneckData.bySquad.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-display">Gargalos por Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={bottleneckData.bySquad} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={100} />
                      <RechartsTooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="blocked" name="Bloqueadas" stackId="a" fill="hsl(var(--destructive))" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="overdue" name="Atrasadas" stackId="a" fill="hsl(45 93% 47%)" />
                      <Bar dataKey="at_risk" name="Em risco" stackId="a" fill="hsl(25 95% 53%)" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* By project */}
            {bottleneckData.byProject.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-display">Gargalos por Projeto</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {bottleneckData.byProject.map((p) => (
                    <div key={p.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <p className="text-sm font-medium truncate max-w-[180px]">{p.name}</p>
                      <div className="flex gap-2">
                        {p.blocked > 0 && (
                          <span className="inline-flex items-center rounded-full bg-destructive/10 text-destructive border border-destructive/20 px-2 py-0.5 text-[10px] font-semibold">
                            {p.blocked} bloq.
                          </span>
                        )}
                        {p.overdue > 0 && (
                          <span className="inline-flex items-center rounded-full bg-yellow-500/10 text-yellow-700 border border-yellow-500/20 px-2 py-0.5 text-[10px] font-semibold">
                            {p.overdue} atras.
                          </span>
                        )}
                        {p.at_risk > 0 && (
                          <span className="inline-flex items-center rounded-full bg-orange-500/10 text-orange-600 border border-orange-500/20 px-2 py-0.5 text-[10px] font-semibold">
                            {p.at_risk} risco
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <TaskDetailDrawer
        task={selectedTask}
        open={!!selectedTask}
        onOpenChange={(open) => !open && setSelectedTask(null)}
      />
    </div>
  );
}