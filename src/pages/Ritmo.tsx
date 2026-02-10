import { Clock, Zap, AlertTriangle, Flame, BarChart3, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useCheckins, useFocusSessions, useMyTasks } from '@/hooks/use-supabase-data';
import { useAuth } from '@/contexts/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function Ritmo() {
  const { role } = useAuth();
  const isLeader = ['DIRECTOR', 'MANAGER', 'COORDINATOR'].includes(role || '');
  const { data: checkins = [] } = useCheckins();
  const { data: focusSessions = [] } = useFocusSessions();
  const { data: myTasks = [] } = useMyTasks();

  const totalFocusMin = focusSessions.reduce((s, f) => s + (f.minutes || 0), 0);
  const totalInterruptions = focusSessions.reduce((s, f) => s + (f.interruptions_count || 0), 0);
  const blockedCount = myTasks.filter(t => t.status === 'BLOCKED').length;

  // Build mood trend from last 5 checkins
  const moodTrend = checkins.slice(0, 7).reverse().map((c, i) => ({
    day: new Date(c.date).toLocaleDateString('pt-BR', { weekday: 'short' }),
    mood: c.mood_score,
  }));

  // Focus by day (simplified from sessions)
  const focusByDay = checkins.slice(0, 5).reverse().map((c, i) => ({
    day: new Date(c.date).toLocaleDateString('pt-BR', { weekday: 'short' }),
    minutes: Math.round(totalFocusMin / Math.max(checkins.length, 1)),
  }));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-display font-bold">Ritmo</h1>
        <p className="text-sm text-muted-foreground">
          {isLeader ? 'Visão analítica da equipe e pessoal.' : 'Seu ritmo pessoal de produtividade e bem-estar.'}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-primary" />
              <p className="text-xs text-muted-foreground font-medium">Foco total</p>
            </div>
            <p className="text-2xl font-display font-bold">{Math.round(totalFocusMin / 60)}h</p>
            <Progress value={Math.min((totalFocusMin / (8 * 60 * 5)) * 100, 100)} className="h-1.5 mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-accent" />
              <p className="text-xs text-muted-foreground font-medium">Interrupções</p>
            </div>
            <p className="text-2xl font-display font-bold">{totalInterruptions}</p>
            <p className="text-[10px] text-muted-foreground">total registrado</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <p className="text-xs text-muted-foreground font-medium">Bloqueios</p>
            </div>
            <p className="text-2xl font-display font-bold">{blockedCount}</p>
            <p className="text-[10px] text-muted-foreground">ativo agora</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="h-4 w-4 text-secondary" />
              <p className="text-xs text-muted-foreground font-medium">Streak</p>
            </div>
            <p className="text-2xl font-display font-bold">{checkins.length} dias</p>
            <p className="text-[10px] text-muted-foreground">check-ins feitos</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-display">Foco diário (min)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={focusByDay.length > 0 ? focusByDay : [{ day: '—', minutes: 0 }]}>
                <defs>
                  <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="minutes" stroke="hsl(var(--primary))" fill="url(#focusGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-display">Humor (check-in)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={moodTrend.length > 0 ? moodTrend : [{ day: '—', mood: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[1, 5]} tick={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="mood" stroke="hsl(var(--secondary))" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {isLeader && (
        <>
          <h2 className="text-lg font-display font-semibold mt-6">Visão do time</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground font-medium">Capacidade utilizada</p><p className="text-2xl font-display font-bold">—</p><Progress value={0} className="h-1.5 mt-2" /></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground font-medium">WIP médio</p><p className="text-2xl font-display font-bold">—</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground font-medium">Throughput</p><p className="text-2xl font-display font-bold">—</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground font-medium">Índice de Fricção</p><p className="text-2xl font-display font-bold">—</p></CardContent></Card>
          </div>
        </>
      )}
    </div>
  );
}
