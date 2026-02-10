import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useProjects, useTimesheetEntries, useCreateTimesheetEntry } from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks, eachDayOfInterval, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const weekDayLabels = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export default function Timesheet() {
  const { user } = useAuth();
  const { data: projects } = useProjects();
  const { toast } = useToast();
  const createEntry = useCreateTimesheetEntry();

  const [weekOffset, setWeekOffset] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ project_id: '', activity_description: '', date: '', hours: '' });

  const today = new Date();
  const refDate = weekOffset === 0 ? today : addWeeks(today, weekOffset);
  const weekStart = startOfWeek(refDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(refDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const startStr = format(weekStart, 'yyyy-MM-dd');
  const endStr = format(weekEnd, 'yyyy-MM-dd');

  const { data: entries, isLoading } = useTimesheetEntries(startStr, endStr);
  const allProjects = (projects as any[] || []);

  const projectNames: Record<string, string> = {};
  allProjects.forEach((p: any) => { projectNames[p.id] = p.name; });

  // Group entries by project+activity
  const rows = useMemo(() => {
    const grouped: Record<string, { project: string; activity: string; hours: Record<string, number> }> = {};
    (entries || []).forEach((e: any) => {
      const key = `${e.project_id}|${e.activity_description}`;
      if (!grouped[key]) {
        grouped[key] = {
          project: e.projects?.name || projectNames[e.project_id] || '—',
          activity: e.activity_description,
          hours: {},
        };
      }
      grouped[key].hours[e.date] = (grouped[key].hours[e.date] || 0) + Number(e.hours || 0);
    });
    return Object.values(grouped);
  }, [entries, projectNames]);

  const totalByDay = weekDays.map(d => {
    const ds = format(d, 'yyyy-MM-dd');
    return rows.reduce((s, r) => s + (r.hours[ds] || 0), 0);
  });
  const totalWeek = totalByDay.reduce((s, h) => s + h, 0);

  const totalByProject: Record<string, number> = {};
  rows.forEach(r => {
    const sum = Object.values(r.hours).reduce((s, h) => s + h, 0);
    totalByProject[r.project] = (totalByProject[r.project] || 0) + sum;
  });

  const handleCreate = async () => {
    if (!form.project_id || !form.date || !form.hours) return;
    try {
      await createEntry.mutateAsync({
        user_id: user!.id,
        project_id: form.project_id,
        date: form.date,
        hours: Number(form.hours),
        activity_description: form.activity_description,
      });
      toast({ title: 'Horas registradas!' });
      setForm({ project_id: '', activity_description: '', date: '', hours: '' });
      setDialogOpen(false);
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    }
  };

  const weekLabel = `${format(weekStart, 'dd/MM')} - ${format(weekEnd, 'dd/MM/yyyy')}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Timesheet</h1>
          <p className="text-sm text-muted-foreground">Controle de horas por obra e atividade</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Lançar Horas</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Lançar Horas</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div><Label>Obra / Projeto</Label>
                <Select value={form.project_id} onValueChange={v => setForm(f => ({ ...f, project_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{allProjects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Atividade</Label><Textarea placeholder="Descreva a atividade..." rows={2} value={form.activity_description} onChange={e => setForm(f => ({ ...f, activity_description: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Data</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
                <div><Label>Horas</Label><Input type="number" placeholder="0" min="0" max="24" step="0.5" value={form.hours} onChange={e => setForm(f => ({ ...f, hours: e.target.value }))} /></div>
              </div>
              <Button className="w-full" onClick={handleCreate} disabled={createEntry.isPending}>
                {createEntry.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Registrar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Resumo */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total na semana</p><p className="text-2xl font-bold">{totalWeek}h</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Projetos ativos</p><p className="text-2xl font-bold">{Object.keys(totalByProject).length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Média diária</p><p className="text-2xl font-bold">{totalWeek > 0 ? (totalWeek / 5).toFixed(1) : '0'}h</p></CardContent></Card>
      </div>

      {/* Horas por projeto */}
      {Object.keys(totalByProject).length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Horas por Obra</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(totalByProject).map(([proj, hrs]) => (
                <div key={proj} className="flex items-center justify-between">
                  <span className="text-sm">{proj}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-2 rounded-full bg-primary" style={{ width: `${totalWeek > 0 ? (hrs / totalWeek) * 200 : 0}px` }} />
                    <span className="text-sm font-medium w-10 text-right">{hrs}h</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Planilha semanal */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Visão Semanal</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setWeekOffset(o => o - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            <span className="text-sm font-medium">{weekLabel}</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setWeekOffset(o => o + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : rows.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">Nenhum lançamento nesta semana.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">Obra / Atividade</TableHead>
                  {weekDayLabels.map(d => <TableHead key={d} className="text-center w-14">{d}</TableHead>)}
                  <TableHead className="text-center w-16">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r, idx) => {
                  const rowTotal = Object.values(r.hours).reduce((s, h) => s + h, 0);
                  return (
                    <TableRow key={idx}>
                      <TableCell>
                        <div className="text-sm font-medium">{r.project}</div>
                        <div className="text-xs text-muted-foreground">{r.activity}</div>
                      </TableCell>
                      {weekDays.map((d, i) => {
                        const ds = format(d, 'yyyy-MM-dd');
                        const h = r.hours[ds] || 0;
                        return (
                          <TableCell key={i} className="text-center text-sm">
                            {h > 0 ? <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-primary/10 text-xs font-medium">{h}</span> : <span className="text-muted-foreground">—</span>}
                          </TableCell>
                        );
                      })}
                      <TableCell className="text-center font-semibold text-sm">{rowTotal}h</TableCell>
                    </TableRow>
                  );
                })}
                <TableRow className="bg-muted/50 font-semibold">
                  <TableCell className="text-sm">Total</TableCell>
                  {totalByDay.map((h, i) => (
                    <TableCell key={i} className="text-center text-sm">{h > 0 ? `${h}h` : '—'}</TableCell>
                  ))}
                  <TableCell className="text-center text-sm">{totalWeek}h</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
