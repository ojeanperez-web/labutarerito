import { Clock, Zap, AlertTriangle, Flame, BarChart3, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { mockCheckins, mockFocusSessions } from '@/data/mock-data';
import { useAuth } from '@/contexts/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, AreaChart, Area } from 'recharts';

const focusByDay = [
  { day: 'Seg', minutes: 120 },
  { day: 'Ter', minutes: 95 },
  { day: 'Qua', minutes: 140 },
  { day: 'Qui', minutes: 80 },
  { day: 'Sex', minutes: 110 },
];

const moodTrend = [
  { day: 'Seg', mood: 4 },
  { day: 'Ter', mood: 3 },
  { day: 'Qua', mood: 4 },
  { day: 'Qui', mood: 5 },
  { day: 'Sex', mood: 4 },
];

export default function Ritmo() {
  const { currentUser } = useAuth();
  const isLeader = ['DIRECTOR', 'MANAGER', 'COORDINATOR'].includes(currentUser.role);

  const totalFocusWeek = focusByDay.reduce((s, d) => s + d.minutes, 0);
  const streak = 5; // mock

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-display font-bold">Ritmo</h1>
        <p className="text-sm text-muted-foreground">
          {isLeader ? 'Visão analítica da equipe e pessoal.' : 'Seu ritmo pessoal de produtividade e bem-estar.'}
        </p>
      </div>

      {/* Personal Analytics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-primary" />
              <p className="text-xs text-muted-foreground font-medium">Foco semanal</p>
            </div>
            <p className="text-2xl font-display font-bold">{Math.round(totalFocusWeek / 60)}h</p>
            <Progress value={(totalFocusWeek / (8 * 60 * 5)) * 100} className="h-1.5 mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-accent" />
              <p className="text-xs text-muted-foreground font-medium">Interrupções</p>
            </div>
            <p className="text-2xl font-display font-bold">3</p>
            <p className="text-[10px] text-muted-foreground">esta semana</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <p className="text-xs text-muted-foreground font-medium">Bloqueios</p>
            </div>
            <p className="text-2xl font-display font-bold">1</p>
            <p className="text-[10px] text-muted-foreground">ativo agora</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="h-4 w-4 text-secondary" />
              <p className="text-xs text-muted-foreground font-medium">Streak</p>
            </div>
            <p className="text-2xl font-display font-bold">{streak} dias</p>
            <p className="text-[10px] text-muted-foreground">cuidando do ritmo</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-display">Foco diário (min)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={focusByDay}>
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
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-display">Humor (check-in)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={moodTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[1, 5]} tick={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="mood" stroke="hsl(var(--secondary))" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Team analytics for leaders */}
      {isLeader && (
        <>
          <h2 className="text-lg font-display font-semibold mt-6">Visão do time</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-medium">Capacidade utilizada</p>
                <p className="text-2xl font-display font-bold">78%</p>
                <Progress value={78} className="h-1.5 mt-2" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-medium">WIP médio</p>
                <p className="text-2xl font-display font-bold">2.1</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-medium">Throughput</p>
                <p className="text-2xl font-display font-bold">6/sem</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-medium">Índice de Fricção</p>
                <p className="text-2xl font-display font-bold">0.34</p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
