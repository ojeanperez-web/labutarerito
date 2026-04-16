import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Plus, Building2, MapPin, Calendar, Users, Search, Filter, Loader2,
  LayoutGrid, GanttChart as GanttIcon, TrendingUp, FileCheck, Landmark, ScrollText,
  HardHat, PauseCircle, CheckCircle2, ClipboardList, BarChart3, TreePine, Layers, RefreshCw
} from 'lucide-react';
import { useProjects, useCreateProject, useUpdateProject, useAllProjectPhases, useTasks, useProfiles, useSquadMembers, useTaskDependencies, useSquads } from '@/hooks/use-supabase-data';
import { useAllProjectMembers, useAllProjectSquads } from '@/hooks/use-project-team';
import ProjectBudgetManager from '@/components/obras/ProjectBudgetManager';
import DeadlineCompatibility from '@/components/obras/DeadlineCompatibility';
import GanttChart from '@/components/obras/GanttChart';
import ProjectPhasesManager from '@/components/obras/ProjectPhasesManager';
import WBSImportModal from '@/components/obras/WBSImportModal';
import ProjectTemplateModal from '@/components/obras/ProjectTemplateModal';
import ImportTemplateToProjectModal from '@/components/obras/ImportTemplateToProjectModal';
import PrevisionSyncModal from '@/components/obras/PrevisionSyncModal';
import ProjectTeamManager from '@/components/obras/ProjectTeamManager';
import TeamScopeSelector from '@/components/obras/TeamScopeSelector';
import { useAddProjectMember, useAddProjectSquad } from '@/hooks/use-project-team';
import { useToast } from '@/hooks/use-toast';
import type { ProjectStatus } from '@/types';

const statusConfig: Record<ProjectStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ElementType; iconColor: string; gradient: string; borderColor: string; ringColor: string }> = {
  MARKET_RESEARCH: { label: 'Pesquisa de Mercado', variant: 'outline', icon: TrendingUp, iconColor: 'text-indigo-500', gradient: 'from-indigo-500/10 to-indigo-500/5', borderColor: 'border-t-indigo-500', ringColor: 'ring-indigo-500' },
  FEASIBILITY_STUDY: { label: 'Estudo de Viabilidade', variant: 'outline', icon: BarChart3, iconColor: 'text-violet-500', gradient: 'from-violet-500/10 to-violet-500/5', borderColor: 'border-t-violet-500', ringColor: 'ring-violet-500' },
  MUNICIPAL_APPROVAL: { label: 'Aprovação Municipal', variant: 'outline', icon: Landmark, iconColor: 'text-amber-500', gradient: 'from-amber-500/10 to-amber-500/5', borderColor: 'border-t-amber-500', ringColor: 'ring-amber-500' },
  STATE_APPROVAL: { label: 'Aprovação Estadual', variant: 'outline', icon: ScrollText, iconColor: 'text-orange-500', gradient: 'from-orange-500/10 to-orange-500/5', borderColor: 'border-t-orange-500', ringColor: 'ring-orange-500' },
  INCORPORATION: { label: 'Incorporação', variant: 'secondary', icon: FileCheck, iconColor: 'text-cyan-500', gradient: 'from-cyan-500/10 to-cyan-500/5', borderColor: 'border-t-cyan-500', ringColor: 'ring-cyan-500' },
  PLANNING: { label: 'Planejamento', variant: 'outline', icon: ClipboardList, iconColor: 'text-blue-500', gradient: 'from-blue-500/10 to-blue-500/5', borderColor: 'border-t-blue-500', ringColor: 'ring-blue-500' },
  IN_PROGRESS: { label: 'Em Obra', variant: 'default', icon: HardHat, iconColor: 'text-emerald-500', gradient: 'from-emerald-500/10 to-emerald-500/5', borderColor: 'border-t-emerald-500', ringColor: 'ring-emerald-500' },
  ON_HOLD: { label: 'Paralisada', variant: 'destructive', icon: PauseCircle, iconColor: 'text-red-500', gradient: 'from-red-500/10 to-red-500/5', borderColor: 'border-t-red-500', ringColor: 'ring-red-500' },
  COMPLETED: { label: 'Concluída', variant: 'secondary', icon: CheckCircle2, iconColor: 'text-green-500', gradient: 'from-green-500/10 to-green-500/5', borderColor: 'border-t-green-500', ringColor: 'ring-green-500' },
};

const pipelineOrder: ProjectStatus[] = [
  'MARKET_RESEARCH', 'FEASIBILITY_STUDY', 'MUNICIPAL_APPROVAL', 'STATE_APPROVAL',
  'INCORPORATION', 'PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED',
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
}

function initials(name: string) {
  return (name || '?').split(' ').map((n) => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

function ProjectTeamPreview({
  members, squads, profiles, squadsList,
}: {
  members: any[]; squads: any[]; profiles: any[]; squadsList: any[];
}) {
  const memberProfiles = members
    .map((m) => profiles.find((p) => p.id === m.profile_id))
    .filter(Boolean);
  const visible = memberProfiles.slice(0, 3);
  const overflow = memberProfiles.length - visible.length;

  const squadNames = squads
    .map((ps) => squadsList.find((s) => s.id === ps.squad_id)?.name)
    .filter(Boolean) as string[];

  if (memberProfiles.length === 0 && squadNames.length === 0) {
    return <p className="text-[10px] text-muted-foreground/60 italic">Sem equipe vinculada</p>;
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {memberProfiles.length > 0 && (
        <div className="flex items-center -space-x-1.5" title={memberProfiles.map((p: any) => p.name).join(', ')}>
          {visible.map((p: any) => (
            <div
              key={p.id}
              title={p.name}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-[9px] font-semibold text-primary ring-2 ring-background"
            >
              {initials(p.name)}
            </div>
          ))}
          {overflow > 0 && (
            <div className="flex h-6 min-w-6 px-1 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-muted-foreground ring-2 ring-background">
              +{overflow}
            </div>
          )}
        </div>
      )}
      {squadNames.slice(0, 3).map((n) => (
        <Badge key={n} variant="secondary" className="text-[9px] gap-1 h-5 px-1.5">
          <Users className="h-2.5 w-2.5" />
          {n}
        </Badge>
      ))}
      {squadNames.length > 3 && (
        <Badge variant="outline" className="text-[9px] h-5 px-1.5">+{squadNames.length - 3}</Badge>
      )}
    </div>
  );
}

export default function Obras() {
  const { data: projects, isLoading } = useProjects();
  const { data: allPhases } = useAllProjectPhases();
  const { data: allTasks } = useTasks();
  const { data: allDependencies } = useTaskDependencies();
  const { data: allProfiles } = useProfiles();
  const { data: allSquadMembers } = useSquadMembers();
  const { data: allSquads } = useSquads();
  const { data: allProjectMembers } = useAllProjectMembers();
  const { data: allProjectSquads } = useAllProjectSquads();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const addMember = useAddProjectMember();
  const addSquad = useAddProjectSquad();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogStep, setDialogStep] = useState<'choose' | 'manual' | 'template'>('choose');
  const [viewMode, setViewMode] = useState<'cards' | 'gantt'>('cards');
  const [wbsModalOpen, setWbsModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [importTemplateModalOpen, setImportTemplateModalOpen] = useState(false);
  const [previsionModalOpen, setPrevisionModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', client_name: '', start_date: '', end_date: '', budget: '', description: '', status: 'PLANNING' });
  const [teamProfileIds, setTeamProfileIds] = useState<string[]>([]);
  const [teamSquadIds, setTeamSquadIds] = useState<string[]>([]);

  const allProjects = (projects as any[] || []).map(p => ({
    ...p,
    status: (p.status || 'PLANNING') as ProjectStatus,
    address: p.address || '',
    budget: Number(p.budget || 0),
    progress_percent: p.progress_percent || 0,
    client_name: p.client_name || '',
    start_date: p.start_date || '',
    end_date: p.end_date || '',
  }));

  const filtered = allProjects.filter(p => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const statusCounts = pipelineOrder.reduce((acc, s) => {
    acc[s] = allProjects.filter(p => p.status === s).length;
    return acc;
  }, {} as Record<ProjectStatus, number>);

  const totalBudget = allProjects.reduce((s, p) => s + p.budget, 0);
  const avgProgress = allProjects.length ? Math.round(allProjects.reduce((s, p) => s + p.progress_percent, 0) / allProjects.length) : 0;

  const pieColors: Record<ProjectStatus, string> = {
    MARKET_RESEARCH: '#6366f1', FEASIBILITY_STUDY: '#8b5cf6', MUNICIPAL_APPROVAL: '#f59e0b',
    STATE_APPROVAL: '#f97316', INCORPORATION: '#06b6d4', PLANNING: '#3b82f6',
    IN_PROGRESS: '#10b981', ON_HOLD: '#ef4444', COMPLETED: '#22c55e',
  };

  const pieData = useMemo(() =>
    pipelineOrder.filter(s => statusCounts[s] > 0).map(s => ({
      name: statusConfig[s].label, value: statusCounts[s], color: pieColors[s],
    })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [statusCounts]
  );

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    try {
      const project = await createProject.mutateAsync({
        name: form.name,
        description: form.description,
        address: form.address,
        client_name: form.client_name,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        budget: Number(form.budget) || 0,
        status: form.status as ProjectStatus,
      });

      // Vincula equipe selecionada
      const projectId = (project as any)?.id;
      if (projectId) {
        await Promise.all([
          ...teamProfileIds.map((pid) =>
            addMember.mutateAsync({ project_id: projectId, profile_id: pid, role: 'COORDINATOR' }).catch(() => null)
          ),
          ...teamSquadIds.map((sid) =>
            addSquad.mutateAsync({ project_id: projectId, squad_id: sid }).catch(() => null)
          ),
        ]);
      }

      toast({ title: 'Obra criada com sucesso!' });
      setForm({ name: '', address: '', client_name: '', start_date: '', end_date: '', budget: '', description: '', status: 'PLANNING' });
      setTeamProfileIds([]);
      setTeamSquadIds([]);
      setDialogOpen(false);
    } catch (e: any) {
      toast({ title: 'Erro ao criar obra', description: e.message, variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Obras & Projetos</h1>
          <p className="text-sm text-muted-foreground">Pipeline completo dos empreendimentos</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={() => setPrevisionModalOpen(true)}>
            <RefreshCw className="h-4 w-4" /> Prevision
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => setTemplateModalOpen(true)}>
            <Layers className="h-4 w-4" /> Templates
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => setWbsModalOpen(true)}>
            <TreePine className="h-4 w-4" /> Importar EAP
          </Button>
          <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setDialogStep('choose'); }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> Nova Obra</Button>
            </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Nova Obra / Projeto</DialogTitle></DialogHeader>

            {dialogStep === 'choose' && (
              <div className="grid grid-cols-2 gap-4 py-4">
                <Card
                  className="cursor-pointer hover:shadow-md hover:border-primary/50 transition-all"
                  onClick={() => setDialogStep('template')}
                >
                  <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                    <Layers className="h-10 w-10 text-primary" />
                    <div>
                      <p className="font-semibold text-sm">Usar Template</p>
                      <p className="text-[11px] text-muted-foreground mt-1">Criar a partir de um modelo com EAP e times pré-definidos</p>
                    </div>
                  </CardContent>
                </Card>
                <Card
                  className="cursor-pointer hover:shadow-md hover:border-primary/50 transition-all"
                  onClick={() => setDialogStep('manual')}
                >
                  <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                    <ClipboardList className="h-10 w-10 text-muted-foreground" />
                    <div>
                      <p className="font-semibold text-sm">Definir Manualmente</p>
                      <p className="text-[11px] text-muted-foreground mt-1">Criar obra vazia e configurar etapas e tarefas depois</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {dialogStep === 'template' && (
              <div className="space-y-2 py-2">
                <Button variant="ghost" size="sm" className="text-xs mb-2" onClick={() => setDialogStep('choose')}>← Voltar</Button>
                <p className="text-sm text-muted-foreground mb-3">Selecione um template para criar o projeto:</p>
                <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3" onClick={() => { setDialogOpen(false); setDialogStep('choose'); setTemplateModalOpen(true); }}>
                  <Layers className="h-5 w-5 text-primary shrink-0" />
                  <div className="text-left">
                    <p className="font-medium text-sm">Abrir Templates de Projeto</p>
                    <p className="text-[11px] text-muted-foreground">Escolha um template existente ou crie um novo</p>
                  </div>
                </Button>
              </div>
            )}

            {dialogStep === 'manual' && (
              <div className="space-y-4 pt-2">
                <Button variant="ghost" size="sm" className="text-xs mb-2" onClick={() => setDialogStep('choose')}>← Voltar</Button>
                <div><Label>Nome da obra</Label><Input placeholder="Ex: Residencial Aurora" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
                <div><Label>Endereço</Label><Input placeholder="Av. Brasil, 1200" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} /></div>
                <div><Label>Cliente</Label><Input placeholder="Nome do cliente" value={form.client_name} onChange={e => setForm(f => ({ ...f, client_name: e.target.value }))} /></div>
                <div>
                  <Label>Fase atual</Label>
                  <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {pipelineOrder.map(k => (
                        <SelectItem key={k} value={k}>{statusConfig[k].label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Início previsto</Label><Input type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} /></div>
                  <div><Label>Término previsto</Label><Input type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} /></div>
                </div>
                <div><Label>Orçamento (R$)</Label><Input type="number" placeholder="0" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} /></div>
                <div><Label>Descrição</Label><Textarea placeholder="Detalhes do projeto..." rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>

                <div className="rounded-md border p-3 bg-muted/30 space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Equipe inicial</p>
                  <TeamScopeSelector
                    selectedProfileIds={teamProfileIds}
                    selectedSquadIds={teamSquadIds}
                    onChangeProfiles={setTeamProfileIds}
                    onChangeSquads={setTeamSquadIds}
                  />
                </div>

                <Button className="w-full" onClick={handleCreate} disabled={createProject.isPending}>
                  {createProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Criar Obra
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
        </div>
        <WBSImportModal open={wbsModalOpen} onOpenChange={setWbsModalOpen} />
        <ProjectTemplateModal open={templateModalOpen} onOpenChange={setTemplateModalOpen} />
        <PrevisionSyncModal
          open={previsionModalOpen}
          onOpenChange={setPrevisionModalOpen}
          projects={allProjects.map(p => ({ id: p.id, name: p.name }))}
        />
      </div>

      {/* Pipeline Dashboard */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
        {pipelineOrder.map(status => {
          const cfg = statusConfig[status];
          const Icon = cfg.icon;
          const count = statusCounts[status];
          const isActive = statusFilter === status;
          return (
            <Card
              key={status}
              className={`cursor-pointer transition-all hover:shadow-md bg-gradient-to-br ${cfg.gradient} border-t-2 ${cfg.borderColor} ${isActive ? `ring-2 ${cfg.ringColor} shadow-md` : ''}`}
              onClick={() => setStatusFilter(isActive ? 'all' : status)}
            >
              <CardContent className="flex flex-col items-center gap-1.5 p-3 text-center">
                <Icon className={`h-5 w-5 ${count > 0 ? cfg.iconColor : 'text-muted-foreground/50'}`} />
                <span className="text-2xl font-bold">{count}</span>
                <span className="text-[10px] leading-tight text-muted-foreground">{cfg.label}</span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pipeline Distribution Chart + Financial Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">Distribuição por Fase</p>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={2} strokeWidth={0}>
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number, name: string) => [`${value} obra${value > 1 ? 's' : ''}`, name]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
            )}
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 justify-center">
              {pieData.map(d => (
                <div key={d.name} className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                  {d.name}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card><CardContent className="p-4 flex flex-col justify-center"><p className="text-xs text-muted-foreground">Orçamento total</p><p className="text-xl font-bold truncate" title={formatCurrency(totalBudget)}>{formatCurrency(totalBudget)}</p></CardContent></Card>
        <Card><CardContent className="p-4 flex flex-col justify-center"><p className="text-xs text-muted-foreground">Progresso médio</p><p className="text-xl font-bold">{avgProgress}%</p></CardContent></Card>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar obra..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-52">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            {pipelineOrder.map(k => (
              <SelectItem key={k} value={k}>{statusConfig[k].label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-1 rounded-md border p-1 shrink-0">
          <Button variant={viewMode === 'cards' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('cards')}><LayoutGrid className="h-4 w-4" /></Button>
          <Button variant={viewMode === 'gantt' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('gantt')}><GanttIcon className="h-4 w-4" /></Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground">Nenhuma obra encontrada. Crie a primeira!</CardContent></Card>
      ) : viewMode === 'gantt' ? (
        <GanttChart
          projects={filtered}
          phases={(allPhases as any[]) || []}
          tasks={(allTasks || []).map(t => ({ id: t.id, phase_id: t.phase_id, start_at: t.start_at, due_date: t.due_date }))}
          dependencies={(allDependencies || []).map(d => ({ task_id: d.task_id, depends_on_task_id: d.depends_on_task_id }))}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(p => {
            const sc = statusConfig[p.status];
            const StatusIcon = sc.icon;

            const handleStatusChange = async (newStatus: string) => {
              try {
                await updateProject.mutateAsync({ id: p.id, status: newStatus });
                toast({ title: `Status atualizado para ${statusConfig[newStatus as ProjectStatus]?.label}` });
              } catch (e: any) {
                toast({ title: 'Erro', description: e.message, variant: 'destructive' });
              }
            };

            return (
              <Card key={p.id} className="transition-shadow hover:shadow-md">
                <CardContent className="flex flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="font-display text-sm font-semibold leading-tight cursor-pointer hover:text-primary"
                      onClick={() => setSelectedProject(p)}
                    >
                      {p.name}
                    </h3>
                    <Select value={p.status} onValueChange={handleStatusChange}>
                      <SelectTrigger className="h-6 w-auto gap-1 border-0 p-0 shadow-none">
                        <Badge variant={sc.variant} className="shrink-0 text-[10px] cursor-pointer gap-1">
                          <StatusIcon className="h-3 w-3" />
                          {sc.label}
                        </Badge>
                      </SelectTrigger>
                      <SelectContent className="bg-popover z-50">
                        {pipelineOrder.map(k => (
                          <SelectItem key={k} value={k}>{statusConfig[k].label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {p.address && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{p.address}</div>}
                  {p.client_name && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Users className="h-3 w-3" />{p.client_name}</div>}
                  {(p.start_date || p.end_date) && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />{p.start_date || '?'} → {p.end_date || '?'}
                      <DeadlineCompatibility projectEndDate={p.end_date} tasks={(allTasks || []).filter((t: any) => t.project_id === p.id)} />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span>Progresso</span>
                      <span className="font-medium">{p.progress_percent}%</span>
                    </div>
                    <Progress value={p.progress_percent} className="h-2" />
                  </div>

                  {p.budget > 0 && <div className="text-xs text-muted-foreground">Orçamento: <span className="font-medium text-foreground">{formatCurrency(p.budget)}</span></div>}

                  <div className="pt-1 border-t border-border/50">
                    <ProjectTeamPreview
                      members={(allProjectMembers || []).filter((m: any) => m.project_id === p.id)}
                      squads={(allProjectSquads || []).filter((ps: any) => ps.project_id === p.id)}
                      profiles={(allProfiles as any[]) || []}
                      squadsList={(allSquads as any[]) || []}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Detail dialog */}
      <Dialog open={!!selectedProject} onOpenChange={open => !open && setSelectedProject(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          {selectedProject && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  {selectedProject.name}
                </DialogTitle>
              </DialogHeader>
              <Tabs defaultValue="info" className="mt-2">
                <TabsList>
                  <TabsTrigger value="info">Informações</TabsTrigger>
                  <TabsTrigger value="phases">Etapas</TabsTrigger>
                  <TabsTrigger value="budget">Orçamento</TabsTrigger>
                  <TabsTrigger value="tasks">Tarefas</TabsTrigger>
                  <TabsTrigger value="team">Equipe</TabsTrigger>
                </TabsList>
                <TabsContent value="info" className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="text-muted-foreground">Cliente:</span> <span className="font-medium">{selectedProject.client_name || '—'}</span></div>
                    <div><span className="text-muted-foreground">Endereço:</span> <span className="font-medium">{selectedProject.address || '—'}</span></div>
                    <div><span className="text-muted-foreground">Orçamento:</span> <span className="font-medium">{selectedProject.budget > 0 ? formatCurrency(selectedProject.budget) : '—'}</span></div>
                    <div><span className="text-muted-foreground">Início:</span> <span className="font-medium">{selectedProject.start_date || '—'}</span></div>
                    <div><span className="text-muted-foreground">Término:</span> <span className="font-medium">{selectedProject.end_date || '—'}</span></div>
                    <div><span className="text-muted-foreground">Fase:</span> <span className="font-medium">{statusConfig[selectedProject.status as ProjectStatus]?.label || selectedProject.status}</span></div>
                  </div>
                  <DeadlineCompatibility
                    projectEndDate={selectedProject.end_date}
                    tasks={(allTasks || []).filter((t: any) => t.project_id === selectedProject.id)}
                    expanded
                  />
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm"><span>Progresso geral</span><span className="font-medium">{selectedProject.progress_percent}%</span></div>
                    <Progress value={selectedProject.progress_percent} className="h-3" />
                  </div>
                </TabsContent>
                <TabsContent value="phases" className="pt-4">
                  <div className="flex justify-end mb-3">
                    <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setImportTemplateModalOpen(true)}>
                      <Layers className="h-3.5 w-3.5" /> Importar Template
                    </Button>
                  </div>
                  <ProjectPhasesManager projectId={selectedProject.id} />
                  <ImportTemplateToProjectModal
                    open={importTemplateModalOpen}
                    onOpenChange={setImportTemplateModalOpen}
                    projectId={selectedProject.id}
                    projectName={selectedProject.name}
                    projectEndDate={selectedProject.end_date}
                  />
                </TabsContent>
                <TabsContent value="budget" className="pt-4">
                  <ProjectBudgetManager projectId={selectedProject.id} />
                </TabsContent>
                <TabsContent value="tasks" className="pt-4">
                  {(() => {
                    const projectTasks = (allTasks || []).filter((t: any) => t.project_id === selectedProject.id);
                    if (projectTasks.length === 0) return <p className="text-sm text-muted-foreground text-center py-4">Nenhuma tarefa vinculada a esta obra.</p>;
                    const getProfile = (id: string) => (allProfiles || []).find((p: any) => p.id === id);
                    const maxDueDate = projectTasks.filter((t: any) => t.due_date && t.status !== 'DONE').reduce((max: string | null, t: any) => (!max || t.due_date > max) ? t.due_date : max, null);

                    const priorityColors: Record<string, string> = { critical: 'text-red-500', high: 'text-orange-500', medium: 'text-yellow-500', low: 'text-muted-foreground' };
                    const statusLabels: Record<string, string> = { BACKLOG: 'Backlog', TODO: 'A fazer', DOING: 'Fazendo', BLOCKED: 'Bloqueada', DONE: 'Concluída' };
                    return (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-muted-foreground">{projectTasks.length} tarefa{projectTasks.length > 1 ? 's' : ''}</p>
                          {maxDueDate && selectedProject.end_date && (
                            <p className="text-xs text-muted-foreground">
                              Última entrega: <span className="font-medium text-foreground">{new Date(maxDueDate).toLocaleDateString('pt-BR')}</span>
                            </p>
                          )}
                        </div>
                        {projectTasks.map((t: any) => {
                          const owner = getProfile(t.owner_id);
                          return (
                            <div key={t.id} className="flex items-center gap-3 rounded-md border p-3">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{t.title}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-[10px]">{statusLabels[t.status] || t.status}</Badge>
                                  <span className={`text-[10px] font-medium ${priorityColors[t.priority] || ''}`}>{t.priority}</span>
                                  {owner && <span className="text-[10px] text-muted-foreground">{owner.name}</span>}
                                </div>
                              </div>
                              {t.due_date && <span className="text-[10px] text-muted-foreground shrink-0">{t.due_date}</span>}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </TabsContent>
                <TabsContent value="team" className="pt-4">
                  <ProjectTeamManager projectId={selectedProject.id} />
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
