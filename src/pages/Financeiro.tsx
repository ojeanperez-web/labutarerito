import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingUp, TrendingDown, Plus, Filter, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useProjects, useMeasurements, useCreateMeasurement, useAllBudgetItems } from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import type { MeasurementStatus } from '@/types';

const measurementStatusConfig: Record<MeasurementStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PENDING: { label: 'Pendente', variant: 'outline' },
  SUBMITTED: { label: 'Enviada', variant: 'default' },
  APPROVED: { label: 'Aprovada', variant: 'secondary' },
  PAID: { label: 'Paga', variant: 'secondary' },
};

function fmt(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(v);
}

export default function Financeiro() {
  const { profile } = useAuth();
  const { data: projects } = useProjects();
  const { data: measurements, isLoading } = useMeasurements();
  const { data: budgetItems } = useAllBudgetItems();
  const createMeasurement = useCreateMeasurement();
  const { toast } = useToast();

  const [projectFilter, setProjectFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ project_id: '', period: '', value: '', items: '' });

  const allProjects = (projects as any[] || []);
  const projectNames: Record<string, string> = {};
  allProjects.forEach(p => { projectNames[p.id] = p.name; });

  const allMeasurements = (measurements as any[] || []).map(m => ({
    ...m,
    projectName: m.projects?.name || projectNames[m.project_id] || '—',
  }));

  const filtered = projectFilter === 'all'
    ? allMeasurements
    : allMeasurements.filter(m => m.project_id === projectFilter);

  // Use budget_items for totals when available, fallback to project budget
  const allBudget = (budgetItems as any[] || []);
  const hasBudgetItems = allBudget.length > 0;
  
  const totalBudget = hasBudgetItems
    ? allBudget.reduce((s: number, b: any) => s + Number(b.planned_value || 0), 0)
    : allProjects.reduce((s: number, p: any) => s + Number(p.budget || 0), 0);
  const totalRealized = hasBudgetItems
    ? allBudget.reduce((s: number, b: any) => s + Number(b.actual_value || 0), 0)
    : allMeasurements
        .filter(m => m.status === 'APPROVED' || m.status === 'PAID')
        .reduce((s: number, m: any) => s + Number(m.value || 0), 0);
  const totalBalance = totalBudget - totalRealized;
  const margin = totalBudget > 0 ? ((totalBalance / totalBudget) * 100).toFixed(1) : '0.0';

  // Chart: budget vs realized per project (using budget_items when available)
  const chartData = allProjects
    .filter((p: any) => {
      if (hasBudgetItems) {
        return allBudget.some((b: any) => b.project_id === p.id);
      }
      return Number(p.budget || 0) > 0;
    })
    .slice(0, 6)
    .map((p: any) => {
      if (hasBudgetItems) {
        const projItems = allBudget.filter((b: any) => b.project_id === p.id);
        return {
          name: p.name?.substring(0, 15) || '—',
          orcado: projItems.reduce((s: number, b: any) => s + Number(b.planned_value || 0), 0),
          realizado: projItems.reduce((s: number, b: any) => s + Number(b.actual_value || 0), 0),
        };
      }
      const realized = allMeasurements
        .filter(m => m.project_id === p.id && (m.status === 'APPROVED' || m.status === 'PAID'))
        .reduce((s: number, m: any) => s + Number(m.value || 0), 0);
      return { name: p.name?.substring(0, 15) || '—', orcado: Number(p.budget || 0), realizado: realized };
    });

  const handleCreate = async () => {
    if (!form.project_id || !form.period) return;
    try {
      await createMeasurement.mutateAsync({
        project_id: form.project_id,
        period: form.period,
        value: Number(form.value) || 0,
        items: form.items,
        created_by: profile?.id || null,
      });
      toast({ title: 'Medição registrada!' });
      setForm({ project_id: '', period: '', value: '', items: '' });
      setDialogOpen(false);
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Financeiro</h1>
          <p className="text-sm text-muted-foreground">Medições, orçamento e controle financeiro por obra</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Nova Medição</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Registrar Medição</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div><Label>Obra</Label>
                <Select value={form.project_id} onValueChange={v => setForm(f => ({ ...f, project_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Selecione a obra" /></SelectTrigger>
                  <SelectContent>{allProjects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Período</Label><Input placeholder="Ex: Mar/2026" value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))} /></div>
              <div><Label>Valor (R$)</Label><Input type="number" placeholder="0" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} /></div>
              <div><Label>Etapas medidas</Label><Textarea placeholder="Descreva as etapas..." rows={3} value={form.items} onChange={e => setForm(f => ({ ...f, items: e.target.value }))} /></div>
              <Button className="w-full" onClick={handleCreate} disabled={createMeasurement.isPending}>
                {createMeasurement.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Registrar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cards resumo */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Orçamento Total</p><p className="text-2xl font-bold">{fmt(totalBudget)}</p></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><div><p className="text-xs text-muted-foreground">Realizado</p><p className="text-2xl font-bold">{fmt(totalRealized)}</p></div><TrendingUp className="h-8 w-8 text-secondary opacity-40" /></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Saldo</p><p className="text-2xl font-bold">{fmt(totalBalance)}</p></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><div><p className="text-xs text-muted-foreground">Margem</p><p className="text-2xl font-bold">{margin}%</p></div><TrendingDown className="h-8 w-8 text-accent opacity-40" /></CardContent></Card>
      </div>

      {/* Gráfico */}
      {chartData.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Orçado vs. Realizado</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1e6).toFixed(1)}M`} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Legend />
                <Bar dataKey="orcado" name="Orçado" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="realizado" name="Realizado" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Tabela de medições */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Medições</CardTitle>
          <Select value={projectFilter} onValueChange={setProjectFilter}>
            <SelectTrigger className="w-52"><Filter className="mr-2 h-3 w-3" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as obras</SelectItem>
              {allProjects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">Nenhuma medição registrada.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Obra</TableHead>
                  <TableHead>Período</TableHead>
                  <TableHead>Etapas</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((m: any) => {
                  const sc = measurementStatusConfig[(m.status as MeasurementStatus) || 'PENDING'];
                  return (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium text-sm">{m.projectName}</TableCell>
                      <TableCell className="text-sm">{m.period}</TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{m.items}</TableCell>
                      <TableCell className="text-right text-sm font-medium">{fmt(Number(m.value))}</TableCell>
                      <TableCell><Badge variant={sc.variant} className="text-[10px]">{sc.label}</Badge></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
