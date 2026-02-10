import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Plus, Trash2, Loader2, Pencil } from 'lucide-react';
import { useProjectPhases, useCreateProjectPhase, useUpdateProjectPhase, useDeleteProjectPhase } from '@/hooks/use-supabase-data';
import { useToast } from '@/hooks/use-toast';

const defaultPhases = [
  'Fundação', 'Estrutura', 'Alvenaria', 'Instalações', 'Acabamento', 'Entrega',
];

interface ProjectPhasesManagerProps {
  projectId: string;
}

export default function ProjectPhasesManager({ projectId }: ProjectPhasesManagerProps) {
  const { data: phases, isLoading } = useProjectPhases(projectId);
  const createPhase = useCreateProjectPhase();
  const updatePhase = useUpdateProjectPhase();
  const deletePhase = useDeleteProjectPhase();
  const { toast } = useToast();

  const [newName, setNewName] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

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

  const handleProgressChange = async (phaseId: string, val: number[]) => {
    try {
      await updatePhase.mutateAsync({ id: phaseId, progress_percent: val[0] });
    } catch { }
  };

  const handleDelete = async (phaseId: string) => {
    try {
      await deletePhase.mutateAsync({ id: phaseId, project_id: projectId });
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-4">
      {/* Existing phases */}
      {phases && phases.length > 0 ? (
        <div className="space-y-2">
          {phases.map((phase: any) => (
            <div key={phase.id} className="flex items-center gap-3 rounded-md border p-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{phase.name}</p>
                {(phase.start_date || phase.end_date) && (
                  <p className="text-[10px] text-muted-foreground">
                    {phase.start_date || '?'} → {phase.end_date || '?'}
                  </p>
                )}
              </div>
              <div className="w-28 shrink-0">
                {editingId === phase.id ? (
                  <Slider
                    defaultValue={[phase.progress_percent]}
                    max={100}
                    step={5}
                    onValueCommit={(val) => { handleProgressChange(phase.id, val); setEditingId(null); }}
                  />
                ) : (
                  <div className="flex items-center gap-1.5">
                    <Progress value={phase.progress_percent} className="h-1.5 flex-1" />
                    <span className="text-[10px] text-muted-foreground w-7 text-right">{phase.progress_percent}%</span>
                    <button onClick={() => setEditingId(phase.id)} className="text-muted-foreground hover:text-primary">
                      <Pencil className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(phase.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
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
