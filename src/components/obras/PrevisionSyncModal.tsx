import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, RefreshCw, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import { usePrevisionProjects, usePrevisionSchedule, useSyncPrevisionTasks } from '@/hooks/use-prevision-sync';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PrevisionSyncModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: { id: string; name: string }[];
}

export default function PrevisionSyncModal({ open, onOpenChange, projects }: PrevisionSyncModalProps) {
  const [step, setStep] = useState<'select' | 'confirm'>('select');
  const [selectedPrevision, setSelectedPrevision] = useState<any>(null);
  const [selectedLocalProject, setSelectedLocalProject] = useState('');
  const [activities, setActivities] = useState<any[]>([]);

  const { data: previsionProjects, refetch, isFetching } = usePrevisionProjects();
  const fetchSchedule = usePrevisionSchedule();
  const syncTasks = useSyncPrevisionTasks();

  const handleLoadProjects = () => {
    refetch();
  };

  const handleSelectPrevision = async (project: any) => {
    setSelectedPrevision(project);
    const schedule = await fetchSchedule.mutateAsync({
      previsionProjectId: project.id || project._id,
      type: project._type,
    });

    // Normalize activities
    const acts = Array.isArray(schedule)
      ? schedule
      : schedule?.activities || schedule?.tasks || schedule?.data || [];
    setActivities(acts);
    setStep('confirm');
  };

  const handleSync = async () => {
    if (!selectedLocalProject || !selectedPrevision) return;
    await syncTasks.mutateAsync({
      projectId: selectedLocalProject,
      previsionProjectId: String(selectedPrevision.id || selectedPrevision._id),
      previsionType: selectedPrevision._type,
      activities,
    });
    onOpenChange(false);
    resetState();
  };

  const resetState = () => {
    setStep('select');
    setSelectedPrevision(null);
    setSelectedLocalProject('');
    setActivities([]);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) resetState(); }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Sincronizar com Prevision
          </DialogTitle>
        </DialogHeader>

        {step === 'select' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Conecte um projeto da Prevision a um projeto local para importar cronogramas e atividades.
              </p>
              <Button onClick={handleLoadProjects} disabled={isFetching} variant="outline" size="sm" className="gap-2">
                {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                Carregar Projetos
              </Button>
            </div>

            {previsionProjects && previsionProjects.length > 0 && (
              <ScrollArea className="h-[300px]">
                <div className="space-y-2">
                  {previsionProjects.map((p: any, i: number) => (
                    <button
                      key={p.id || p._id || i}
                      onClick={() => handleSelectPrevision(p)}
                      disabled={fetchSchedule.isPending}
                      className="w-full flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-sm">{p.name || p.title || 'Sem nome'}</p>
                          <p className="text-xs text-muted-foreground">{p.client || p.company || ''}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {p._type === 'incorporation' ? 'Incorporação' : 'Construção'}
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            )}

            {previsionProjects && previsionProjects.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                Nenhum projeto encontrado na Prevision. Verifique seu token de API.
              </p>
            )}

            {fetchSchedule.isPending && (
              <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Carregando cronograma...
              </div>
            )}
          </div>
        )}

        {step === 'confirm' && selectedPrevision && (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-muted/50 space-y-1">
              <p className="font-medium text-sm">
                Projeto Prevision: {selectedPrevision.name || selectedPrevision.title}
              </p>
              <p className="text-xs text-muted-foreground">
                {activities.length} atividades encontradas • Tipo: {selectedPrevision._type === 'incorporation' ? 'Incorporação' : 'Construção'}
              </p>
            </div>

            <div>
              <Label>Vincular ao projeto local</Label>
              <Select value={selectedLocalProject} onValueChange={setSelectedLocalProject}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um projeto..." />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {activities.length > 0 && (
              <ScrollArea className="h-[200px]">
                <div className="space-y-1">
                  {activities.slice(0, 50).map((act: any, i: number) => (
                    <div key={i} className="flex items-center gap-2 py-1 px-2 text-xs rounded hover:bg-muted/50">
                      <CheckCircle2 className="h-3 w-3 text-muted-foreground shrink-0" />
                      <span className="truncate">{act.title || act.service || act.name || 'Atividade'}</span>
                      {(act.start_date || act.end_date) && (
                        <span className="text-muted-foreground ml-auto shrink-0">
                          {act.start_date} → {act.end_date}
                        </span>
                      )}
                    </div>
                  ))}
                  {activities.length > 50 && (
                    <p className="text-xs text-muted-foreground text-center py-2">
                      +{activities.length - 50} atividades...
                    </p>
                  )}
                </div>
              </ScrollArea>
            )}

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => { setStep('select'); setSelectedPrevision(null); setActivities([]); }}>
                Voltar
              </Button>
              <Button
                onClick={handleSync}
                disabled={!selectedLocalProject || syncTasks.isPending}
                className="gap-2"
              >
                {syncTasks.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                Sincronizar {activities.length} atividades
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
