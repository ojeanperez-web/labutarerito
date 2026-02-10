import { useState } from 'react';
import { BarChart3, Users, TrendingUp, Clock, AlertTriangle, Target, HelpCircle, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { mockTasks, mockSquads, mockHelpRequests, getUsersBySquad, getUserById } from '@/data/mock-data';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line } from 'recharts';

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
  const [tab, setTab] = useState('squad');
  const completedTasks = mockTasks.filter(t => t.status === 'DONE');
  const blockedTasks = mockTasks.filter(t => t.status === 'BLOCKED');
  const openHelp = mockHelpRequests.filter(h => h.status !== 'RESOLVED');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Dashboards</h1>
        <p className="text-sm text-muted-foreground">
          Aqui a gente mede entrega — e protege gente.
        </p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="squad">Produtividade por Squad</TabsTrigger>
          <TabsTrigger value="individual">Produtividade por Colaborador</TabsTrigger>
        </TabsList>

        <TabsContent value="squad" className="mt-4 space-y-4">
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard label="Tarefas Concluídas" value={completedTasks.length} icon={Target} tooltip="Total de tarefas com status DONE no período" />
            <MetricCard label="Throughput" value="6/sem" sub="tarefas por semana" icon={TrendingUp} tooltip="Média de tarefas concluídas por semana" />
            <MetricCard label="Cycle Time Médio" value="3.2d" sub="created → done" icon={Clock} tooltip="Tempo médio desde criação até conclusão" />
            <MetricCard label="On-time Rate" value="75%" sub="no prazo" icon={BarChart3} tooltip="% de tarefas concluídas antes do prazo" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard label="Blocked Time" value="12%" icon={AlertTriangle} tooltip="% do tempo em que tarefas ficam bloqueadas" />
            <MetricCard label="Focus Total" value="42h" sub="esta semana" icon={Clock} tooltip="Soma de minutos de foco de todos os membros" />
            <MetricCard label="WIP Médio" value="2.1" icon={Users} tooltip="Média de tarefas em DOING por pessoa" />
            <MetricCard
              label="Índice de Fricção"
              value="0.34"
              icon={AlertTriangle}
              tooltip="Score ponderado: interrupções (30%), urgentes (20%), blocked time (20%), reopen rate (15%), help requests (15%). Quanto menor, melhor."
            />
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-display">Throughput semanal</CardTitle>
              </CardHeader>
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
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-display">Cycle Time (dias)</CardTitle>
              </CardHeader>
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

          {/* Squad Members Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-display">Membros — Squad Produto</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium text-muted-foreground">Membro</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Concluídas</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Cycle Time</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Foco (h)</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Blocked</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Ajuda</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getUsersBySquad('sq-1').filter(u => u.role === 'COLLABORATOR').map(user => (
                      <tr key={user.id} className="border-b hover:bg-muted/30 cursor-pointer">
                        <td className="p-3 font-medium">{user.name}</td>
                        <td className="p-3">2</td>
                        <td className="p-3">2.8d</td>
                        <td className="p-3">12.5</td>
                        <td className="p-3">8%</td>
                        <td className="p-3">
                          <Badge variant="secondary" className="text-[10px]">1 aberto</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Help Requests Widget */}
          {openHelp.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-display flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-accent" />
                  Pedidos de Ajuda ({openHelp.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {openHelp.map(hr => {
                  const requester = getUserById(hr.requested_by_user_id);
                  return (
                    <div key={hr.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="text-sm font-medium">{requester?.name}</p>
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
        </TabsContent>

        <TabsContent value="individual" className="mt-4 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard label="Tarefas Concluídas" value={2} icon={Target} />
            <MetricCard label="Cycle Time" value="2.8d" icon={Clock} />
            <MetricCard label="On-time Rate" value="100%" icon={BarChart3} />
            <MetricCard label="Focus" value="12.5h" sub="esta semana" icon={Clock} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard label="Interrupções" value={3} icon={AlertTriangle} />
            <MetricCard label="Blocked Time" value="8%" icon={AlertTriangle} />
            <MetricCard label="Tarefas Ativas" value={2} icon={Users} />
            <MetricCard label="Help Requests" value={1} sub="tempo médio: 4h" icon={HelpCircle} />
          </div>

          {/* Individual Task List */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-display">Tarefas — Diego Colaborador</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium text-muted-foreground">Tarefa</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Prazo</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Est. vs Real</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Tempo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockTasks.filter(t => t.owner_id === 'u4').map(task => (
                      <tr key={task.id} className="border-b hover:bg-muted/30 cursor-pointer">
                        <td className="p-3 font-medium">{task.title}</td>
                        <td className="p-3"><Badge variant="secondary" className="text-[10px]">{task.status}</Badge></td>
                        <td className="p-3 text-muted-foreground">
                          {task.due_date ? new Date(task.due_date).toLocaleDateString('pt-BR') : '—'}
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {task.estimate_minutes ? `${Math.round(task.estimate_minutes / 60)}h` : '—'} / {task.actual_minutes ? `${Math.round(task.actual_minutes / 60)}h` : '—'}
                        </td>
                        <td className="p-3 text-muted-foreground">{Math.round(task.actual_minutes / 60)}h</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
