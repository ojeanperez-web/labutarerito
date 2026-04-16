import { useState } from 'react';
import { Plus, Calendar, User, Target, Flag, Users, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useProjects, useProfiles } from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import type { Task, TaskPriority, TaskStatus } from '@/types';

export interface TaskTemplateData {
  title?: string;
  description?: string;
  purpose?: string;
  priority?: TaskPriority;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskCreated: (task: Task) => void;
  defaultStatus?: TaskStatus;
  templateData?: TaskTemplateData | null;
}

export function NewTaskModal({ open, onOpenChange, onTaskCreated, defaultStatus = 'TODO', templateData }: Props) {
  const { profile } = useAuth();
  const { data: projects = [] } = useProjects();
  const { data: profiles = [] } = useProfiles();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [purpose, setPurpose] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [projectId, setProjectId] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [collaboratorIds, setCollaboratorIds] = useState<string[]>([]);

  // Apply template data when it changes
  const [lastTemplate, setLastTemplate] = useState<TaskTemplateData | null>(null);
  if (templateData && templateData !== lastTemplate) {
    setLastTemplate(templateData);
    setTitle(templateData.title || '');
    setDescription(templateData.description || '');
    setPurpose(templateData.purpose || '');
    setPriority(templateData.priority || 'medium');
  }

  // Set defaults when projects/profile load
  if (!projectId && projects.length > 0) setProjectId(projects[0].id);
  if (!ownerId && profile?.id) setOwnerId(profile.id);

  const reset = () => {
    setTitle(''); setDescription(''); setPurpose('');
    setPriority('medium'); setDueDate('');
    setProjectId(projects[0]?.id || '');
    setOwnerId(profile?.id || '');
    setCollaboratorIds([]);
  };

  const toggleCollaborator = (id: string) => {
    setCollaboratorIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const getInitials = (name: string) =>
    name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  const handleSubmit = () => {
    if (!title.trim()) {
      toast({ title: 'Título obrigatório', variant: 'destructive' });
      return;
    }
    if (!projectId) {
      toast({ title: 'Projeto obrigatório', description: 'Toda tarefa precisa estar vinculada a um projeto.', variant: 'destructive' });
      return;
    }
    if (!dueDate) {
      toast({ title: 'Prazo obrigatório', description: 'Toda tarefa precisa de um prazo definido.', variant: 'destructive' });
      return;
    }

    const newTask: Task = {
      id: `t-new-${Date.now()}`,
      org_id: 'org-1',
      squad_id: profile?.squad_id || '',
      project_id: projectId,
      created_by: profile?.id || '',
      owner_id: ownerId || profile?.id || '',
      collaborator_ids: collaboratorIds.filter(id => id !== ownerId),
      title: title.trim().slice(0, 200),
      description: description.trim().slice(0, 1000),
      purpose: purpose.trim().slice(0, 500),
      priority,
      status: defaultStatus,
      due_date: dueDate || null,
      estimate_minutes: null,
      actual_minutes: 0,
      first_progress_at: null,
      start_at: null,
      completed_at: null,
      reopened_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    onTaskCreated(newTask);
    reset();
    onOpenChange(false);
    toast({ title: 'Tarefa criada!', description: `"${newTask.title}"` });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" /> Nova Tarefa
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Título *</Label>
            <Input id="task-title" placeholder="O que precisa ser feito?" value={title} onChange={e => setTitle(e.target.value)} maxLength={200} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="task-purpose" className="flex items-center gap-1"><Target className="h-3 w-3" /> Propósito</Label>
            <Input id="task-purpose" placeholder="Por que essa tarefa é importante?" value={purpose} onChange={e => setPurpose(e.target.value)} maxLength={500} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="task-desc">Descrição</Label>
            <Textarea id="task-desc" placeholder="Detalhes sobre o que fazer..." value={description} onChange={e => setDescription(e.target.value)} className="min-h-[80px]" maxLength={1000} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Projeto *</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {projects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><Flag className="h-3 w-3" /> Prioridade</Label>
              <Select value={priority} onValueChange={v => setPriority(v as TaskPriority)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">○ Baixa</SelectItem>
                  <SelectItem value="medium">◑ Média</SelectItem>
                  <SelectItem value="high">● Alta</SelectItem>
                  <SelectItem value="critical">🔴 Crítica</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><User className="h-3 w-3" /> Responsável</Label>
              <Select value={ownerId} onValueChange={setOwnerId}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {profiles.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Prazo *</Label>
              <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className={`h-9 text-sm ${!dueDate ? 'border-destructive' : ''}`} required />
          </div>

          <div className="space-y-1.5">
            <Label className="flex items-center gap-1"><Users className="h-3 w-3" /> Colaboradores</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 w-full justify-start font-normal text-sm">
                  {collaboratorIds.length === 0 ? (
                    <span className="text-muted-foreground">Adicionar pessoas (opcional)</span>
                  ) : (
                    <span>{collaboratorIds.length} pessoa(s) selecionada(s)</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-72 p-1 max-h-64 overflow-auto" align="start">
                <div className="space-y-0.5">
                  {profiles.filter((p: any) => p.id !== ownerId).map((p: any) => {
                    const selected = collaboratorIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleCollaborator(p.id)}
                        className={`w-full text-left text-xs px-2 py-1.5 rounded hover:bg-muted flex items-center gap-2 ${selected ? 'bg-primary/10' : ''}`}
                      >
                        <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-semibold text-primary shrink-0">
                          {getInitials(p.name)}
                        </span>
                        <span className="flex-1">{p.name}</span>
                        {selected && <span className="text-primary">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>
            {collaboratorIds.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {collaboratorIds.map(id => {
                  const p = profiles.find((u: any) => u.id === id);
                  if (!p) return null;
                  return (
                    <Badge key={id} variant="secondary" className="text-[10px] gap-1 pr-1">
                      {p.name}
                      <button type="button" onClick={() => toggleCollaborator(id)} className="hover:text-destructive">
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={!title.trim() || !dueDate || !projectId}>Criar Tarefa</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
