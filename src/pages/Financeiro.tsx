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
import { DollarSign, TrendingUp, TrendingDown, Plus, Filter } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { MeasurementStatus } from '@/types';

const measurementStatusConfig: Record<MeasurementStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PENDING: { label: 'Pendente', variant: 'outline' },
  SUBMITTED: { label: 'Enviada', variant: 'default' },
  APPROVED: { label: 'Aprovada', variant: 'secondary' },
  PAID: { label: 'Paga', variant: 'secondary' },
};

interface MockMeasurement {
  id: string;
  project: string;
  period: string;
  value: number;
  status: MeasurementStatus;
  items: string;
}

const mockMeasurements: MockMeasurement[] = [
  { id: '1', project: 'Residencial Aurora', period: 'Jan/2026', value: 850000, status: 'PAID', items: 'Fundação, Estrutura Térreo' },
  { id: '2', project: 'Residencial Aurora', period: 'Fev/2026', value: 720000, status: 'APPROVED', items: 'Estrutura 1° e 2° Pavimento' },
  { id: '3', project: 'Condomínio Vila Verde', period: 'Jan/2026', value: 430000, status: 'SUBMITTED', items: 'Alvenaria Bloco A' },
  { id: '4', project: 'Condomínio Vila Verde', period: 'Fev/2026', value: 510000, status: 'PENDING', items: 'Instalações Hidráulicas' },
  { id: '5', project: 'Galpão Industrial GI-3', period: 'Dez/2025', value: 280000, status: 'PAID', items: 'Terraplanagem' },
];

const chartData = [
  { name: 'Res. Aurora', orcado: 3200000, realizado: 2870000 },
  { name: 'Vila Verde', orcado: 1800000, realizado: 940000 },
  { name: 'Galpão GI-3', orcado: 1500000, realizado: 280000 },
];

function fmt(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(v);
}

const totalBudget = 46600000;
const totalRealized = 4090000;
const totalBalance = totalBudget - totalRealized;
const margin = ((totalBalance / totalBudget) * 100).toFixed(1);

export default function Financeiro() {
  const [projectFilter, setProjectFilter] = useState('all');

  const filtered = projectFilter === 'all'
    ? mockMeasurements
    : mockMeasurements.filter(m => m.project === projectFilter);

  const projects = [...new Set(mockMeasurements.map(m => m.project))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Financeiro</h1>
          <p className="text-sm text-muted-foreground">Medições, orçamento e controle financeiro por obra</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Nova Medição</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Registrar Medição</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div><Label>Obra</Label>
                <Select><SelectTrigger><SelectValue placeholder="Selecione a obra" /></SelectTrigger>
                  <SelectContent>{projects.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Período</Label><Input placeholder="Ex: Mar/2026" /></div>
              <div><Label>Valor (R$)</Label><Input type="number" placeholder="0" /></div>
              <div><Label>Etapas medidas</Label><Textarea placeholder="Descreva as etapas..." rows={3} /></div>
              <Button className="w-full">Registrar</Button>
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

      {/* Tabela de medições */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Medições</CardTitle>
          <Select value={projectFilter} onValueChange={setProjectFilter}>
            <SelectTrigger className="w-52"><Filter className="mr-2 h-3 w-3" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as obras</SelectItem>
              {projects.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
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
              {filtered.map(m => {
                const sc = measurementStatusConfig[m.status];
                return (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium text-sm">{m.project}</TableCell>
                    <TableCell className="text-sm">{m.period}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{m.items}</TableCell>
                    <TableCell className="text-right text-sm font-medium">{fmt(m.value)}</TableCell>
                    <TableCell><Badge variant={sc.variant} className="text-[10px]">{sc.label}</Badge></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
