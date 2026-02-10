import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import type { Task, BlockerType } from '@/types';

const blockerLabels: Record<BlockerType, string> = {
  dependency: '🔗 Dependência de outra tarefa',
  lack_of_info: '❓ Falta de informação',
  priority: '📊 Conflito de prioridade',
  tool: '🛠️ Problema com ferramenta',
  person: '👤 Aguardando pessoa',
  other: '📝 Outro',
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tasks: Task[];
  onBlock: (taskId: string, blockerType: BlockerType, reason: string) => void;
}

export function QuickBlockerModal({ open, onOpenChange, tasks, onBlock }: Props) {
  const [taskId, setTaskId] = useState('');
  const [blockerType, setBlockerType] = useState<BlockerType>('other');
  const [reason, setReason] = useState('');

  const blockableTasks = tasks.filter(t => t.status !== 'DONE' && t.status !== 'BLOCKED');

  const reset = () => {
    setTaskId('');
    setBlockerType('other');
    setReason('');
  };

  const handleSubmit = () => {
    if (!taskId) {
      toast({ title: 'Selecione uma tarefa', variant: 'destructive' });
      return;
    }
    if (!reason.trim()) {
      toast({ title: 'Descreva o motivo do bloqueio', variant: 'destructive' });
      return;
    }
    onBlock(taskId, blockerType, reason.trim());
    reset();
    onOpenChange(false);
    toast({ title: 'Bloqueio registrado', description: 'A tarefa foi movida para Bloqueado.' });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-4 w-4" /> Registrar Bloqueio
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Tarefa *</Label>
            <Select value={taskId} onValueChange={setTaskId}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Selecione a tarefa bloqueada" />
              </SelectTrigger>
              <SelectContent>
                {blockableTasks.map(t => (
                  <SelectItem key={t.id} value={t.id} className="text-sm">
                    {t.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Tipo de bloqueio</Label>
            <Select value={blockerType} onValueChange={v => setBlockerType(v as BlockerType)}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(blockerLabels) as [BlockerType, string][]).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="text-sm">{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Motivo *</Label>
            <Textarea
              placeholder="Descreva o que está impedindo o progresso..."
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="min-h-[80px]"
              maxLength={500}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button variant="destructive" onClick={handleSubmit} disabled={!taskId || !reason.trim()}>
            Registrar Bloqueio
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
