import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Building2, MapPin, Calendar, Users, Search, Filter } from 'lucide-react';
import type { ProjectStatus } from '@/types';

const statusConfig: Record<ProjectStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PLANNING: { label: 'Planejamento', variant: 'outline' },
  IN_PROGRESS: { label: 'Em execução', variant: 'default' },
  COMPLETED: { label: 'Concluída', variant: 'secondary' },
  ON_HOLD: { label: 'Paralisada', variant: 'destructive' },
};

interface MockProject {
  id: string;
  name: string;
  address: string;
  status: ProjectStatus;
  progress_percent: number;
  client_name: string;
  responsible: string;
  start_date: string;
  end_date: string;
  budget: number;
}

const mockProjects: MockProject[] = [
  { id: '1', name: 'Residencial Aurora', address: 'Av. Brasil, 1200 - Centro', status: 'IN_PROGRESS', progress_percent: 65, client_name: 'Grupo Invest', responsible: 'Carlos Silva', start_date: '2025-03-01', end_date: '2026-08-15', budget: 12500000 },
  { id: '2', name: 'Edifício Comercial Horizonte', address: 'Rua das Flores, 450', status: 'PLANNING', progress_percent: 0, client_name: 'HC Empreendimentos', responsible: 'Ana Martins', start_date: '2026-04-01', end_date: '2028-06-30', budget: 28000000 },
  { id: '3', name: 'Condomínio Vila Verde', address: 'Rod. BR-101, Km 12', status: 'IN_PROGRESS', progress_percent: 42, client_name: 'Labutare', responsible: 'Pedro Souza', start_date: '2025-06-10', end_date: '2027-02-28', budget: 8700000 },
  { id: '4', name: 'Reforma Sede Administrativa', address: 'Av. Paulista, 900', status: 'COMPLETED', progress_percent: 100, client_name: 'Labutare', responsible: 'Maria Costa', start_date: '2025-01-10', end_date: '2025-11-20', budget: 1200000 },
  { id: '5', name: 'Galpão Industrial GI-3', address: 'Distrito Industrial, Lt 15', status: 'ON_HOLD', progress_percent: 28, client_name: 'Logística SP', responsible: 'Ricardo Lima', start_date: '2025-08-01', end_date: '2026-12-31', budget: 5400000 },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
}

export default function Obras() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState<MockProject | null>(null);

  const filtered = mockProjects.filter(p => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Obras & Projetos</h1>
          <p className="text-sm text-muted-foreground">Visão centralizada de todas as obras e projetos</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Nova Obra</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nova Obra / Projeto</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div><Label>Nome da obra</Label><Input placeholder="Ex: Residencial Aurora" /></div>
              <div><Label>Endereço</Label><Input placeholder="Av. Brasil, 1200" /></div>
              <div><Label>Cliente</Label><Input placeholder="Nome do cliente" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Início previsto</Label><Input type="date" /></div>
                <div><Label>Término previsto</Label><Input type="date" /></div>
              </div>
              <div><Label>Orçamento (R$)</Label><Input type="number" placeholder="0" /></div>
              <div><Label>Descrição</Label><Textarea placeholder="Detalhes do projeto..." rows={3} /></div>
              <Button className="w-full">Criar Obra</Button>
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

      {/* Cards resumo */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total de obras</p><p className="text-2xl font-bold">{mockProjects.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Em execução</p><p className="text-2xl font-bold text-primary">{mockProjects.filter(p => p.status === 'IN_PROGRESS').length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Orçamento total</p><p className="text-2xl font-bold">{formatCurrency(mockProjects.reduce((s, p) => s + p.budget, 0))}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Progresso médio</p><p className="text-2xl font-bold">{Math.round(mockProjects.reduce((s, p) => s + p.progress_percent, 0) / mockProjects.length)}%</p></CardContent></Card>
      </div>

      {/* Lista de obras */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map(p => {
          const sc = statusConfig[p.status];
          return (
            <Card key={p.id} className="cursor-pointer transition-shadow hover:shadow-md" onClick={() => setSelectedProject(p)}>
              <CardContent className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold leading-tight">{p.name}</h3>
                  <Badge variant={sc.variant} className="shrink-0 text-[10px]">{sc.label}</Badge>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{p.address}</div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Users className="h-3 w-3" />{p.responsible}</div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Calendar className="h-3 w-3" />{p.start_date} → {p.end_date}</div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs"><span>Progresso</span><span className="font-medium">{p.progress_percent}%</span></div>
                  <Progress value={p.progress_percent} className="h-2" />
                </div>
                <div className="text-xs text-muted-foreground">Orçamento: <span className="font-medium text-foreground">{formatCurrency(p.budget)}</span></div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detail dialog */}
      <Dialog open={!!selectedProject} onOpenChange={open => !open && setSelectedProject(null)}>
        <DialogContent className="max-w-2xl">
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
                  <TabsTrigger value="tasks">Tarefas</TabsTrigger>
                  <TabsTrigger value="team">Equipe</TabsTrigger>
                </TabsList>
                <TabsContent value="info" className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="text-muted-foreground">Cliente:</span> <span className="font-medium">{selectedProject.client_name}</span></div>
                    <div><span className="text-muted-foreground">Responsável:</span> <span className="font-medium">{selectedProject.responsible}</span></div>
                    <div><span className="text-muted-foreground">Endereço:</span> <span className="font-medium">{selectedProject.address}</span></div>
                    <div><span className="text-muted-foreground">Orçamento:</span> <span className="font-medium">{formatCurrency(selectedProject.budget)}</span></div>
                    <div><span className="text-muted-foreground">Início:</span> <span className="font-medium">{selectedProject.start_date}</span></div>
                    <div><span className="text-muted-foreground">Término:</span> <span className="font-medium">{selectedProject.end_date}</span></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm"><span>Progresso geral</span><span className="font-medium">{selectedProject.progress_percent}%</span></div>
                    <Progress value={selectedProject.progress_percent} className="h-3" />
                  </div>
                </TabsContent>
                <TabsContent value="tasks" className="pt-4">
                  <p className="text-sm text-muted-foreground">As tarefas vinculadas a esta obra aparecerão aqui quando conectadas ao banco de dados.</p>
                </TabsContent>
                <TabsContent value="team" className="pt-4">
                  <p className="text-sm text-muted-foreground">A equipe alocada nesta obra aparecerá aqui quando conectada ao banco de dados.</p>
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
