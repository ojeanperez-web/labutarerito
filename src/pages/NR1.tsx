import { useState } from 'react';
import { Shield, Plus, AlertTriangle, CheckCircle, Clock, FileText, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { mockNR1Reports, mockNR1Actions, getUserById, getSquadById, mockSquads } from '@/data/mock-data';
import { toast } from '@/hooks/use-toast';
import { NewReportModal } from '@/components/nr1/NewReportModal';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, Cell } from 'recharts';
import type { NR1Status } from '@/types';

const statusFlow: { status: NR1Status; label: string; color: string }[] = [
  { status: 'NEW', label: 'Novo', color: 'bg-destructive/15 text-destructive' },
  { status: 'TRIAGED', label: 'Triagem', color: 'bg-accent/15 text-accent-foreground' },
  { status: 'IN_ACTION', label: 'Em Ação', color: 'bg-status-doing/15 text-status-doing' },
  { status: 'CLOSED', label: 'Fechado', color: 'bg-status-done/15 text-status-done' },
];

const severityColors: Record<string, string> = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-accent/15 text-accent-foreground',
  high: 'bg-priority-high/15 text-priority-high',
  critical: 'bg-destructive/15 text-destructive',
};

const categoryLabels: Record<string, string> = {
  psychosocial: 'Psicossocial',
  ergonomic: 'Ergonômico',
  safety: 'Segurança',
  other: 'Outro',
};

// Heatmap data per squad
const heatmapData = mockSquads.map(sq => ({
  squad: sq.name,
  psychosocial: mockNR1Reports.filter(r => r.squad_id === sq.id && r.category === 'psychosocial').length,
  ergonomic: mockNR1Reports.filter(r => r.squad_id === sq.id && r.category === 'ergonomic').length,
  safety: mockNR1Reports.filter(r => r.squad_id === sq.id && r.category === 'safety').length,
  total: mockNR1Reports.filter(r => r.squad_id === sq.id).length,
}));

// Trend data
const trendData = [
  { month: 'Set', relatos: 1 },
  { month: 'Out', relatos: 2 },
  { month: 'Nov', relatos: 1 },
  { month: 'Dez', relatos: 3 },
  { month: 'Jan', relatos: 2 },
  { month: 'Fev', relatos: 3 },
];

export default function NR1() {
  const [tab, setTab] = useState('reports');
  const [newReportOpen, setNewReportOpen] = useState(false);
  const [reports, setReports] = useState(mockNR1Reports);

  const openActions = mockNR1Actions.filter(a => a.status !== 'done').length;
  const slaCompliance = Math.round((mockNR1Actions.filter(a => a.status === 'done').length / Math.max(mockNR1Actions.length, 1)) * 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            NR-1
          </h1>
          <p className="text-sm text-muted-foreground">Prevenção e cuidado com as pessoas.</p>
        </div>
        <Button size="sm" className="gap-1" onClick={() => setNewReportOpen(true)}>
          <Plus className="h-3 w-3" /> Novo Relato
        </Button>
      </div>

      <NewReportModal
        open={newReportOpen}
        onOpenChange={setNewReportOpen}
        onSubmit={(data) => {
          const newReport = {
            id: `nr-${Date.now()}`,
            org_id: 'org-1',
            created_by_user_id: data.is_anonymous ? null : 'u4',
            is_anonymous: data.is_anonymous,
            squad_id: data.squad_id,
            category: data.category,
            severity: data.severity,
            frequency: data.frequency,
            description: data.description,
            status: 'NEW' as NR1Status,
            created_at: new Date().toISOString(),
          };
          setReports(prev => [newReport, ...prev]);
          toast({ title: 'Relato registrado ✅', description: data.is_anonymous ? 'Enviado anonimamente' : 'Obrigado por reportar' });
        }}
      />

      {/* Workflow Status */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {statusFlow.map(sf => {
          const count = reports.filter(r => r.status === sf.status).length;
          return (
            <Card key={sf.status} className="flex-shrink-0 min-w-[140px]">
              <CardContent className="p-3 text-center">
                <Badge className={`${sf.color} text-[10px] mb-1`}>{sf.label}</Badge>
                <p className="text-2xl font-display font-bold">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="reports">Relatos</TabsTrigger>
          <TabsTrigger value="actions">Planos de Ação</TabsTrigger>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
        </TabsList>

        <TabsContent value="reports" className="mt-4 space-y-3">
          {reports.map(report => {
            const squad = getSquadById(report.squad_id);
            return (
              <Card key={report.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={severityColors[report.severity]} variant="secondary">
                          {report.severity}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {categoryLabels[report.category]}
                        </Badge>
                        {report.is_anonymous && (
                          <Badge variant="secondary" className="text-[10px]">Anônimo</Badge>
                        )}
                      </div>
                      <p className="text-sm mt-1">{report.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                        <span>Squad: {squad?.name}</span>
                        <span>{new Date(report.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                    <Badge className={statusFlow.find(s => s.status === report.status)?.color}>
                      {statusFlow.find(s => s.status === report.status)?.label}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="actions" className="mt-4">
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Ação</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Responsável</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Prazo</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {mockNR1Actions.map(action => {
                  const owner = getUserById(action.owner_id);
                  return (
                    <tr key={action.id} className="border-b hover:bg-muted/30">
                      <td className="p-3 font-medium">{action.action_text}</td>
                      <td className="p-3 text-muted-foreground">{owner?.name}</td>
                      <td className="p-3 text-muted-foreground">{new Date(action.due_date).toLocaleDateString('pt-BR')}</td>
                      <td className="p-3">
                        <Badge variant="secondary" className="text-[10px]">
                          {action.status === 'pending' ? 'Pendente' : action.status === 'in_progress' ? 'Em progresso' : 'Concluído'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="dashboard" className="mt-4 space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <AlertTriangle className="h-6 w-6 mx-auto text-accent mb-1" />
                <p className="text-xs text-muted-foreground">Ações Abertas</p>
                <p className="text-2xl font-display font-bold mt-1">{openActions}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Clock className="h-6 w-6 mx-auto text-primary mb-1" />
                <p className="text-xs text-muted-foreground">SLA Compliance</p>
                <p className="text-2xl font-display font-bold mt-1">{slaCompliance}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <FileText className="h-6 w-6 mx-auto text-secondary mb-1" />
                <p className="text-xs text-muted-foreground">Total de Relatos</p>
                <p className="text-2xl font-display font-bold mt-1">{reports.length}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Heatmap by Squad */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-display">Relatos por Squad</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={heatmapData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="squad" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Bar dataKey="psychosocial" stackId="a" fill="hsl(var(--destructive))" name="Psicossocial" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="ergonomic" stackId="a" fill="hsl(var(--accent))" name="Ergonômico" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="safety" stackId="a" fill="hsl(var(--primary))" name="Segurança" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Trend Line */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-display flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-secondary" />
                  Tendência de relatos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Line type="monotone" dataKey="relatos" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
