import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Clock, Plus, ChevronLeft, ChevronRight } from 'lucide-react';

interface TimesheetRow {
  id: string;
  project: string;
  activity: string;
  hours: number[];
}

const weekDays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

const mockTimesheet: TimesheetRow[] = [
  { id: '1', project: 'Residencial Aurora', activity: 'Acompanhamento de concretagem', hours: [4, 4, 0, 4, 4, 2, 0] },
  { id: '2', project: 'Residencial Aurora', activity: 'Revisão de projetos', hours: [2, 2, 4, 2, 0, 0, 0] },
  { id: '3', project: 'Condomínio Vila Verde', activity: 'Vistoria de alvenaria', hours: [2, 2, 4, 2, 4, 0, 0] },
  { id: '4', project: 'Escritório', activity: 'Reuniões internas', hours: [0, 0, 0, 0, 0, 0, 0] },
];

const projects = ['Residencial Aurora', 'Condomínio Vila Verde', 'Galpão Industrial GI-3', 'Escritório'];

export default function Timesheet() {
  const [currentWeek] = useState('03/02 - 09/02/2026');

  const totalByDay = weekDays.map((_, i) => mockTimesheet.reduce((s, r) => s + r.hours[i], 0));
  const totalWeek = totalByDay.reduce((s, h) => s + h, 0);
  const totalByProject: Record<string, number> = {};
  mockTimesheet.forEach(r => {
    const sum = r.hours.reduce((s, h) => s + h, 0);
    totalByProject[r.project] = (totalByProject[r.project] || 0) + sum;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Timesheet</h1>
          <p className="text-sm text-muted-foreground">Controle de horas por obra e atividade</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Lançar Horas</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Lançar Horas</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div><Label>Obra / Projeto</Label>
                <Select><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{projects.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Atividade</Label><Textarea placeholder="Descreva a atividade..." rows={2} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Data</Label><Input type="date" /></div>
                <div><Label>Horas</Label><Input type="number" placeholder="0" min="0" max="24" step="0.5" /></div>
              </div>
              <Button className="w-full">Registrar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Resumo */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total na semana</p><p className="text-2xl font-bold">{totalWeek}h</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Projetos ativos</p><p className="text-2xl font-bold">{Object.keys(totalByProject).length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Média diária</p><p className="text-2xl font-bold">{(totalWeek / 5).toFixed(1)}h</p></CardContent></Card>
      </div>

      {/* Horas por projeto */}
      <Card>
        <CardHeader><CardTitle className="text-base">Horas por Obra</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(totalByProject).map(([proj, hrs]) => (
              <div key={proj} className="flex items-center justify-between">
                <span className="text-sm">{proj}</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${(hrs / totalWeek) * 200}px` }} />
                  <span className="text-sm font-medium w-10 text-right">{hrs}h</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Planilha semanal */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Visão Semanal</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronLeft className="h-4 w-4" /></Button>
            <span className="text-sm font-medium">{currentWeek}</span>
            <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[180px]">Obra / Atividade</TableHead>
                {weekDays.map(d => <TableHead key={d} className="text-center w-14">{d}</TableHead>)}
                <TableHead className="text-center w-16">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTimesheet.map(r => (
                <TableRow key={r.id}>
                  <TableCell>
                    <div className="text-sm font-medium">{r.project}</div>
                    <div className="text-xs text-muted-foreground">{r.activity}</div>
                  </TableCell>
                  {r.hours.map((h, i) => (
                    <TableCell key={i} className="text-center text-sm">
                      {h > 0 ? <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-primary/10 text-xs font-medium">{h}</span> : <span className="text-muted-foreground">—</span>}
                    </TableCell>
                  ))}
                  <TableCell className="text-center font-semibold text-sm">{r.hours.reduce((s, h) => s + h, 0)}h</TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/50 font-semibold">
                <TableCell className="text-sm">Total</TableCell>
                {totalByDay.map((h, i) => (
                  <TableCell key={i} className="text-center text-sm">{h}h</TableCell>
                ))}
                <TableCell className="text-center text-sm">{totalWeek}h</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
