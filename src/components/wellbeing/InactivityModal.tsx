import { useState } from 'react';
import { AlertCircle, Play, Pause, CheckCircle, X, HelpCircle, MessageSquare } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { InactivityResponse, BlockerType } from '@/types';

interface InactivityModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeTaskTitle?: string;
  onRespond: (response: InactivityResponse, helpData?: HelpFormData) => void;
  onDismiss: () => void;
  onSuppressToday: () => void;
}

export interface HelpFormData {
  reason: string;
  blockerType: BlockerType;
  notifyManager: boolean;
}

export default function InactivityModal({
  open, onOpenChange, activeTaskTitle, onRespond, onDismiss, onSuppressToday,
}: InactivityModalProps) {
  const [showHelp, setShowHelp] = useState(false);
  const [suppressToday, setSuppressToday] = useState(false);
  const [helpReason, setHelpReason] = useState('');
  const [blockerType, setBlockerType] = useState<BlockerType>('other');
  const [notifyManager, setNotifyManager] = useState(true);

  const handleRespond = (response: InactivityResponse) => {
    if (suppressToday) onSuppressToday();
    onRespond(response);
    onOpenChange(false);
  };

  const handleHelpSubmit = () => {
    if (suppressToday) onSuppressToday();
    onRespond('help_request', { reason: helpReason, blockerType, notifyManager });
    setShowHelp(false);
    setHelpReason('');
    onOpenChange(false);
  };

  const handleDismiss = () => {
    if (suppressToday) onSuppressToday();
    onDismiss();
    onOpenChange(false);
  };

  const blockerOptions: { value: BlockerType; label: string }[] = [
    { value: 'dependency', label: 'Dependência' },
    { value: 'lack_of_info', label: 'Falta de info' },
    { value: 'priority', label: 'Prioridade' },
    { value: 'tool', label: 'Ferramenta' },
    { value: 'person', label: 'Pessoa' },
    { value: 'other', label: 'Outro' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <AlertCircle className="h-5 w-5 text-accent" />
            Tudo certo por aí?
          </DialogTitle>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Faz um tempo que você não interage com o Rito Flow.
            {activeTaskTitle && (
              <> Você ainda está na tarefa <span className="font-semibold text-foreground">"{activeTaskTitle}"</span>?</>
            )}
          </p>
        </DialogHeader>

        {!showHelp ? (
          <>
            <div className="space-y-2 py-1">
              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-3 px-4"
                onClick={() => handleRespond('continue')}
              >
                <Play className="h-4 w-4 text-status-doing shrink-0" />
                <div className="text-left">
                  <p className="text-sm font-medium">Continuo na tarefa</p>
                  <p className="text-[10px] text-muted-foreground">Ainda estou trabalhando nisso</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-3 px-4"
                onClick={() => handleRespond('pause')}
              >
                <Pause className="h-4 w-4 text-primary shrink-0" />
                <div className="text-left">
                  <p className="text-sm font-medium">Vou pausar</p>
                  <p className="text-[10px] text-muted-foreground">Pausar o rastreamento e/ou sessão de foco</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-3 px-4"
                onClick={() => handleRespond('forgot_close')}
              >
                <CheckCircle className="h-4 w-4 text-status-done shrink-0" />
                <div className="text-left">
                  <p className="text-sm font-medium">Esqueci de fechar</p>
                  <p className="text-[10px] text-muted-foreground">Marcar tarefa como concluída</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-3 px-4"
                onClick={() => handleRespond('not_in_task')}
              >
                <X className="h-4 w-4 text-muted-foreground shrink-0" />
                <div className="text-left">
                  <p className="text-sm font-medium">Não estou em tarefa agora</p>
                  <p className="text-[10px] text-muted-foreground">Parar rastreamento e limpar tarefa ativa</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-3 px-4 border-accent/30"
                onClick={() => setShowHelp(true)}
              >
                <HelpCircle className="h-4 w-4 text-accent shrink-0" />
                <div className="text-left">
                  <p className="text-sm font-medium">Pedir ajuda</p>
                  <p className="text-[10px] text-muted-foreground">Algo está te travando? Conte pra gente</p>
                </div>
              </Button>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch
                  id="suppress"
                  checked={suppressToday}
                  onCheckedChange={setSuppressToday}
                  className="scale-90"
                />
                <Label htmlFor="suppress" className="text-xs text-muted-foreground cursor-pointer">
                  Não mostrar novamente hoje
                </Label>
              </div>
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={handleDismiss}>
                Dispensar
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-4 py-1">
              <div className="space-y-2">
                <Label className="text-sm font-medium">O que está te travando?</Label>
                <Textarea
                  placeholder="Descreva brevemente o que está acontecendo..."
                  value={helpReason}
                  onChange={e => setHelpReason(e.target.value)}
                  maxLength={500}
                  rows={3}
                />
                <p className="text-[10px] text-muted-foreground text-right">{helpReason.length}/500</p>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Tipo de bloqueio</Label>
                <Select value={blockerType} onValueChange={(v) => setBlockerType(v as BlockerType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {blockerOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm">Notificar liderança</Label>
                  <p className="text-[10px] text-muted-foreground">Seu coordenador ou gerente</p>
                </div>
                <Switch checked={notifyManager} onCheckedChange={setNotifyManager} />
              </div>
            </div>

            <Separator />

            <div className="flex justify-between">
              <Button variant="ghost" size="sm" onClick={() => setShowHelp(false)}>
                Voltar
              </Button>
              <Button
                size="sm"
                onClick={handleHelpSubmit}
                disabled={!helpReason.trim()}
                className="gap-1"
              >
                <MessageSquare className="h-3 w-3" />
                Enviar pedido
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
