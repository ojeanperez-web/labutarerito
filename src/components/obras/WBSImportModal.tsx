import { useState, useCallback, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useProjects, useCreateProjectPhase, useCreateTask, useWbsTemplates, useCreateWbsTemplate, useDeleteWbsTemplate, useSquads, useAddTaskSquad } from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import { Upload, Loader2, Trash2, ChevronRight, ChevronDown, FileUp, TreePine, LayoutTemplate, Image, Save, BookmarkPlus, Link2, Link2Off, ArrowRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { wbsTemplates, type WBSNode, labutare2Dependencies } from '@/data/wbs-templates';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// Dependency = { from: code (prerequisite), to: code (depends on) }
interface WBSDependency {
  from: string; // prerequisite code
  to: string;   // dependent code
}

interface WBSImportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preselectedProjectId?: string;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function TreeNode({ 
  node, depth = 0, onRemove, 
  linkingMode, linkingFrom, onLinkClick, dependencies, onRemoveDep,
  allNodes
}: { 
  node: WBSNode; depth?: number; onRemove: (code: string) => void;
  linkingMode?: boolean;
  linkingFrom?: string | null;
  onLinkClick?: (code: string) => void;
  dependencies?: WBSDependency[];
  onRemoveDep?: (from: string, to: string) => void;
  allNodes?: { code: string; name: string }[];
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.filter(c => !c._removed).length > 0;

  if (node._removed) return null;

  const isLinkSource = linkingFrom === node.code;
  const canBeTarget = linkingMode && linkingFrom && linkingFrom !== node.code;
  
  // Dependencies where this node is involved
  const depsFrom = (dependencies || []).filter(d => d.from === node.code);
  const depsTo = (dependencies || []).filter(d => d.to === node.code);

  const getNodeName = (code: string) => {
    const n = (allNodes || []).find(x => x.code === code);
    return n ? `${n.code} - ${n.name}` : code;
  };

  return (
    <div>
      <div
        className={`flex items-center gap-1.5 py-1 px-1 rounded group transition-colors ${
          isLinkSource ? 'bg-primary/10 ring-1 ring-primary/30' : 
          canBeTarget ? 'hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer' : 'hover:bg-muted/50'
        }`}
        style={{ paddingLeft: `${depth * 20 + 4}px` }}
        onClick={canBeTarget ? () => onLinkClick?.(node.code) : undefined}
      >
        {hasChildren ? (
          <button onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }} className="shrink-0 text-muted-foreground hover:text-foreground">
            {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </button>
        ) : (
          <span className="w-3.5 shrink-0" />
        )}
        <span className="text-xs font-mono text-muted-foreground shrink-0">{node.code}</span>
        <span className="text-sm flex-1 truncate">{node.name}</span>
        
        {/* Dependency badges */}
        {depsTo.length > 0 && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline" className="text-[9px] h-4 gap-0.5 shrink-0 cursor-help">
                  <ArrowRight className="h-2.5 w-2.5" /> {depsTo.length} pré
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-[250px]">
                <p className="text-xs font-medium mb-1">Pré-requisitos:</p>
                {depsTo.map(d => (
                  <div key={d.from} className="flex items-center gap-1 text-xs">
                    <span className="truncate">{getNodeName(d.from)}</span>
                    <button onClick={(e) => { e.stopPropagation(); onRemoveDep?.(d.from, d.to); }} className="text-destructive hover:text-destructive/80 shrink-0">
                      <Link2Off className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
        {depsFrom.length > 0 && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="text-[9px] h-4 gap-0.5 shrink-0 cursor-help">
                  {depsFrom.length} pós
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-[250px]">
                <p className="text-xs font-medium mb-1">Dependentes:</p>
                {depsFrom.map(d => (
                  <div key={d.to} className="flex items-center gap-1 text-xs">
                    <span className="truncate">{getNodeName(d.to)}</span>
                    <button onClick={(e) => { e.stopPropagation(); onRemoveDep?.(d.from, d.to); }} className="text-destructive hover:text-destructive/80 shrink-0">
                      <Link2Off className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        {/* Link button (only in linking mode as source selector) */}
        {linkingMode && !linkingFrom && (
          <button
            onClick={(e) => { e.stopPropagation(); onLinkClick?.(node.code); }}
            className="opacity-0 group-hover:opacity-100 text-blue-500 hover:text-blue-600 transition-opacity shrink-0"
            title="Definir como pré-requisito"
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>
        )}

        {!linkingMode && (
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(node.code); }}
            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {expanded && hasChildren && node.children!.map(child => (
        <TreeNode 
          key={child.code} node={child} depth={depth + 1} onRemove={onRemove}
          linkingMode={linkingMode} linkingFrom={linkingFrom} onLinkClick={onLinkClick}
          dependencies={dependencies} onRemoveDep={onRemoveDep} allNodes={allNodes}
        />
      ))}
    </div>
  );
}

function countNodes(nodes: WBSNode[]): number {
  return nodes.reduce((sum, n) => {
    if (n._removed) return sum;
    return sum + 1 + (n.children ? countNodes(n.children) : 0);
  }, 0);
}

function collectLeafTasks(nodes: WBSNode[], result: { code: string; name: string }[] = []): { code: string; name: string }[] {
  for (const n of nodes) {
    if (n._removed) continue;
    const activeChildren = n.children?.filter(c => !c._removed) || [];
    if (activeChildren.length === 0) {
      result.push({ code: n.code, name: n.name });
    } else {
      collectLeafTasks(activeChildren, result);
    }
  }
  return result;
}

function deepClone(nodes: WBSNode[]): WBSNode[] {
  return nodes.map(n => ({
    ...n,
    children: n.children ? deepClone(n.children) : undefined,
  }));
}

function stripRemoved(nodes: WBSNode[]): WBSNode[] {
  return nodes
    .filter(n => !n._removed)
    .map(n => ({
      code: n.code,
      name: n.name,
      children: n.children ? stripRemoved(n.children) : undefined,
    }));
}

export default function WBSImportModal({ open, onOpenChange, preselectedProjectId }: WBSImportModalProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const { data: projects } = useProjects();
  const { data: savedTemplates } = useWbsTemplates();
  const createPhase = useCreateProjectPhase();
  const createTask = useCreateTask();
  const createWbsTemplate = useCreateWbsTemplate();
  const deleteWbsTemplate = useDeleteWbsTemplate();
  const addTaskSquad = useAddTaskSquad();
  const { data: allSquads } = useSquads();

  const [images, setImages] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [wbs, setWbs] = useState<WBSNode[] | null>(null);
  const [projectId, setProjectId] = useState(preselectedProjectId || '');
  const [activeTab, setActiveTab] = useState<string>('templates');

  // Save as template state
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [saveLabel, setSaveLabel] = useState('');
  const [saveEmoji, setSaveEmoji] = useState('📋');
  const [saveDescription, setSaveDescription] = useState('');
  const [saving, setSaving] = useState(false);

  // Dependency linking state
  const [dependencies, setDependencies] = useState<WBSDependency[]>([]);
  const [linkingMode, setLinkingMode] = useState(false);
  const [linkingFrom, setLinkingFrom] = useState<string | null>(null);

  // Collect all flat nodes for name lookups
  const allFlatNodes = useMemo(() => {
    if (!wbs) return [];
    const result: { code: string; name: string }[] = [];
    const flatten = (nodes: WBSNode[]) => {
      for (const n of nodes) {
        if (n._removed) continue;
        result.push({ code: n.code, name: n.name });
        if (n.children) flatten(n.children);
      }
    };
    flatten(wbs);
    return result;
  }, [wbs]);

  const handleLinkClick = (code: string) => {
    if (!linkingFrom) {
      // First click: set source (prerequisite)
      setLinkingFrom(code);
    } else {
      // Second click: set target (dependent) and create link
      if (code === linkingFrom) {
        setLinkingFrom(null);
        return;
      }
      // Prevent duplicates
      const exists = dependencies.some(d => d.from === linkingFrom && d.to === code);
      if (!exists) {
        setDependencies(prev => [...prev, { from: linkingFrom!, to: code }]);
        toast({ title: 'Dependência criada', description: `${linkingFrom} → ${code}` });
      }
      setLinkingFrom(null);
    }
  };

  const handleRemoveDep = (from: string, to: string) => {
    setDependencies(prev => prev.filter(d => !(d.from === from && d.to === to)));
  };

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files) return;
    const newImages: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (!f.type.startsWith('image/')) continue;
      newImages.push(await fileToBase64(f));
    }
    setImages(prev => [...prev, ...newImages]);
  }, []);

  const handleAnalyze = async () => {
    if (images.length === 0) return;
    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('extract-wbs', {
        body: { images },
      });

      if (error) throw new Error(error.message || 'Erro ao analisar imagens');
      if (data?.error) throw new Error(data.error);

      setWbs(data.themes || []);
      toast({ title: `${countNodes(data.themes || [])} itens extraídos da EAP!` });
    } catch (e: any) {
      toast({ title: 'Erro na análise', description: e.message, variant: 'destructive' });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSelectTemplate = (templateId: string) => {
    const template = wbsTemplates.find(t => t.id === templateId);
    if (!template) return;
    setWbs(deepClone(template.themes));
    // Auto-load dependencies for Labutare 2
    if (templateId === 'labutare-2' && labutare2Dependencies) {
      setDependencies(labutare2Dependencies.map(d => ({ from: d.from, to: d.to })));
    }
    toast({ title: `Template "${template.label}" carregado com ${countNodes(template.themes)} itens.` });
  };

  const handleSelectSavedTemplate = (template: any) => {
    setWbs(deepClone(template.themes));
    toast({ title: `Template "${template.label}" carregado com ${countNodes(template.themes)} itens.` });
  };

  const handleRemoveNode = (code: string) => {
    if (!wbs) return;
    const markRemoved = (nodes: WBSNode[]): WBSNode[] =>
      nodes.map(n => n.code === code ? { ...n, _removed: true } : { ...n, children: n.children ? markRemoved(n.children) : undefined });
    setWbs(markRemoved(wbs));
  };

  const handleSaveAsTemplate = async () => {
    if (!wbs || !user || !saveLabel.trim()) return;
    setSaving(true);
    try {
      await createWbsTemplate.mutateAsync({
        label: saveLabel.trim(),
        emoji: saveEmoji || '📋',
        description: saveDescription.trim(),
        themes: stripRemoved(wbs),
        created_by: user.id,
      });
      toast({ title: 'Template salvo com sucesso!' });
      setShowSaveForm(false);
      setSaveLabel('');
      setSaveDescription('');
    } catch (e: any) {
      toast({ title: 'Erro ao salvar template', description: e.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSavedTemplate = async (id: string) => {
    try {
      await deleteWbsTemplate.mutateAsync(id);
      toast({ title: 'Template removido.' });
    } catch (e: any) {
      toast({ title: 'Erro ao remover', description: e.message, variant: 'destructive' });
    }
  };

  const handleImport = async () => {
    if (!wbs || !projectId) {
      toast({ title: 'Selecione um projeto antes de importar.', variant: 'destructive' });
      return;
    }
    setImporting(true);
    try {
      // Get project's squad and its members for auto-assignment
      const project = (projects as any[] || []).find(p => p.id === projectId);
      const projectSquadId = project?.squad_id;

      // Fetch squad members and their roles for auto-assignment
      let coordinatorProfileId: string | null = null;
      let collaboratorProfileIds: string[] = [];

      if (projectSquadId) {
        const { data: members } = await supabase
          .from('squad_members')
          .select('user_id')
          .eq('squad_id', projectSquadId);

        if (members && members.length > 0) {
          const memberUserIds = members.map(m => m.user_id);
          const { data: memberProfiles } = await supabase
            .from('profiles')
            .select('id, user_id')
            .in('user_id', memberUserIds);

          const { data: memberRoles } = await supabase
            .from('user_roles')
            .select('user_id, role')
            .in('user_id', memberUserIds);

          const rolesMap = new Map((memberRoles || []).map(r => [r.user_id, r.role]));
          const profilesMap = new Map((memberProfiles || []).map(p => [p.user_id, p.id]));

          for (const uid of memberUserIds) {
            const role = rolesMap.get(uid);
            const profileId = profilesMap.get(uid);
            if (!profileId) continue;
            if (role === 'COORDINATOR' && !coordinatorProfileId) {
              coordinatorProfileId = profileId;
            } else if (role === 'COLLABORATOR') {
              collaboratorProfileIds.push(profileId);
            }
          }
        }
      }

      const squadNameMap = new Map(
        (allSquads as any[] || []).map((s: any) => [s.name.toLowerCase(), s.id])
      );

      // ── NEW EAP MAPPING LOGIC ──
      // Level 1 (no dot) → Phase
      // Level 2 (one dot, e.g. 4.1) → Task linked to phase
      // Level 3+ (two+ dots, e.g. 6.1.1) → Checklist item on level-2 task
      
      const activeNodes = wbs.filter(n => !n._removed);
      const phaseMap = new Map<string, string>(); // code -> phase_id
      const taskMap = new Map<string, string>();   // code -> task_id
      const checklistMap = new Map<string, string>(); // code -> checklist_item_id
      let phasesCreated = 0;
      let tasksCreated = 0;
      let checklistsCreated = 0;

      // Helper to get dot level
      const getDotLevel = (code: string) => code.split('.').length - 1;

      // Flatten all active nodes recursively
      const flatNodes: { code: string; name: string; level: number }[] = [];
      const flatten = (nodes: WBSNode[]) => {
        for (const n of nodes) {
          if (n._removed) continue;
          flatNodes.push({ code: n.code, name: n.name, level: getDotLevel(n.code) });
          if (n.children) flatten(n.children);
        }
      };
      flatten(wbs);

      // Check which level-0 nodes have children
      const level0HasChildren = new Set<string>();
      for (const n of flatNodes) {
        if (n.level >= 1) {
          const parentCode = n.code.split('.')[0];
          level0HasChildren.add(parentCode);
        }
      }

      // Process all nodes in order
      for (const node of flatNodes) {
        if (node.level === 0) {
          // Level 1 → Create Phase
          const phase = await createPhase.mutateAsync({
            project_id: projectId,
            name: `${node.code} - ${node.name}`,
            sort_order: phasesCreated,
          });
          phaseMap.set(node.code, phase.id);
          phasesCreated++;

          // If this phase has no sub-items, create a single task
          if (!level0HasChildren.has(node.code)) {
            const taskData: Record<string, any> = {
              title: `${node.code} - ${node.name}`,
              project_id: projectId,
              phase_id: phase.id,
              status: 'BACKLOG' as const,
              priority: 'medium' as const,
              squad_id: projectSquadId || null,
            };
            if (coordinatorProfileId) taskData.owner_id = coordinatorProfileId;
            if (collaboratorProfileIds.length > 0) taskData.collaborator_ids = collaboratorProfileIds;
            
            const newTask = await createTask.mutateAsync(taskData);
            taskMap.set(node.code, newTask.id);
            tasksCreated++;

            if (newTask?.id && projectSquadId) {
              try { await addTaskSquad.mutateAsync({ task_id: newTask.id, squad_id: projectSquadId }); } catch {}
            }
          }
        } else if (node.level === 1) {
          // Level 2 (X.Y) → Create Task linked to phase
          const parentPhaseCode = node.code.split('.')[0];
          const phaseId = phaseMap.get(parentPhaseCode);

          const taskData: Record<string, any> = {
            title: `${node.code} - ${node.name}`,
            project_id: projectId,
            phase_id: phaseId || null,
            status: 'BACKLOG' as const,
            priority: 'medium' as const,
            squad_id: projectSquadId || null,
          };
          if (coordinatorProfileId) taskData.owner_id = coordinatorProfileId;
          if (collaboratorProfileIds.length > 0) taskData.collaborator_ids = collaboratorProfileIds;

          const newTask = await createTask.mutateAsync(taskData);
          taskMap.set(node.code, newTask.id);
          tasksCreated++;

          // Auto-link squads
          if (newTask?.id) {
            const taskNameLower = node.name.toLowerCase();
            for (const [squadName, squadId] of squadNameMap) {
              if (taskNameLower.includes(squadName) || squadName.includes(taskNameLower)) {
                try { await addTaskSquad.mutateAsync({ task_id: newTask.id, squad_id: squadId }); } catch {}
              }
            }
            if (projectSquadId) {
              try { await addTaskSquad.mutateAsync({ task_id: newTask.id, squad_id: projectSquadId }); } catch {}
            }
          }
        } else {
          // Level 3+ (X.Y.Z...) → Create Checklist item on level-2 parent task
          // with parent_id pointing to the checklist item of the parent code
          const parts = node.code.split('.');
          const parentTaskCode = `${parts[0]}.${parts[1]}`;
          const parentTaskId = taskMap.get(parentTaskCode);
          const parentCheckCode = parts.slice(0, -1).join('.');

          if (parentTaskId) {
            // Find parent checklist item id (if level 4+)
            const parentCheckId = parts.length > 3 ? checklistMap.get(parentCheckCode) || null : null;
            
            const { data: checkItem } = await supabase.from('task_checklist_items').insert({
              task_id: parentTaskId,
              text: `${node.code} - ${node.name}`,
              is_done: false,
              parent_id: parentCheckId,
              sort_order: checklistsCreated,
              wbs_code: node.code,
            } as any).select().single();
            
            if (checkItem) {
              checklistMap.set(node.code, checkItem.id);
            }
            checklistsCreated++;
          }
        }
      }

      // ── Create task_dependencies from user-defined links ──
      let depsCreated = 0;
      for (const dep of dependencies) {
        const fromTaskId = taskMap.get(dep.from);
        const toTaskId = taskMap.get(dep.to);
        if (fromTaskId && toTaskId) {
          try {
            await supabase.from('task_dependencies').insert({
              task_id: toTaskId,
              depends_on_task_id: fromTaskId,
            });
            depsCreated++;
          } catch {}
        }
      }

      toast({ 
        title: `Importação concluída!`, 
        description: `${phasesCreated} etapas, ${tasksCreated} tarefas, ${checklistsCreated} checklists e ${depsCreated} dependências criados.` 
      });
      onOpenChange(false);
      setWbs(null);
      setImages([]);
      setDependencies([]);
      setLinkingMode(false);
      setLinkingFrom(null);
    } catch (e: any) {
      toast({ title: 'Erro ao importar', description: e.message, variant: 'destructive' });
    } finally {
      setImporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TreePine className="h-5 w-5 text-primary" />
            Importar EAP / WBS
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Source selection (templates vs image) */}
          {!wbs && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="templates" className="gap-1.5">
                  <LayoutTemplate className="h-4 w-4" />
                  Templates
                </TabsTrigger>
                <TabsTrigger value="image" className="gap-1.5">
                  <Image className="h-4 w-4" />
                  Analisar Imagem
                </TabsTrigger>
              </TabsList>

              <TabsContent value="templates" className="flex-1 overflow-hidden flex flex-col mt-3">
                <p className="text-sm text-muted-foreground mb-3">
                  Escolha um modelo de EAP pronto por tipo de obra:
                </p>
                <ScrollArea className="flex-1 min-h-0 max-h-[400px]">
                  <div className="grid gap-2 pr-3">
                    {/* Saved custom templates */}
                    {savedTemplates && savedTemplates.length > 0 && (
                      <>
                        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-1 mb-1">
                          Seus Templates
                        </div>
                        {savedTemplates.map((t: any) => (
                          <div key={t.id} className="flex items-start gap-3 p-3 rounded-lg border text-left hover:border-primary/50 hover:bg-muted/30 transition-colors group">
                            <button
                              onClick={() => handleSelectSavedTemplate(t)}
                              className="flex items-start gap-3 flex-1 text-left min-w-0"
                            >
                              <span className="text-2xl shrink-0">{t.emoji}</span>
                              <div className="min-w-0 flex-1">
                                <div className="font-medium text-sm group-hover:text-primary transition-colors">
                                  {t.label}
                                </div>
                                {t.description && (
                                  <div className="text-xs text-muted-foreground mt-0.5">
                                    {t.description}
                                  </div>
                                )}
                                <div className="text-xs text-muted-foreground mt-1">
                                  {countNodes(t.themes)} itens · {(t.themes as WBSNode[]).length} fases
                                </div>
                              </div>
                            </button>
                            <button
                              onClick={() => handleDeleteSavedTemplate(t.id)}
                              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity shrink-0 mt-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-3 mb-1">
                          Templates Padrão
                        </div>
                      </>
                    )}

                    {/* Built-in templates */}
                    {wbsTemplates.map(t => (
                      <button
                        key={t.id}
                        onClick={() => handleSelectTemplate(t.id)}
                        className="flex items-start gap-3 p-3 rounded-lg border text-left hover:border-primary/50 hover:bg-muted/30 transition-colors group"
                      >
                        <span className="text-2xl shrink-0">{t.emoji}</span>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-sm group-hover:text-primary transition-colors">
                            {t.label}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {t.description}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {countNodes(t.themes)} itens · {t.themes.length} fases
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="image" className="flex-1 flex flex-col mt-3 space-y-3">
                <div
                  className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
                  onDrop={e => { e.preventDefault(); e.stopPropagation(); handleFiles(e.dataTransfer.files); }}
                  onClick={() => document.getElementById('wbs-file-input')?.click()}
                >
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Arraste imagens da EAP aqui ou clique para selecionar
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Suporta múltiplas imagens (PNG, JPG)
                  </p>
                  <input
                    id="wbs-file-input"
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={e => handleFiles(e.target.files)}
                  />
                </div>

                {images.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {images.map((img, i) => (
                      <div key={i} className="relative group">
                        <img src={img} alt={`EAP ${i + 1}`} className="h-20 w-20 rounded border object-cover" />
                        <button
                          className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full h-4 w-4 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                        >×</button>
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  className="w-full gap-2"
                  onClick={handleAnalyze}
                  disabled={images.length === 0 || analyzing}
                >
                  {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
                  {analyzing ? 'Analisando com IA...' : `Analisar ${images.length} imagem(ns)`}
                </Button>
              </TabsContent>
            </Tabs>
          )}

          {/* Preview & Import */}
          {wbs && (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">
                  {countNodes(wbs)} itens · {dependencies.length} dependência{dependencies.length !== 1 ? 's' : ''}
                </p>
                <div className="flex gap-1.5">
                  <Button
                    variant={linkingMode ? 'default' : 'outline'}
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={() => { setLinkingMode(!linkingMode); setLinkingFrom(null); }}
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    {linkingMode ? (linkingFrom ? 'Clique no dependente...' : 'Clique no pré-requisito...') : 'Vincular'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => { setWbs(null); setImages([]); setShowSaveForm(false); setDependencies([]); setLinkingMode(false); setLinkingFrom(null); }}>
                    Recomeçar
                  </Button>
                </div>
              </div>

              {linkingMode && (
                <div className="text-xs bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 rounded-md px-3 py-2">
                  {!linkingFrom 
                    ? '1️⃣ Clique no item que é pré-requisito (deve ser feito primeiro)' 
                    : `2️⃣ Agora clique no item que depende de "${linkingFrom}"`}
                  {linkingFrom && (
                    <Button variant="ghost" size="sm" className="ml-2 h-5 text-xs px-1" onClick={() => setLinkingFrom(null)}>Cancelar</Button>
                  )}
                </div>
              )}

              <ScrollArea className="flex-1 border rounded-lg p-2 min-h-[200px] max-h-[400px]">
                {wbs.map(theme => (
                  <TreeNode 
                    key={theme.code} node={theme} onRemove={handleRemoveNode}
                    linkingMode={linkingMode} linkingFrom={linkingFrom} 
                    onLinkClick={handleLinkClick}
                    dependencies={dependencies} onRemoveDep={handleRemoveDep}
                    allNodes={allFlatNodes}
                  />
                ))}
              </ScrollArea>

              {/* Save as template */}
              {!showSaveForm ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 self-start"
                  onClick={() => setShowSaveForm(true)}
                >
                  <BookmarkPlus className="h-4 w-4" />
                  Salvar como Template
                </Button>
              ) : (
                <div className="border rounded-lg p-3 space-y-2 bg-muted/30">
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Emoji"
                      value={saveEmoji}
                      onChange={e => setSaveEmoji(e.target.value)}
                      className="w-16 text-center"
                      maxLength={2}
                    />
                    <Input
                      placeholder="Nome do template *"
                      value={saveLabel}
                      onChange={e => setSaveLabel(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                  <Input
                    placeholder="Descrição (opcional)"
                    value={saveDescription}
                    onChange={e => setSaveDescription(e.target.value)}
                  />
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => setShowSaveForm(false)}>
                      Cancelar
                    </Button>
                    <Button
                      size="sm"
                      className="gap-1.5"
                      onClick={handleSaveAsTemplate}
                      disabled={saving || !saveLabel.trim()}
                    >
                      {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                      Salvar
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Projeto destino</Label>
                <Select value={projectId} onValueChange={setProjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o projeto..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(projects as any[] || []).map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                className="w-full gap-2"
                onClick={handleImport}
                disabled={importing || !projectId}
              >
                {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <TreePine className="h-4 w-4" />}
                {importing ? 'Importando...' : 'Importar para Projeto'}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
