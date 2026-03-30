import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import { useProjectPhases, useCreateProjectPhase, useDeleteProjectPhase, useTasks } from '@/hooks/use-supabase-data';
import { useToast } from '@/hooks/use-toast';

const defaultPhases = [
  'Fundação', 'Estrutura', 'Alvenaria', 'Instalações', 'Acabamento', 'Entrega',
];

interface ProjectPhasesManagerProps {
  projectId: string;
}

export default function ProjectPhasesManager({ projectId }: ProjectPhasesManagerProps) {
  const { data: phases, isLoading } = useProjectPhases(projectId);
  const { data: allTasks } = useTasks();
  const createPhase = useCreateProjectPhase();
  const deletePhase = useDeleteProjectPhase();
  const { toast } = useToast();

  const [newName, setNewName] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [expandedPhase, setExpandedPhase] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!newName.trim()) return;
    try {
      await createPhase.mutateAsync({
        project_id: projectId,
        name: newName,
        start_date: newStart || null,
        end_date: newEnd || null,
        sort_order: (phases?.length || 0) + 1,
      });
      setNewName('');
      setNewStart('');
      setNewEnd('');
    } catch (e: any) {
      toast({ title: 'Erro ao criar etapa', description: e.message, variant: 'destructive' });
    }
  };

  const handleAddDefaults = async () => {
    try {
      for (let i = 0; i < defaultPhases.length; i++) {
        await createPhase.mutateAsync({
          project_id: projectId,
          name: defaultPhases[i],
          sort_order: (phases?.length || 0) + i + 1,
        });
      }
      toast({ title: 'Etapas padrão adicionadas!' });
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    }
  };

  const handleDelete = async (phaseId: string) => {
    try {
      await deletePhase.mutateAsync({ id: phaseId, project_id: projectId });
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    }
  };

  const getTasksForPhase = (phaseId: string) => {
    return (allTasks || []).filter((t: any) => t.phase_id === phaseId);
  };

  if (isLoading) {
    return <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-4">
      {phases && phases.length > 0 ? (
        <div className="space-y-2">
          {phases.map((phase: any) => {
            const phaseTasks = getTasksForPhase(phase.id);
            const doneTasks = phaseTasks.filter((t: any) => t.status === 'DONE').length;
            const totalTasks = phaseTasks.length;
            const isExpanded = expandedPhase === phase.id;

            return (
              <div key={phase.id} className="rounded-md border">
                <div
                  className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/30"
                  onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}
                >
                  {phaseTasks.length > 0 ? (
                    isExpanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  ) : (
                    <span className="w-3.5 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{phase.name}</p>
                    {(phase.start_date || phase.end_date) && (
                      <p className="text-[10px] text-muted-foreground">
                        {phase.start_date || '?'} → {phase.end_date || '?'}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {totalTasks > 0 && (
                      <Badge variant="outline" className="text-[10px]">
                        {doneTasks}/{totalTasks}
                      </Badge>
                    )}
                    <div className="w-20 flex items-center gap-1.5">
                      <Progress value={phase.progress_percent} className="h-1.5 flex-1" />
                      <span className="text-[10px] text-muted-foreground w-7 text-right">{phase.progress_percent}%</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={(e) => { e.stopPropagation(); handleDelete(phase.id); }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Expanded: show tasks linked to this phase */}
                {isExpanded && phaseTasks.length > 0 && (
                  <div className="border-t px-3 py-2 bg-muted/10 space-y-1">
                    {phaseTasks.map((task: any) => (
                      <div key={task.id} className="flex items-center gap-2 py-1 text-xs">
                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${task.status === 'DONE' ? 'bg-green-500' : task.status === 'BLOCKED' ? 'bg-red-500' : task.status === 'DOING' ? 'bg-blue-500' : 'bg-muted-foreground/40'}`} />
                        <span className={`flex-1 truncate ${task.status === 'DONE' ? 'line-through text-muted-foreground' : ''}`}>
                          {task.title}
                        </span>
                        <Badge variant="outline" className="text-[9px] h-4">{task.status}</Badge>
                        {task.due_date && (
                          <span className="text-[10px] text-muted-foreground">{new Date(task.due_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-4 space-y-3">
          <p className="text-sm text-muted-foreground">Nenhuma etapa cadastrada.</p>
          <Button variant="outline" size="sm" onClick={handleAddDefaults} disabled={createPhase.isPending}>
            {createPhase.isPending && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
            Adicionar etapas padrão
          </Button>
        </div>
      )}

      {/* Add new phase */}
      <div className="border-t pt-3 space-y-2">
        <Label className="text-xs">Nova etapa</Label>
        <div className="flex gap-2">
          <Input placeholder="Ex: Fundação" value={newName} onChange={e => setNewName(e.target.value)} className="flex-1" />
          <Input type="date" value={newStart} onChange={e => setNewStart(e.target.value)} className="w-32" />
          <Input type="date" value={newEnd} onChange={e => setNewEnd(e.target.value)} className="w-32" />
          <Button size="icon" onClick={handleAdd} disabled={createPhase.isPending || !newName.trim()}>
            {createPhase.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}