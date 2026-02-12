import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Clock, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';

interface Task {
  id: string;
  title: string;
  status: string;
}

interface FocusTimerProps {
  tasks: Task[];
  onSessionComplete: (minutes: number) => void;
}

const PRESETS = [15, 25, 50];

export default function FocusTimer({ tasks, onSessionComplete }: FocusTimerProps) {
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [customInput, setCustomInput] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [linkedTaskId, setLinkedTaskId] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSeconds = durationMinutes * 60;
  const remainingSeconds = Math.max(totalSeconds - elapsedSeconds, 0);
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const progress = totalSeconds > 0 ? elapsedSeconds / totalSeconds : 0;

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsActive(false);
  }, []);

  const completeSession = useCallback(() => {
    stopTimer();
    onSessionComplete(durationMinutes);

    // Play a gentle notification sound
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 528;
      osc.type = 'sine';
      gain.gain.value = 0.3;
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      osc.stop(ctx.currentTime + 1.5);
    } catch {}

    toast({
      title: 'Sessão de Flow concluída! 🎉',
      description: `${durationMinutes} minutos de foco. Que tal uma pausa?`,
    });

    setElapsedSeconds(0);
  }, [stopTimer, onSessionComplete, durationMinutes]);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds(prev => {
          const next = prev + 1;
          if (next >= totalSeconds) {
            return totalSeconds;
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, totalSeconds]);

  // Check completion
  useEffect(() => {
    if (isActive && elapsedSeconds >= totalSeconds && totalSeconds > 0) {
      completeSession();
    }
  }, [elapsedSeconds, totalSeconds, isActive, completeSession]);

  const handleToggle = () => {
    if (isActive) {
      stopTimer();
    } else {
      setIsActive(true);
    }
  };

  const handleReset = () => {
    stopTimer();
    setElapsedSeconds(0);
  };

  const handlePreset = (mins: number) => {
    if (isActive) return;
    setDurationMinutes(mins);
    setElapsedSeconds(0);
    setCustomInput('');
  };

  const handleCustomDuration = () => {
    if (isActive) return;
    const val = parseInt(customInput, 10);
    if (val > 0 && val <= 180) {
      setDurationMinutes(val);
      setElapsedSeconds(0);
    }
  };

  const linkedTask = tasks.find(t => t.id === linkedTaskId);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-display flex items-center gap-2">
          <Clock className="h-4 w-4 text-secondary" />
          Entrar em Flow
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Task selector */}
        {tasks.length > 0 && (
          <Select
            value={linkedTaskId ?? 'none'}
            onValueChange={v => setLinkedTaskId(v === 'none' ? null : v)}
            disabled={isActive}
          >
            <SelectTrigger
              className="h-9 text-xs"
              onClick={() => {
                if (isActive) {
                  toast({ title: 'Pause o Flow primeiro', description: 'Para trocar de tarefa, pause a sessão atual.' });
                }
              }}
            >
              <SelectValue placeholder="Vincular a uma tarefa..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Sem tarefa</SelectItem>
              {tasks.map(t => (
                <SelectItem key={t.id} value={t.id}>
                  {t.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Linked task badge */}
        {isActive && linkedTask && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary/10 text-xs text-secondary">
            <Zap className="h-3 w-3" />
            <span className="truncate">{linkedTask.title}</span>
          </div>
        )}

        {/* Circular timer */}
        <div className="flex items-center justify-center">
          <div className={`relative flex items-center justify-center w-36 h-36 rounded-full transition-shadow duration-500 ${isActive ? 'pulse shadow-[0_0_20px_4px_hsl(var(--secondary)/0.35)]' : ''}`}>
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
              <circle
                cx="50" cy="50" r="45" fill="none"
                stroke="hsl(var(--secondary))"
                strokeWidth="6" strokeLinecap="round"
                strokeDasharray={`${progress * 283} 283`}
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-display font-bold tabular-nums">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {isActive ? 'focando...' : 'pronto'}
              </span>
            </div>
          </div>
        </div>

        {/* Duration presets */}
        <div className="flex items-center justify-center gap-2">
          {PRESETS.map(mins => (
            <Button
              key={mins}
              variant="outline"
              size="sm"
              onClick={() => handlePreset(mins)}
              disabled={isActive}
              className={durationMinutes === mins && !customInput ? 'bg-secondary text-secondary-foreground' : ''}
            >
              {mins} min
            </Button>
          ))}
          <div className="flex items-center gap-1">
            <Input
              type="number"
              placeholder="Min"
              className="h-8 w-16 text-xs"
              value={customInput}
              onChange={e => setCustomInput(e.target.value)}
              onBlur={handleCustomDuration}
              onKeyDown={e => e.key === 'Enter' && handleCustomDuration()}
              disabled={isActive}
              min={1}
              max={180}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-2">
          <Button
            className="flex-1 gap-2"
            variant={isActive ? 'outline' : 'default'}
            onClick={handleToggle}
          >
            {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isActive ? 'Pausar' : 'Entrar em Flow'}
          </Button>
          {!isActive && elapsedSeconds > 0 && (
            <Button variant="ghost" size="icon" onClick={handleReset} title="Resetar">
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
