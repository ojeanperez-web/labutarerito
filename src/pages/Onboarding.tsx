import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { Heart, Eye, Shield, Sparkles, ArrowRight, ArrowLeft, Check } from 'lucide-react';

type Step = { id: string; title: string; component: React.ReactNode };

function ManifestoStep() {
  return (
    <div className="text-center space-y-6 max-w-lg mx-auto py-4">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
        <Sparkles className="h-8 w-8 text-primary" />
      </div>
      <h2 className="text-2xl font-display font-bold">Manifesto do Rito Flow</h2>
      <div className="space-y-4 text-sm text-muted-foreground leading-relaxed text-left">
        <p className="text-base text-foreground font-medium text-center italic">
          "Clareza para entregar. Ritmo para viver."
        </p>
        <p>Acreditamos que <strong className="text-foreground">produtividade sustentável</strong> nasce do equilíbrio entre entregas e bem-estar.</p>
        <p>O Rito Flow existe para dar <strong className="text-foreground">visibilidade sem vigilância</strong>, <strong className="text-foreground">estrutura sem rigidez</strong>, e <strong className="text-foreground">cuidado sem invasão</strong>.</p>
        <p>Aqui, medir é servir — nunca punir. Cada métrica existe para proteger pessoas e facilitar entregas.</p>
      </div>
    </div>
  );
}

function PrivacyStep() {
  return (
    <div className="space-y-6 max-w-lg mx-auto py-4">
      <div className="text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/10">
          <Eye className="h-8 w-8 text-secondary" />
        </div>
        <h2 className="text-2xl font-display font-bold mt-4">Quem vê o quê?</h2>
        <p className="text-sm text-muted-foreground mt-2">Transparência é um valor. Aqui está o que cada pessoa pode ver.</p>
      </div>
      <div className="space-y-3">
        {[
          { badge: 'Bem-estar', icon: Heart, text: 'Check-ins e check-outs são 100% privados. Lideranças veem apenas tendências agregadas (mínimo 5 respostas).' },
          { badge: 'Produtividade', icon: Shield, text: 'Métricas de tarefas e foco são visíveis dentro do escopo hierárquico (gerente → squad, coordenador → reports diretos).' },
          { badge: 'NR-1', icon: Shield, text: 'Relatos podem ser anônimos. Apenas RH/SST acessa relatos individuais.' },
        ].map(item => (
          <div key={item.badge} className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
            <item.icon className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <Badge variant="secondary" className="text-[10px] mb-1">{item.badge}</Badge>
              <p className="text-sm text-muted-foreground">{item.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DirectorStep() {
  return (
    <div className="space-y-6 max-w-lg mx-auto py-4">
      <h2 className="text-xl font-display font-bold">Configure sua organização</h2>
      <p className="text-sm text-muted-foreground">Como Diretor(a), você define as políticas globais.</p>
      <div className="space-y-4">
        {[
          { label: 'Squads criados', value: '2 squads', sub: 'Produto, Engenharia' },
          { label: 'Threshold de inatividade', value: '30 min', sub: 'Pode ajustar em Configurações' },
          { label: 'Threshold de privacidade', value: '5 respostas', sub: 'Mínimo para dados agregados' },
          { label: 'Limite WIP', value: '3 tarefas', sub: 'Máximo em "Fazendo" por pessoa' },
        ].map(item => (
          <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-[10px] text-muted-foreground">{item.sub}</p>
            </div>
            <Badge variant="outline">{item.value}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

function ManagerStep() {
  return (
    <div className="space-y-6 max-w-lg mx-auto py-4">
      <h2 className="text-xl font-display font-bold">Confirme seus squads</h2>
      <p className="text-sm text-muted-foreground">Como Gerente, você lidera os squads abaixo.</p>
      <div className="space-y-3">
        {['Produto', 'Engenharia'].map(squad => (
          <div key={squad} className="flex items-center gap-3 p-4 rounded-lg border bg-card">
            <Checkbox defaultChecked />
            <div>
              <p className="text-sm font-medium">Squad {squad}</p>
              <p className="text-[10px] text-muted-foreground">3 membros</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CoordinatorStep() {
  return (
    <div className="space-y-6 max-w-lg mx-auto py-4">
      <h2 className="text-xl font-display font-bold">Seus reports diretos</h2>
      <p className="text-sm text-muted-foreground">Como Coordenador(a), você acompanha estas pessoas.</p>
      <div className="space-y-3">
        {['Diego Colaborador', 'Elena Colaboradora'].map(name => (
          <div key={name} className="flex items-center gap-3 p-4 rounded-lg border bg-card">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
              {name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <p className="text-sm font-medium">{name}</p>
              <p className="text-[10px] text-muted-foreground">Colaborador(a)</p>
            </div>
            <Check className="h-4 w-4 text-secondary ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}

function CollaboratorStep() {
  return (
    <div className="space-y-6 max-w-lg mx-auto py-4">
      <h2 className="text-xl font-display font-bold">Tudo pronto para começar!</h2>
      <p className="text-sm text-muted-foreground">Algumas dicas para aproveitar o Rito Flow.</p>
      <div className="space-y-3">
        {[
          { emoji: '☀️', title: 'Abra seu Rito', desc: 'Comece o dia com um check-in rápido de como você está.' },
          { emoji: '🎯', title: 'Foque nas prioridades', desc: 'Suas top 3 tarefas ficam na tela inicial.' },
          { emoji: '⏱️', title: 'Entre em Flow', desc: 'Use o timer de foco para se concentrar sem interrupções.' },
          { emoji: '🌙', title: 'Feche seu Rito', desc: 'No fim do dia, reflita sobre o que rolou.' },
        ].map(item => (
          <div key={item.title} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <span className="text-xl">{item.emoji}</span>
            <div>
              <p className="text-sm font-medium">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Onboarding() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  const roleStep: Record<string, Step> = {
    DIRECTOR: { id: 'director', title: 'Organização', component: <DirectorStep /> },
    MANAGER: { id: 'manager', title: 'Squads', component: <ManagerStep /> },
    COORDINATOR: { id: 'coordinator', title: 'Reports', component: <CoordinatorStep /> },
    COLLABORATOR: { id: 'collaborator', title: 'Dicas', component: <CollaboratorStep /> },
    HR_SST: { id: 'collaborator', title: 'Dicas', component: <CollaboratorStep /> },
  };

  const steps: Step[] = [
    { id: 'manifesto', title: 'Manifesto', component: <ManifestoStep /> },
    { id: 'privacy', title: 'Privacidade', component: <PrivacyStep /> },
    roleStep[currentUser.role],
  ];

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="border-b px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-xs font-bold text-primary-foreground">R</span>
          </div>
          <span className="text-sm font-display font-bold">Rito Flow</span>
        </div>
        <div className="flex items-center gap-2">
          {steps.map((s, i) => (
            <Badge
              key={s.id}
              variant={i === currentStep ? 'default' : i < currentStep ? 'secondary' : 'outline'}
              className="text-[10px]"
            >
              {i < currentStep ? <Check className="h-3 w-3 mr-0.5" /> : null}
              {s.title}
            </Badge>
          ))}
        </div>
      </div>

      <Progress value={progress} className="h-1 rounded-none" />

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4">
        <Card className="w-full max-w-2xl border-0 shadow-none bg-transparent">
          <CardContent className="p-0">
            {steps[currentStep].component}
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="border-t px-6 py-4 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => setCurrentStep(s => s - 1)}
          disabled={currentStep === 0}
          className="gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Button>
        {currentStep < steps.length - 1 ? (
          <Button onClick={() => setCurrentStep(s => s + 1)} className="gap-1">
            Próximo <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={() => navigate('/')} className="gap-1 bg-secondary hover:bg-secondary/90">
            Começar <Sparkles className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
