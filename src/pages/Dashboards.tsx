import { useState } from 'react';
import { BarChart3, Users, TrendingUp, Clock, AlertTriangle, Target, HelpCircle, Info, ArrowLeft, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useTasks, useSquads, useProjects, useProfiles, useHelpRequests } from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import { useHierarchyScope } from '@/hooks/use-hierarchy-scope';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TaskDetailDrawer } from '@/components/tasks/TaskDetailDrawer';

function MetricCard({ label, value, sub, icon: Icon, tooltip }: {
  label: string; value: string | number; sub?: string; icon: any; tooltip?: string;
}) {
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
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="h-4 w-4 text-primary" />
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

export default function Dashboards() {
  const { data: tasks = [] } = useTasks();
  const { data: squads = [] } = useSquads();
  const { data: projects = [] } = useProjects();
  const { data: profiles = [] } = useProfiles();
  const { data: helpRequests = [] } = useHelpRequests();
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
    // Only show tasks from visible users
    const ownerProfile = profiles.find((p: any) => p.id === t.owner_id);
    if (ownerProfile && !visibleUserIds.includes(ownerProfile.user_id)) return false;
    if (filterSquad !== 'all' && t.squad_id !== filterSquad) return false;
    if (filterProject !== 'all' && t.project_id !== filterProject) return false;
    return true;
  });

  const completedTasks = filteredTasks.filter((t: any) => t.status === 'DONE');
  const blockedTasks = filteredTasks.filter((t: any) => t.status === 'BLOCKED');
  const openHelp = helpRequests.filter((h: any) => h.status !== 'RESOLVED');

  // All collaborator profiles filtered by scope
  const squadMembers = scopedProfiles.filter((p: any) => {
    if (filterSquad !== 'all') return p.squad_id === filterSquad;
    return true;
  });

  const drillUserData = drillUser ? profiles.find((p: any) => p.id === drillUser) : null;
  const drillUserTasks = drillUser ? filteredTasks.filter((t: any) => t.owner_id === drillUser) : [];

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
      </Tabs>

      <TaskDetailDrawer
        task={selectedTask}
        open={!!selectedTask}
        onOpenChange={(open) => !open && setSelectedTask(null)}
      />
    </div>
  );
}
