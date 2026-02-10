import { useState } from 'react';
import { Sun, Sparkles, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const blockerTags = [
  'Reuniões', 'Interrupções', 'Falta de info', 'Dependência',
  'Cansaço', 'Ferramentas', 'Prioridades', 'Outro',
];

function ScoreSelector({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">{label}</p>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`flex-1 h-10 rounded-lg text-sm font-semibold transition-all ${
              value === n
                ? 'bg-primary text-primary-foreground shadow-sm scale-105'
                : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground px-1">
        <span>Não muito bem</span>
        <span>Ótimo</span>
      </div>
    </div>
  );
}

interface CheckinData {
  mood: number;
  energy: number;
  focus: number;
  humor: number;
  blockers: string[];
  honorGoal: string;
}

interface CheckinModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CheckinData) => void;
}

export default function CheckinModal({ open, onOpenChange, onSubmit }: CheckinModalProps) {
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [focus, setFocus] = useState(3);
  const [humor, setHumor] = useState(3);
  const [blockers, setBlockers] = useState<string[]>([]);
  const [honorGoal, setHonorGoal] = useState('');

  const toggleBlocker = (tag: string) => {
    setBlockers(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const handleSubmit = () => {
    onSubmit({ mood, energy, focus, humor, blockers, honorGoal });
    // Reset
    setStep(0);
    setMood(3);
    setEnergy(3);
    setFocus(3);
    setHumor(3);
    setBlockers([]);
    setHonorGoal('');
  };

  const totalSteps = 4;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <Sun className="h-5 w-5 text-primary" />
            Abrir meu Rito
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            Leva menos de 60 segundos. Só pra você. 💙
          </p>
        </DialogHeader>

        {/* Progress dots */}
        <div className="flex gap-1.5 justify-center">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i <= step ? 'w-6 bg-primary' : 'w-1.5 bg-muted'
              }`}
            />
          ))}
        </div>

        <div className="py-2">
          {step === 0 && (
            <ScoreSelector value={mood} onChange={setMood} label="Como você está chegando hoje?" />
          )}

          {step === 1 && (
            <div className="space-y-4">
              <ScoreSelector value={energy} onChange={setEnergy} label="Energia" />
              <ScoreSelector value={focus} onChange={setFocus} label="Foco" />
              <ScoreSelector value={humor} onChange={setHumor} label="Humor" />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className="text-sm font-medium">O que pode te atrapalhar hoje?</p>
              <div className="flex flex-wrap gap-2">
                {blockerTags.map(tag => (
                  <Badge
                    key={tag}
                    variant={blockers.includes(tag) ? 'default' : 'outline'}
                    className="cursor-pointer transition-all hover:scale-105"
                    onClick={() => toggleBlocker(tag)}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground">Selecione quantas quiser, ou nenhuma.</p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <p className="text-sm font-medium">Meta de honra do dia</p>
              <p className="text-xs text-muted-foreground">Uma coisa que, se você fizer, o dia já valeu.</p>
              <Input
                placeholder="Ex: Finalizar o wireframe do login"
                value={honorGoal}
                onChange={e => setHonorGoal(e.target.value)}
                maxLength={120}
              />
              <p className="text-[10px] text-muted-foreground text-right">{honorGoal.length}/120</p>
            </div>
          )}
        </div>

        <Separator />

        <div className="flex justify-between">
          {step > 0 ? (
            <Button variant="ghost" size="sm" onClick={() => setStep(s => s - 1)}>
              Voltar
            </Button>
          ) : (
            <div />
          )}
          {step < totalSteps - 1 ? (
            <Button size="sm" onClick={() => setStep(s => s + 1)}>
              Próximo
            </Button>
          ) : (
            <Button size="sm" onClick={handleSubmit} className="gap-1">
              <Sparkles className="h-3 w-3" />
              Começar o dia
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
