import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Building2, MapPin, Calendar, Users, Search, Filter, Loader2, Pencil, LayoutGrid, GanttChart as GanttIcon } from 'lucide-react';
import { useProjects, useCreateProject, useUpdateProject, useAllProjectPhases, useBudgetItems } from '@/hooks/use-supabase-data';
import ProjectBudgetManager from '@/components/obras/ProjectBudgetManager';
import GanttChart from '@/components/obras/GanttChart';
import ProjectPhasesManager from '@/components/obras/ProjectPhasesManager';
import { useToast } from '@/hooks/use-toast';
import type { ProjectStatus } from '@/types';

const statusConfig: Record<ProjectStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PLANNING: { label: 'Planejamento', variant: 'outline' },
  IN_PROGRESS: { label: 'Em execução', variant: 'default' },
  COMPLETED: { label: 'Concluída', variant: 'secondary' },
  ON_HOLD: { label: 'Paralisada', variant: 'destructive' },
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
}

export default function Obras() {
  const { data: projects, isLoading } = useProjects();
  const { data: allPhases } = useAllProjectPhases();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'gantt'>('cards');

  // Form state
  const [form, setForm] = useState({ name: '', address: '', client_name: '', start_date: '', end_date: '', budget: '', description: '' });

  // Cast projects to include new columns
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

  const totalBudget = allProjects.reduce((s, p) => s + p.budget, 0);
  const inProgress = allProjects.filter(p => p.status === 'IN_PROGRESS').length;
  const avgProgress = allProjects.length ? Math.round(allProjects.reduce((s, p) => s + p.progress_percent, 0) / allProjects.length) : 0;

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    try {
      await createProject.mutateAsync({
        name: form.name,
        description: form.description,
        address: form.address,
        client_name: form.client_name,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        budget: Number(form.budget) || 0,
        status: 'PLANNING',
      });
      toast({ title: 'Obra criada com sucesso!' });
      setForm({ name: '', address: '', client_name: '', start_date: '', end_date: '', budget: '', description: '' });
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
          <p className="text-sm text-muted-foreground">Visão centralizada de todas as obras e projetos</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Nova Obra</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nova Obra / Projeto</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div><Label>Nome da obra</Label><Input placeholder="Ex: Residencial Aurora" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div><Label>Endereço</Label><Input placeholder="Av. Brasil, 1200" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} /></div>
              <div><Label>Cliente</Label><Input placeholder="Nome do cliente" value={form.client_name} onChange={e => setForm(f => ({ ...f, client_name: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Início previsto</Label><Input type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} /></div>
                <div><Label>Término previsto</Label><Input type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} /></div>
              </div>
              <div><Label>Orçamento (R$)</Label><Input type="number" placeholder="0" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} /></div>
              <div><Label>Descrição</Label><Textarea placeholder="Detalhes do projeto..." rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
              <Button className="w-full" onClick={handleCreate} disabled={createProject.isPending}>
                {createProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Criar Obra
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar obra..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            {Object.entries(statusConfig).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* View toggle + Cards resumo */}
      <div className="flex items-center justify-between">
        <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mr-4">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total de obras</p><p className="text-2xl font-bold">{allProjects.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Em execução</p><p className="text-2xl font-bold text-primary">{inProgress}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Orçamento total</p><p className="text-2xl font-bold truncate" title={formatCurrency(totalBudget)}>{formatCurrency(totalBudget)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Progresso médio</p><p className="text-2xl font-bold">{avgProgress}%</p></CardContent></Card>
        </div>
        <div className="flex gap-1 rounded-md border p-1 shrink-0 self-start">
          <Button variant={viewMode === 'cards' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('cards')}><LayoutGrid className="h-4 w-4" /></Button>
          <Button variant={viewMode === 'gantt' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewMode('gantt')}><GanttIcon className="h-4 w-4" /></Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground">Nenhuma obra encontrada. Crie a primeira!</CardContent></Card>
      ) : viewMode === 'gantt' ? (
        <GanttChart projects={filtered} phases={(allPhases as any[]) || []} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(p => {
            const sc = statusConfig[p.status];
            const isEditing = editingId === p.id;

            const handleStatusChange = async (newStatus: string) => {
              try {
                await updateProject.mutateAsync({ id: p.id, status: newStatus });
                toast({ title: `Status atualizado para ${statusConfig[newStatus as ProjectStatus]?.label}` });
              } catch (e: any) {
                toast({ title: 'Erro', description: e.message, variant: 'destructive' });
              }
            };

            const handleProgressChange = async (val: number[]) => {
              try {
                await updateProject.mutateAsync({ id: p.id, progress_percent: val[0] });
              } catch {}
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
                    <div className="flex items-center gap-1.5">
                      <Select value={p.status} onValueChange={handleStatusChange}>
                        <SelectTrigger className="h-6 w-auto gap-1 border-0 p-0 shadow-none">
                          <Badge variant={sc.variant} className="shrink-0 text-[10px] cursor-pointer">{sc.label}</Badge>
                        </SelectTrigger>
                        <SelectContent className="bg-popover z-50">
                          {Object.entries(statusConfig).map(([k, v]) => (
                            <SelectItem key={k} value={k}>{v.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {p.address && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{p.address}</div>}
                  {p.client_name && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Users className="h-3 w-3" />{p.client_name}</div>}
                  {(p.start_date || p.end_date) && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Calendar className="h-3 w-3" />{p.start_date || '?'} → {p.end_date || '?'}</div>}

                  {/* Editable progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span>Progresso</span>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">{p.progress_percent}%</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); setEditingId(isEditing ? null : p.id); }}
                          className="text-muted-foreground hover:text-primary"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    {isEditing ? (
                      <Slider
                        defaultValue={[p.progress_percent]}
                        max={100}
                        step={5}
                        onValueCommit={handleProgressChange}
                        className="py-1"
                      />
                    ) : (
                      <Progress value={p.progress_percent} className="h-2" />
                    )}
                  </div>

                  {p.budget > 0 && <div className="text-xs text-muted-foreground">Orçamento: <span className="font-medium text-foreground">{formatCurrency(p.budget)}</span></div>}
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
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm"><span>Progresso geral</span><span className="font-medium">{selectedProject.progress_percent}%</span></div>
                    <Progress value={selectedProject.progress_percent} className="h-3" />
                  </div>
                </TabsContent>
                <TabsContent value="phases" className="pt-4">
                  <ProjectPhasesManager projectId={selectedProject.id} />
                </TabsContent>
                <TabsContent value="budget" className="pt-4">
                  <ProjectBudgetManager projectId={selectedProject.id} />
                </TabsContent>
                <TabsContent value="tasks" className="pt-4">
                  <p className="text-sm text-muted-foreground">As tarefas vinculadas a esta obra aparecerão aqui.</p>
                </TabsContent>
                <TabsContent value="team" className="pt-4">
                  <p className="text-sm text-muted-foreground">A equipe alocada nesta obra aparecerá aqui.</p>
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
