import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Layers, Copy } from 'lucide-react';
import { useProjectTemplates, useCreateProjectPhase, useCreateTask } from '@/hooks/use-supabase-data';
import { wbsTemplates, type WBSNode } from '@/data/wbs-templates';
import { labutare2Dependencies } from '@/data/wbs-templates-labutare2';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectName: string;
  projectEndDate?: string | null;
}

export default function ImportTemplateToProjectModal({ open, onOpenChange, projectId, projectName, projectEndDate }: Props) {
  const { toast } = useToast();
  const { data: dbTemplates = [], isLoading } = useProjectTemplates();
  const createPhase = useCreateProjectPhase();
  const createTask = useCreateTask();

  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [importing, setImporting] = useState(false);
  const [clearExisting, setClearExisting] = useState(false);

  const handleImport = async () => {
    if (!selectedTemplate) return;
    setImporting(true);
    try {
      // Optionally clear existing phases/tasks
      if (clearExisting) {
        // Delete tasks first (they reference phases)
        await supabase.from('tasks').delete().eq('project_id', projectId);
        // Delete phases
        await supabase.from('project_phases').delete().eq('project_id', projectId);
      }

      const phases = selectedTemplate.phases as WBSNode[];
      if (!phases?.length) {
        toast({ title: 'Template sem fases', variant: 'destructive' });
        return;
      }

      const getDotLevel = (code: string) => code.split('.').length - 1;

      const flatNodes: { code: string; name: string; level: number }[] = [];
      const flatten = (nodes: WBSNode[]) => {
        for (const n of nodes) {
          if (n._removed) continue;
          flatNodes.push({ code: n.code, name: n.name, level: getDotLevel(n.code) });
          if (n.children) flatten(n.children);
        }
      };
      flatten(phases);

      const level0HasChildren = new Set<string>();
      for (const n of flatNodes) {
        if (n.level >= 1) level0HasChildren.add(n.code.split('.')[0]);
      }

      const phaseMap = new Map<string, string>();
      const taskMap = new Map<string, string>();
      const checklistMap = new Map<string, string>();

      for (const node of flatNodes) {
        if (node.level === 0) {
          const phase = await createPhase.mutateAsync({
            project_id: projectId,
            name: `${node.code} ${node.name}`,
            sort_order: phaseMap.size,
          });
          phaseMap.set(node.code, phase.id);

          if (!level0HasChildren.has(node.code)) {
            const newTask = await createTask.mutateAsync({
              title: `${node.code} ${node.name}`,
              project_id: projectId,
              phase_id: phase.id,
              status: 'BACKLOG',
              priority: 'medium',
              due_date: projectEndDate || null,
            });
            taskMap.set(node.code, newTask.id);
          }
        } else if (node.level === 1) {
          const parentPhaseCode = node.code.split('.')[0];
          const phaseId = phaseMap.get(parentPhaseCode);
          const newTask = await createTask.mutateAsync({
            title: `${node.code} ${node.name}`,
            project_id: projectId,
            phase_id: phaseId || null,
            status: 'BACKLOG',
            priority: 'medium',
            due_date: projectEndDate || null,
          });
          taskMap.set(node.code, newTask.id);
        } else {
          const parts = node.code.split('.');
          const parentTaskCode = `${parts[0]}.${parts[1]}`;
          const parentTaskId = taskMap.get(parentTaskCode);
          const parentCheckCode = parts.slice(0, -1).join('.');

          if (parentTaskId) {
            const parentCheckId = parts.length > 3 ? checklistMap.get(parentCheckCode) || null : null;
            const { data: checkItem } = await supabase.from('task_checklist_items').insert({
              task_id: parentTaskId,
              text: `${node.code} ${node.name}`,
              is_done: false,
              parent_id: parentCheckId,
              sort_order: checklistMap.size,
              wbs_code: node.code,
            } as any).select().single();

            if (checkItem) checklistMap.set(node.code, checkItem.id);
          }
        }
      }

      // Dependencies
      const builtinWbs = wbsTemplates.find(w => selectedTemplate.id === `builtin-${w.id}`);
      const deps = builtinWbs?.id === 'labutare-2' ? labutare2Dependencies : [];
      for (const dep of deps) {
        const fromTaskId = taskMap.get(dep.from);
        const toTaskId = taskMap.get(dep.to);
        if (fromTaskId && toTaskId) {
          try {
            await supabase.from('task_dependencies').insert({
              task_id: toTaskId,
              depends_on_task_id: fromTaskId,
            });
          } catch {}
        }
      }

      toast({ title: 'Template importado!', description: `Etapas e tarefas adicionadas a "${projectName}".` });
      setSelectedTemplate(null);
      onOpenChange(false);
    } catch (e: any) {
      toast({ title: 'Erro ao importar', description: e.message, variant: 'destructive' });
    } finally {
      setImporting(false);
    }
  };

  // Build list of all available templates
  const builtinTemplates = wbsTemplates.map(wt => ({
    id: `builtin-${wt.id}`,
    label: wt.label,
    emoji: wt.emoji,
    description: wt.description,
    phases: wt.themes,
    _builtin: true,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] max-h-[80vh] overflow-y-auto">
        {!selectedTemplate ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                Importar Template em "{projectName}"
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2">
              {builtinTemplates.length > 0 && (
                <>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Templates Pré-definidos</p>
                  {builtinTemplates.map(t => (
                    <Card key={t.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedTemplate(t)}>
                      <CardContent className="flex items-center gap-3 p-4">
                        <span className="text-2xl">{t.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{t.label}</p>
                          {t.description && <p className="text-xs text-muted-foreground truncate">{t.description}</p>}
                          <Badge variant="secondary" className="text-[10px] mt-1">{t.phases.length} fases</Badge>
                        </div>
                        <Copy className="h-4 w-4 text-muted-foreground" />
                      </CardContent>
                    </Card>
                  ))}
                </>
              )}

              {isLoading ? (
                <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
              ) : (dbTemplates as any[]).length > 0 && (
                <>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-4">Templates Customizados</p>
                  {(dbTemplates as any[]).map((t: any) => (
                    <Card key={t.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedTemplate(t)}>
                      <CardContent className="flex items-center gap-3 p-4">
                        <span className="text-2xl">{t.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{t.label}</p>
                          {t.description && <p className="text-xs text-muted-foreground truncate">{t.description}</p>}
                          {t.phases?.length > 0 && <Badge variant="secondary" className="text-[10px] mt-1">{t.phases.length} fases</Badge>}
                        </div>
                        <Copy className="h-4 w-4 text-muted-foreground" />
                      </CardContent>
                    </Card>
                  ))}
                </>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <span className="text-xl">{selectedTemplate.emoji}</span>
                Confirmar importação
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">
                Importar <strong>{selectedTemplate.label}</strong> com {selectedTemplate.phases?.length || 0} fases para <strong>{projectName}</strong>?
              </p>
              <div className="flex items-center gap-2 rounded-lg border p-3 bg-muted/30">
                <Checkbox
                  checked={clearExisting}
                  onCheckedChange={v => setClearExisting(!!v)}
                  id="clear-existing"
                />
                <label htmlFor="clear-existing" className="text-sm cursor-pointer">
                  Limpar etapas e tarefas existentes antes de importar
                </label>
              </div>
              {clearExisting && (
                <p className="text-xs text-destructive">⚠️ Isso removerá todas as etapas e tarefas atuais do projeto.</p>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedTemplate(null)}>Voltar</Button>
              <Button onClick={handleImport} disabled={importing}>
                {importing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Importar Template
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
