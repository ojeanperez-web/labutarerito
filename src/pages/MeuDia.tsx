import { useCallback } from 'react';
import { Coffee, Sun, Moon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import FocusTimer from '@/components/wellbeing/FocusTimer';
import { useAuth } from '@/contexts/AuthContext';
import { useRito } from '@/contexts/RitoContext';
import { useMyTasks, useCreateCheckin, useCreateCheckout } from '@/hooks/use-supabase-data';
import CheckinModal from '@/components/wellbeing/CheckinModal';
import CheckoutModal from '@/components/wellbeing/CheckoutModal';
import InactivityModal from '@/components/wellbeing/InactivityModal';
import { useInactivityDetector } from '@/hooks/use-inactivity-detector';
import { toast } from '@/hooks/use-toast';
import { useState } from 'react';
import type { InactivityResponse } from '@/types';
import type { HelpFormData } from '@/components/wellbeing/InactivityModal';

export default function MeuDia() {
  const { user } = useAuth();
  const { data: myTasks = [], isLoading } = useMyTasks();
  const createCheckin = useCreateCheckin();
  const createCheckout = useCreateCheckout();
  const { isRitoOpen, openRito, closeRito, workedTasks, focusMinutesAccumulated, focusSessionsCount, addFocusSession } = useRito();

  const [checkinOpen, setCheckinOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [inactivityOpen, setInactivityOpen] = useState(false);

  const doingTasks = myTasks.filter(t => t.status === 'DOING');
  const todoTasks = myTasks.filter(t => t.status === 'TODO');
  const priorities = [...doingTasks, ...todoTasks].slice(0, 3);

  const handleInactivity = useCallback(() => {
    setInactivityOpen(true);
  }, []);

  const { suppressForToday } = useInactivityDetector({
    thresholdMinutes: 30,
    enabled: isRitoOpen,
    hasFocusSession: false,
    onInactive: handleInactivity,
  });

  const handleInactivityRespond = (response: InactivityResponse, helpData?: HelpFormData) => {
    const labels: Record<InactivityResponse, string> = {
      continue: 'Certo, continuando na tarefa ✊',
      pause: 'Rastreamento pausado. Tudo bem descansar.',
      forgot_close: 'Tarefa marcada como concluída ✅',
      not_in_task: 'Rastreamento parado. Sem pressa.',
      help_request: `Pedido de ajuda enviado${helpData ? `: ${helpData.reason.slice(0, 50)}` : ''}`,
      dismiss: 'Ok, dispensado.',
    };
    toast({ title: labels[response] || 'Registrado' });
  };

  const statusBadge = (s: string) => {
    const colors: Record<string, string> = {
      DOING: 'bg-status-doing/15 text-status-doing',
      TODO: 'bg-status-todo/15 text-status-todo',
      BLOCKED: 'bg-status-blocked/15 text-status-blocked',
      DONE: 'bg-status-done/15 text-status-done',
      BACKLOG: 'bg-muted text-muted-foreground',
    };
    return colors[s] || '';
  };

  const priorityIcon = (p: string) => {
    const labels: Record<string, string> = { low: '○', medium: '◑', high: '●', critical: '🔴' };
    return labels[p] || '';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Meu Dia</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isRitoOpen
            ? 'Seu rito está aberto. Bom trabalho! 💙'
            : 'Comece o dia com intenção.'}
        </p>
      </div>

      {/* Rito Actions */}
      <div className="flex gap-3 flex-wrap">
        {!isRitoOpen ? (
          <Button
            onClick={() => setCheckinOpen(true)}
            className="gap-2 bg-primary hover:bg-primary/90"
          >
            <Sun className="h-4 w-4" />
            Abrir meu Rito
          </Button>
        ) : (
          <Button
            onClick={() => setCheckoutOpen(true)}
            variant="outline"
            className="gap-2"
          >
            <Moon className="h-4 w-4" />
            Fechar meu Rito
          </Button>
        )}
      </div>

      <CheckinModal
        open={checkinOpen}
        onOpenChange={setCheckinOpen}
        onSubmit={(data) => {
          createCheckin.mutate({
            user_id: user!.id,
            mood_score: data.mood,
            energy_score: data.energy,
            focus_score: data.focus,
            humor_score: data.humor,
            blockers_tags: data.blockers,
            honor_goal: data.honorGoal,
          });
          openRito();
          setCheckinOpen(false);
          toast({ title: 'Rito aberto! ☀️', description: `Meta do dia: ${data.honorGoal || 'Fazer o meu melhor'}` });
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        workedTasks={workedTasks}
        onSubmit={(data) => {
          createCheckout.mutate({
            user_id: user!.id,
            day_score: data.dayScore,
            weighted_tags: data.weightedTags,
            proud_moment: data.proudMoment,
          });
          closeRito();
          setCheckoutOpen(false);
          toast({ title: 'Rito encerrado 🌙', description: 'Descanse bem. Até amanhã!' });
        }}
      />

      <InactivityModal
        open={inactivityOpen}
        onOpenChange={setInactivityOpen}
        activeTaskTitle={doingTasks[0]?.title}
        onRespond={handleInactivityRespond}
        onDismiss={() => toast({ title: 'Dispensado' })}
        onSuppressToday={suppressForToday}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {/* Top 3 Priorities */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-display">Prioridades do dia</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Carregando...</p>
            ) : priorities.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma tarefa em andamento.</p>
            ) : (
              priorities.map((task, i) => (
                <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <span className="text-lg font-display font-bold text-muted-foreground/50">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className={`text-[10px] ${statusBadge(task.status)}`}>
                        {task.status}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {priorityIcon(task.priority)} {task.priority}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Focus Timer */}
        <FocusTimer tasks={doingTasks} onSessionComplete={addFocusSession} />

        {/* Break Reminders */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-display flex items-center gap-2">
              <Coffee className="h-4 w-4 text-accent" />
              Rito de Pausa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Beber água', emoji: '💧', interval: '60 min' },
                { label: 'Levantar', emoji: '🧍', interval: '45 min' },
                { label: 'Alongar', emoji: '🤸', interval: '90 min' },
                { label: 'Descansar olhos', emoji: '👀', interval: '30 min' },
              ].map(r => (
                <div key={r.label} className="flex items-center gap-2 p-2 rounded-md bg-muted/50 text-sm">
                  <span>{r.emoji}</span>
                  <div className="flex-1">
                    <p className="text-xs font-medium">{r.label}</p>
                    <p className="text-[10px] text-muted-foreground">a cada {r.interval}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-display">Resumo de hoje</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Foco acumulado</span>
                <span className="text-sm font-semibold">{focusMinutesAccumulated} min</span>
              </div>
              <Progress value={Math.min((focusMinutesAccumulated / 120) * 100, 100)} className="h-2" />
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Sessões de flow</span>
                <span className="text-sm font-semibold">{focusSessionsCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Tarefas em andamento</span>
                <span className="text-sm font-semibold">{doingTasks.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Tarefas trabalhadas (rito)</span>
                <span className="text-sm font-semibold">{workedTasks.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
