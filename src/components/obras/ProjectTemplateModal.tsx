import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Copy, Plus, Trash2, Layers } from 'lucide-react';
import { useProjectTemplates, useCreateProjectTemplate, useDeleteProjectTemplate, useCreateProject, useCreateProjectPhase, useCreateTask, useSquads } from '@/hooks/use-supabase-data';
import { wbsTemplates, type WBSNode } from '@/data/wbs-templates';
import { labutare2Dependencies } from '@/data/wbs-templates-labutare2';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import type { ProjectStatus } from '@/types';

const statusLabels: Record<string, string> = {
  PLANNING: 'Planejamento',
  MARKET_RESEARCH: 'Pesquisa de Mercado',
  FEASIBILITY_STUDY: 'Estudo de Viabilidade',
  MUNICIPAL_APPROVAL: 'Aprovação Municipal',
  STATE_APPROVAL: 'Aprovação Estadual',
  INCORPORATION: 'Incorporação',
  IN_PROGRESS: 'Em Obra',
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ProjectTemplateModal({ open, onOpenChange }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: templates = [], isLoading } = useProjectTemplates();
  const { data: squads = [] } = useSquads();
  const createTemplate = useCreateProjectTemplate();
  const deleteTemplate = useDeleteProjectTemplate();
  const createProject = useCreateProject();
  const createPhase = useCreateProjectPhase();
  const createTask = useCreateTask();

  const [mode, setMode] = useState<'list' | 'create' | 'use'>('list');
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  // Create form
  const [form, setForm] = useState({
    label: '', emoji: '🏗️', description: '',
    default_status: 'PLANNING',
    default_duration_days: '',
    wbs_template_id: '',
    squad_ids: [] as string[],
  });

  // Use form
  const [useForm, setUseForm] = useState({
    name: '', address: '', client_name: '',
    start_date: '', end_date: '', budget: '',
    importEAP: true, importSquads: true,
  });
  const [creating, setCreating] = useState(false);

  const resetCreate = () => setForm({ label: '', emoji: '🏗️', description: '', default_status: 'PLANNING', default_duration_days: '', wbs_template_id: '', squad_ids: [] });
  const resetUse = () => setUseForm({ name: '', address: '', client_name: '', start_date: '', end_date: '', budget: '', importEAP: true, importSquads: true });

  const handleCreateTemplate = async () => {
    if (!form.label.trim() || !user) return;
    try {
      const wbsTemplate = wbsTemplates.find(t => t.id === form.wbs_template_id);
      await createTemplate.mutateAsync({
        created_by: user.id,
        label: form.label.trim(),
        emoji: form.emoji,
        description: form.description.trim(),
        default_status: form.default_status,
        default_duration_days: form.default_duration_days ? Number(form.default_duration_days) : null,
        wbs_template_id: form.wbs_template_id || null,
        squad_ids: form.squad_ids,
        phases: wbsTemplate ? wbsTemplate.themes : [],
      });
      toast({ title: 'Template criado!' });
      resetCreate();
      setMode('list');
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    }
  };

  const handleUseTemplate = async () => {
    if (!useForm.name.trim() || !selectedTemplate) return;
    setCreating(true);
    try {
      // 1. Create project
      const endDate = useForm.end_date || (useForm.start_date && selectedTemplate.default_duration_days
        ? (() => { const d = new Date(useForm.start_date); d.setDate(d.getDate() + selectedTemplate.default_duration_days); return d.toISOString().split('T')[0]; })()
        : null);

      const project = await createProject.mutateAsync({
        name: useForm.name,
        address: useForm.address,
        client_name: useForm.client_name,
        start_date: useForm.start_date || null,
        end_date: endDate,
        budget: Number(useForm.budget) || 0,
        status: selectedTemplate.default_status as ProjectStatus,
        squad_id: useForm.importSquads && selectedTemplate.squad_ids?.length > 0 ? selectedTemplate.squad_ids[0] : null,
      });

      // 2. Import EAP phases + tasks + checklists following hierarchy
      if (useForm.importEAP && selectedTemplate.phases?.length > 0) {
        const phases = selectedTemplate.phases as WBSNode[];
        
        // Helper to get dot level
        const getDotLevel = (code: string) => code.split('.').length - 1;
        
        // Flatten all nodes recursively
        const flatNodes: { code: string; name: string; level: number }[] = [];
        const flatten = (nodes: WBSNode[]) => {
          for (const n of nodes) {
            flatNodes.push({ code: n.code, name: n.name, level: getDotLevel(n.code) });
            if (n.children) flatten(n.children);
          }
        };
        flatten(phases);

        // Check which level-0 nodes have children
        const level0HasChildren = new Set<string>();
        for (const n of flatNodes) {
          if (n.level >= 1) {
            level0HasChildren.add(n.code.split('.')[0]);
          }
        }

        const phaseMap = new Map<string, string>(); // code -> phase_id
        const taskMap = new Map<string, string>();   // code -> task_id
        const checklistMap = new Map<string, string>(); // code -> checklist_item_id

        for (const node of flatNodes) {
          if (node.level === 0) {
            // Integer = Phase
            const phase = await createPhase.mutateAsync({
              project_id: project.id,
              name: `${node.code} ${node.name}`,
              sort_order: phaseMap.size,
            });
            phaseMap.set(node.code, phase.id);

            // Phase without children → create single task
            if (!level0HasChildren.has(node.code)) {
              const newTask = await createTask.mutateAsync({
                title: `${node.code} ${node.name}`,
                project_id: project.id,
                phase_id: phase.id,
                status: 'BACKLOG',
                priority: 'medium',
                due_date: endDate,
              });
              taskMap.set(node.code, newTask.id);
            }
          } else if (node.level === 1) {
            // X.Y = Task linked to phase
            const parentPhaseCode = node.code.split('.')[0];
            const phaseId = phaseMap.get(parentPhaseCode);

            const newTask = await createTask.mutateAsync({
              title: `${node.code} ${node.name}`,
              project_id: project.id,
              phase_id: phaseId || null,
              status: 'BACKLOG',
              priority: 'medium',
              due_date: endDate,
            });
            taskMap.set(node.code, newTask.id);
          } else {
            // X.Y.Z+ = Checklist item on level-2 parent task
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
              
              if (checkItem) {
                checklistMap.set(node.code, checkItem.id);
              }
            }
          }
        }

        // Create dependencies
        // Check if this template has built-in dependencies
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
      }
        }
      }

      toast({ title: 'Projeto criado a partir do template!', description: `"${useForm.name}" criado com sucesso.` });
      resetUse();
      setMode('list');
      onOpenChange(false);
    } catch (e: any) {
      toast({ title: 'Erro ao criar projeto', description: e.message, variant: 'destructive' });
    } finally {
      setCreating(false);
    }
  };

  const toggleSquad = (id: string) => {
    setForm(f => ({
      ...f,
      squad_ids: f.squad_ids.includes(id) ? f.squad_ids.filter(s => s !== id) : [...f.squad_ids, id],
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] max-h-[85vh] overflow-y-auto">
        {mode === 'list' && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" /> Templates de Projeto
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2">
              {/* Built-in WBS templates */}
              {wbsTemplates.length > 0 && (
                <>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Templates Pré-definidos</p>
                  {wbsTemplates.map((wt) => {
                    const builtInTemplate = {
                      id: `builtin-${wt.id}`,
                      label: wt.label,
                      emoji: wt.emoji,
                      description: wt.description,
                      default_status: 'PLANNING',
                      phases: wt.themes,
                      squad_ids: [],
                      _builtin: true,
                    };
                    return (
                      <Card key={builtInTemplate.id} className="cursor-pointer hover:shadow-md transition-shadow">
                        <CardContent className="flex items-center gap-3 p-4">
                          <span className="text-2xl">{wt.emoji}</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm">{wt.label}</p>
                            {wt.description && <p className="text-xs text-muted-foreground truncate">{wt.description}</p>}
                            <div className="flex gap-1.5 mt-1">
                              <Badge variant="outline" className="text-[10px]">Planejamento</Badge>
                              <Badge variant="secondary" className="text-[10px]">{wt.themes.length} fases</Badge>
                            </div>
                          </div>
                          <Button size="sm" variant="outline" className="gap-1 shrink-0" onClick={() => { setSelectedTemplate(builtInTemplate); resetUse(); setMode('use'); }}>
                            <Copy className="h-3 w-3" /> Usar
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </>
              )}

              {/* DB templates */}
              {isLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
              ) : templates.length > 0 && (
                <>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-4">Templates Customizados</p>
                  {templates.map((t: any) => (
                    <Card key={t.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="flex items-center gap-3 p-4">
                        <span className="text-2xl">{t.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{t.label}</p>
                          {t.description && <p className="text-xs text-muted-foreground truncate">{t.description}</p>}
                          <div className="flex gap-1.5 mt-1">
                            <Badge variant="outline" className="text-[10px]">{statusLabels[t.default_status] || t.default_status}</Badge>
                            {t.phases?.length > 0 && <Badge variant="secondary" className="text-[10px]">{t.phases.length} fases</Badge>}
                            {t.squad_ids?.length > 0 && <Badge variant="secondary" className="text-[10px]">{t.squad_ids.length} time{t.squad_ids.length > 1 ? 's' : ''}</Badge>}
                          </div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button size="sm" variant="outline" className="gap-1" onClick={() => { setSelectedTemplate(t); resetUse(); setMode('use'); }}>
                            <Copy className="h-3 w-3" /> Usar
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={(e) => { e.stopPropagation(); deleteTemplate.mutate(t.id); }}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Fechar</Button>
              <Button className="gap-1" onClick={() => { resetCreate(); setMode('create'); }}>
                <Plus className="h-4 w-4" /> Criar Template
              </Button>
            </DialogFooter>
          </>
        )}

        {mode === 'create' && (
          <>
            <DialogHeader>
              <DialogTitle>Novo Template de Projeto</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-[60px_1fr] gap-3">
                <div className="space-y-1.5">
                  <Label>Emoji</Label>
                  <Input value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} className="text-center text-lg" maxLength={4} />
                </div>
                <div className="space-y-1.5">
                  <Label>Nome do template *</Label>
                  <Input placeholder="Ex: Incorporação Imobiliária" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} maxLength={100} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Descrição</Label>
                <Textarea placeholder="Breve descrição do tipo de projeto..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} maxLength={300} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Status inicial</Label>
                  <Select value={form.default_status} onValueChange={v => setForm(f => ({ ...f, default_status: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusLabels).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Duração padrão (dias)</Label>
                  <Input type="number" placeholder="Ex: 365" value={form.default_duration_days} onChange={e => setForm(f => ({ ...f, default_duration_days: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>EAP (Estrutura Analítica)</Label>
                <Select value={form.wbs_template_id} onValueChange={v => setForm(f => ({ ...f, wbs_template_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Selecione um template de EAP..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum</SelectItem>
                    {wbsTemplates.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.emoji} {t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {squads.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Times vinculados</Label>
                  <div className="flex flex-wrap gap-2">
                    {squads.map((s: any) => (
                      <Badge
                        key={s.id}
                        variant={form.squad_ids.includes(s.id) ? 'default' : 'outline'}
                        className="cursor-pointer"
                        onClick={() => toggleSquad(s.id)}
                      >
                        {s.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setMode('list')}>Voltar</Button>
              <Button onClick={handleCreateTemplate} disabled={!form.label.trim() || createTemplate.isPending}>
                {createTemplate.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Template
              </Button>
            </DialogFooter>
          </>
        )}

        {mode === 'use' && selectedTemplate && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <span className="text-xl">{selectedTemplate.emoji}</span>
                Criar projeto a partir de "{selectedTemplate.label}"
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>Nome do projeto *</Label>
                <Input placeholder="Ex: Residencial Aurora" value={useForm.name} onChange={e => setUseForm(f => ({ ...f, name: e.target.value }))} maxLength={200} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Endereço</Label>
                  <Input placeholder="Rua, número" value={useForm.address} onChange={e => setUseForm(f => ({ ...f, address: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Cliente</Label>
                  <Input placeholder="Nome do cliente" value={useForm.client_name} onChange={e => setUseForm(f => ({ ...f, client_name: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Início previsto</Label>
                  <Input type="date" value={useForm.start_date} onChange={e => setUseForm(f => ({ ...f, start_date: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Término previsto {selectedTemplate.default_duration_days && <span className="text-muted-foreground text-xs">(padrão: {selectedTemplate.default_duration_days} dias)</span>}</Label>
                  <Input type="date" value={useForm.end_date} onChange={e => setUseForm(f => ({ ...f, end_date: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Orçamento (R$)</Label>
                <Input type="number" placeholder="0" value={useForm.budget} onChange={e => setUseForm(f => ({ ...f, budget: e.target.value }))} />
              </div>

              <div className="space-y-2 rounded-lg border p-3 bg-muted/30">
                <p className="text-xs font-medium text-muted-foreground">O que importar do template:</p>
                {selectedTemplate.phases?.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={useForm.importEAP}
                      onCheckedChange={v => setUseForm(f => ({ ...f, importEAP: !!v }))}
                      id="import-eap"
                    />
                    <label htmlFor="import-eap" className="text-sm cursor-pointer">
                      EAP — {selectedTemplate.phases.length} fases com tarefas
                    </label>
                  </div>
                )}
                {selectedTemplate.squad_ids?.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={useForm.importSquads}
                      onCheckedChange={v => setUseForm(f => ({ ...f, importSquads: !!v }))}
                      id="import-squads"
                    />
                    <label htmlFor="import-squads" className="text-sm cursor-pointer">
                      Times vinculados — {selectedTemplate.squad_ids.length} time{selectedTemplate.squad_ids.length > 1 ? 's' : ''}
                    </label>
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setMode('list')}>Voltar</Button>
              <Button onClick={handleUseTemplate} disabled={!useForm.name.trim() || creating}>
                {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Criar Projeto
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
