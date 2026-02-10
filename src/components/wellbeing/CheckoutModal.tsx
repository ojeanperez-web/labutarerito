import { useState } from 'react';
import { Moon, Heart, Shield } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useNavigate } from 'react-router-dom';

const weightTags = [
  'Reuniões longas', 'Interrupções', 'Pressão', 'Retrabalho',
  'Falta de foco', 'Problemas pessoais', 'Cansaço', 'Outro',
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
                ? 'bg-secondary text-secondary-foreground shadow-sm scale-105'
                : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground px-1">
        <span>Difícil</span>
        <span>Excelente</span>
      </div>
    </div>
  );
}

interface CheckoutData {
  dayScore: number;
  weightedTags: string[];
  proudMoment: string;
  wantsNR1: boolean;
}

interface CheckoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CheckoutData) => void;
}

export default function CheckoutModal({ open, onOpenChange, onSubmit }: CheckoutModalProps) {
  const [step, setStep] = useState(0);
  const [dayScore, setDayScore] = useState(3);
  const [weightedTags, setWeightedTags] = useState<string[]>([]);
  const [proudMoment, setProudMoment] = useState('');
  const [wantsNR1, setWantsNR1] = useState(false);
  const navigate = useNavigate();

  const toggleTag = (tag: string) => {
    setWeightedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const handleSubmit = () => {
    onSubmit({ dayScore, weightedTags, proudMoment, wantsNR1 });
    if (wantsNR1) {
      navigate('/nr1');
    }
    // Reset
    setStep(0);
    setDayScore(3);
    setWeightedTags([]);
    setProudMoment('');
    setWantsNR1(false);
  };

  const totalSteps = 4;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <Moon className="h-5 w-5 text-secondary" />
            Fechar meu Rito
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            Momento de encerrar com consciência. Só pra você. 🌙
          </p>
        </DialogHeader>

        {/* Progress dots */}
        <div className="flex gap-1.5 justify-center">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i <= step ? 'w-6 bg-secondary' : 'w-1.5 bg-muted'
              }`}
            />
          ))}
        </div>

        <div className="py-2">
          {step === 0 && (
            <ScoreSelector value={dayScore} onChange={setDayScore} label="Como foi o dia de verdade?" />
          )}

          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-medium">O que pesou?</p>
              <div className="flex flex-wrap gap-2">
                {weightTags.map(tag => (
                  <Badge
                    key={tag}
                    variant={weightedTags.includes(tag) ? 'default' : 'outline'}
                    className="cursor-pointer transition-all hover:scale-105"
                    onClick={() => toggleTag(tag)}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground">Selecione o que fez sentido hoje.</p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className="text-sm font-medium flex items-center gap-1.5">
                <Heart className="h-3.5 w-3.5 text-destructive" />
                O que deu orgulho?
              </p>
              <p className="text-xs text-muted-foreground">Uma conquista, por menor que seja.</p>
              <Input
                placeholder="Ex: Ajudei a Elena com o bloqueio"
                value={proudMoment}
                onChange={e => setProudMoment(e.target.value)}
                maxLength={120}
              />
              <p className="text-[10px] text-muted-foreground text-right">{proudMoment.length}/120</p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-sm font-medium">Quer registrar algo importante?</p>
              <p className="text-xs text-muted-foreground">
                Se algo te incomodou ou precisa de atenção da empresa, você pode registrar pelo canal NR-1 — com anonimato, se preferir.
              </p>
              <div className="flex gap-2">
                <Button
                  variant={wantsNR1 ? 'default' : 'outline'}
                  size="sm"
                  className="gap-1.5 flex-1"
                  onClick={() => setWantsNR1(true)}
                >
                  <Shield className="h-3.5 w-3.5" />
                  Sim, registrar
                </Button>
                <Button
                  variant={!wantsNR1 ? 'secondary' : 'outline'}
                  size="sm"
                  className="flex-1"
                  onClick={() => setWantsNR1(false)}
                >
                  Não, tá tudo bem
                </Button>
              </div>
              {wantsNR1 && (
                <p className="text-[10px] text-muted-foreground bg-muted/50 p-2 rounded-md">
                  Após fechar o rito, você será redirecionado para o formulário NR-1.
                </p>
              )}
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
            <Button size="sm" variant="secondary" onClick={handleSubmit} className="gap-1">
              <Moon className="h-3 w-3" />
              Encerrar o dia
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
