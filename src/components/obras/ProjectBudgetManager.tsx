import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Loader2, Trash2, TrendingUp, TrendingDown, DollarSign, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useBudgetItems, useCreateBudgetItem, useUpdateBudgetItem, useDeleteBudgetItem } from '@/hooks/use-supabase-data';
import { useProjectPhases } from '@/hooks/use-supabase-data';
import { useToast } from '@/hooks/use-toast';

const CATEGORIES = [
  { value: 'material', label: 'Material' },
  { value: 'mao_de_obra', label: 'Mão de Obra' },
  { value: 'equipamento', label: 'Equipamento' },
  { value: 'servico', label: 'Serviço Terceirizado' },
  { value: 'outros', label: 'Outros' },
];

const categoryLabel = (cat: string) => CATEGORIES.find(c => c.value === cat)?.label || cat;

function fmt(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(v);
}

function deviationColor(planned: number, actual: number) {
  if (planned <= 0) return '';
  const ratio = actual / planned;
  if (ratio <= 1) return 'text-green-600';
  if (ratio <= 1.1) return 'text-yellow-600';
  if (ratio <= 1.2) return 'text-orange-500';
  return 'text-destructive';
}

function deviationBg(planned: number, actual: number) {
  if (planned <= 0) return '';
  const ratio = actual / planned;
  if (ratio <= 1) return 'bg-green-50 dark:bg-green-950/20';
  if (ratio <= 1.1) return 'bg-yellow-50 dark:bg-yellow-950/20';
  if (ratio <= 1.2) return 'bg-orange-50 dark:bg-orange-950/20';
  return 'bg-red-50 dark:bg-red-950/20';
}

interface Props {
  projectId: string;
}

export default function ProjectBudgetManager({ projectId }: Props) {
  const { data: items, isLoading } = useBudgetItems(projectId);
  const { data: phases } = useProjectPhases(projectId);
  const createItem = useCreateBudgetItem();
  const updateItem = useUpdateBudgetItem();
  const deleteItem = useDeleteBudgetItem();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ category: 'material', description: '', phase_id: '', planned_value: '', actual_value: '' });
  const [editingCell, setEditingCell] = useState<{ id: string; field: 'actual_value' | 'planned_value' } | null>(null);
  const [editValue, setEditValue] = useState('');

  const allItems = (items as any[] || []);
  const allPhases = (phases as any[] || []);

  const totalPlanned = allItems.reduce((s, i) => s + Number(i.planned_value || 0), 0);
  const totalActual = allItems.reduce((s, i) => s + Number(i.actual_value || 0), 0);
  const balance = totalPlanned - totalActual;
  const deviationPct = totalPlanned > 0 ? (((totalActual - totalPlanned) / totalPlanned) * 100).toFixed(1) : '0.0';

  // Chart data grouped by category
  const chartData = CATEGORIES.map(cat => {
    const catItems = allItems.filter(i => i.category === cat.value);
    return {
      name: cat.label,
      orcado: catItems.reduce((s, i) => s + Number(i.planned_value || 0), 0),
      realizado: catItems.reduce((s, i) => s + Number(i.actual_value || 0), 0),
    };
  }).filter(d => d.orcado > 0 || d.realizado > 0);

  const handleCreate = async () => {
    if (!form.description.trim()) return;
    try {
      await createItem.mutateAsync({
        project_id: projectId,
        category: form.category,
        description: form.description,
        phase_id: form.phase_id || null,
        planned_value: Number(form.planned_value) || 0,
        actual_value: Number(form.actual_value) || 0,
      });
      toast({ title: 'Item orçamentário adicionado!' });
      setForm({ category: 'material', description: '', phase_id: '', planned_value: '', actual_value: '' });
      setDialogOpen(false);
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    }
  };

  const handleInlineUpdate = async (id: string, field: string, value: number) => {
    try {
      await updateItem.mutateAsync({ id, [field]: value });
    } catch (e: any) {
      toast({ title: 'Erro ao atualizar', description: e.message, variant: 'destructive' });
    }
    setEditingCell(null);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteItem.mutateAsync({ id, project_id: projectId });
      toast({ title: 'Item removido' });
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    }
  };

  const phaseName = (phaseId: string | null) => {
    if (!phaseId) return '—';
    return allPhases.find((p: any) => p.id === phaseId)?.name || '—';
  };

  if (isLoading) {
    return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-3 flex items-center gap-3">
            <DollarSign className="h-8 w-8 text-primary opacity-40" />
            <div><p className="text-[10px] text-muted-foreground uppercase">Orçado</p><p className="text-lg font-bold">{fmt(totalPlanned)}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-secondary opacity-40" />
            <div><p className="text-[10px] text-muted-foreground uppercase">Realizado</p><p className="text-lg font-bold">{fmt(totalActual)}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 flex items-center gap-3">
            <TrendingDown className="h-8 w-8 text-accent opacity-40" />
            <div><p className="text-[10px] text-muted-foreground uppercase">Saldo</p><p className={`text-lg font-bold ${balance < 0 ? 'text-destructive' : ''}`}>{fmt(balance)}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 flex items-center gap-3">
            <AlertTriangle className={`h-8 w-8 opacity-40 ${Number(deviationPct) > 0 ? 'text-destructive' : 'text-green-600'}`} />
            <div><p className="text-[10px] text-muted-foreground uppercase">Desvio</p><p className={`text-lg font-bold ${deviationColor(totalPlanned, totalActual)}`}>{Number(deviationPct) > 0 ? '+' : ''}{deviationPct}%</p></div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Orçado vs. Realizado por Categoria</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={v => v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(0)}k` : String(v)} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Legend />
                <Bar dataKey="orcado" name="Orçado" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="realizado" name="Realizado" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Items table */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">Itens Orçamentários</h4>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5"><Plus className="h-3.5 w-3.5" /> Novo Item</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Novo Item Orçamentário</DialogTitle></DialogHeader>
            <div className="space-y-3 pt-2">
              <div>
                <Label>Categoria</Label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Descrição</Label><Input placeholder="Ex: Cimento CP-II" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
              {allPhases.length > 0 && (
                <div>
                  <Label>Etapa (opcional)</Label>
                  <Select value={form.phase_id} onValueChange={v => setForm(f => ({ ...f, phase_id: v }))}>
                    <SelectTrigger><SelectValue placeholder="Nenhuma" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Nenhuma</SelectItem>
                      {allPhases.map((ph: any) => <SelectItem key={ph.id} value={ph.id}>{ph.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Valor Previsto (R$)</Label><Input type="number" placeholder="0" value={form.planned_value} onChange={e => setForm(f => ({ ...f, planned_value: e.target.value }))} /></div>
                <div><Label>Valor Realizado (R$)</Label><Input type="number" placeholder="0" value={form.actual_value} onChange={e => setForm(f => ({ ...f, actual_value: e.target.value }))} /></div>
              </div>
              <Button className="w-full" onClick={handleCreate} disabled={createItem.isPending}>
                {createItem.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Adicionar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {allItems.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-6">Nenhum item orçamentário cadastrado.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Categoria</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Etapa</TableHead>
              <TableHead className="text-right">Previsto</TableHead>
              <TableHead className="text-right">Realizado</TableHead>
              <TableHead className="text-right">Desvio</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {allItems.map((item: any) => {
              const planned = Number(item.planned_value || 0);
              const actual = Number(item.actual_value || 0);
              const dev = planned > 0 ? (((actual - planned) / planned) * 100).toFixed(1) : '0.0';
              const isEditingActual = editingCell?.id === item.id && editingCell.field === 'actual_value';

              return (
                <TableRow key={item.id} className={deviationBg(planned, actual)}>
                  <TableCell className="text-xs font-medium">{categoryLabel(item.category)}</TableCell>
                  <TableCell className="text-xs">{item.description}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{phaseName(item.phase_id)}</TableCell>
                  <TableCell className="text-right text-xs font-medium">{fmt(planned)}</TableCell>
                  <TableCell className="text-right text-xs font-medium">
                    {isEditingActual ? (
                      <Input
                        type="number"
                        className="h-7 w-28 text-right text-xs ml-auto"
                        autoFocus
                        defaultValue={actual}
                        onBlur={e => handleInlineUpdate(item.id, 'actual_value', Number(e.target.value) || 0)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleInlineUpdate(item.id, 'actual_value', Number((e.target as HTMLInputElement).value) || 0);
                          if (e.key === 'Escape') setEditingCell(null);
                        }}
                      />
                    ) : (
                      <span
                        className="cursor-pointer hover:underline"
                        onClick={() => { setEditingCell({ id: item.id, field: 'actual_value' }); setEditValue(String(actual)); }}
                      >
                        {fmt(actual)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className={`text-right text-xs font-bold ${deviationColor(planned, actual)}`}>
                    {Number(dev) > 0 ? '+' : ''}{dev}%
                  </TableCell>
                  <TableCell>
                    <button onClick={() => handleDelete(item.id)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
