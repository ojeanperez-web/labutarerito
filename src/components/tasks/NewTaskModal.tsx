import { useState } from 'react';
import { Plus, X, Calendar, User, Target, Flag } from 'lucide-react';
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
import { mockUsers, mockProjects, mockCurrentUser } from '@/data/mock-data';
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
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [purpose, setPurpose] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [projectId, setProjectId] = useState(mockProjects[0]?.id || '');
  const [ownerId, setOwnerId] = useState(mockCurrentUser.id);

  // Apply template data when it changes
  const [lastTemplate, setLastTemplate] = useState<TaskTemplateData | null>(null);
  if (templateData && templateData !== lastTemplate) {
    setLastTemplate(templateData);
    setTitle(templateData.title || '');
    setDescription(templateData.description || '');
    setPurpose(templateData.purpose || '');
    setPriority(templateData.priority || 'medium');
  }

  const reset = () => {
    setTitle(''); setDescription(''); setPurpose('');
    setPriority('medium'); setDueDate(''); setProjectId(mockProjects[0]?.id || '');
    setOwnerId(mockCurrentUser.id);
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      toast({ title: 'Título obrigatório', variant: 'destructive' });
      return;
    }

    const newTask: Task = {
      id: `t-new-${Date.now()}`,
      org_id: 'org-1',
      squad_id: mockCurrentUser.squad_id || 'sq-1',
      project_id: projectId,
      created_by: mockCurrentUser.id,
      owner_id: ownerId,
      collaborator_ids: [],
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

  const collaborators = mockUsers.filter(u => u.role === 'COLLABORATOR' || u.role === 'COORDINATOR');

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
            <Input
              id="task-title"
              placeholder="O que precisa ser feito?"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={200}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="task-purpose" className="flex items-center gap-1">
              <Target className="h-3 w-3" /> Propósito
            </Label>
            <Input
              id="task-purpose"
              placeholder="Por que essa tarefa é importante?"
              value={purpose}
              onChange={e => setPurpose(e.target.value)}
              maxLength={500}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="task-desc">Descrição</Label>
            <Textarea
              id="task-desc"
              placeholder="Detalhes sobre o que fazer..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="min-h-[80px]"
              maxLength={1000}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Projeto</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {mockProjects.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><Flag className="h-3 w-3" /> Prioridade</Label>
              <Select value={priority} onValueChange={v => setPriority(v as TaskPriority)}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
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
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {collaborators.map(u => (
                    <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Prazo</Label>
              <Input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="h-9 text-sm"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={!title.trim()}>Criar Tarefa</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
