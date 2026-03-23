import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { AlertTriangle, CheckCircle2, XCircle, CalendarOff, HelpCircle } from 'lucide-react';

interface Task {
  due_date?: string | null;
  status?: string;
}

type CompatibilityStatus = 'compatible' | 'at_risk' | 'overdue' | 'no_project_date' | 'no_task_dates';

interface CompatibilityResult {
  status: CompatibilityStatus;
  label: string;
  daysDiff: number;
  maxTaskDate: string | null;
  tasksWithoutDate: number;
  totalActiveTasks: number;
}

function computeCompatibility(projectEndDate: string | null | undefined, tasks: Task[]): CompatibilityResult {
  const activeTasks = tasks.filter(t => t.status !== 'DONE');
  const tasksWithDate = activeTasks.filter(t => t.due_date);
  const tasksWithoutDate = activeTasks.length - tasksWithDate.length;

  if (!projectEndDate) {
    return { status: 'no_project_date', label: 'Sem prazo', daysDiff: 0, maxTaskDate: null, tasksWithoutDate, totalActiveTasks: activeTasks.length };
  }

  if (tasksWithDate.length === 0) {
    return { status: 'no_task_dates', label: 'Tarefas sem prazo', daysDiff: 0, maxTaskDate: null, tasksWithoutDate: activeTasks.length, totalActiveTasks: activeTasks.length };
  }

  const maxDate = tasksWithDate.reduce((max, t) => {
    return t.due_date! > max ? t.due_date! : max;
  }, tasksWithDate[0].due_date!);

  const endMs = new Date(projectEndDate).getTime();
  const maxMs = new Date(maxDate).getTime();
  const daysDiff = Math.round((endMs - maxMs) / (1000 * 60 * 60 * 24));

  let status: CompatibilityStatus;
  let label: string;

  if (daysDiff >= 0) {
    status = 'compatible';
    label = 'Compatível';
  } else if (daysDiff >= -15) {
    status = 'at_risk';
    label = 'Em risco';
  } else {
    status = 'overdue';
    label = 'Estourado';
  }

  return { status, label, daysDiff, maxTaskDate: maxDate, tasksWithoutDate, totalActiveTasks: activeTasks.length };
}

const statusStyles: Record<CompatibilityStatus, { icon: React.ElementType; badgeClass: string }> = {
  compatible: { icon: CheckCircle2, badgeClass: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 hover:bg-emerald-500/20' },
  at_risk: { icon: AlertTriangle, badgeClass: 'bg-amber-500/15 text-amber-700 border-amber-500/30 hover:bg-amber-500/20' },
  overdue: { icon: XCircle, badgeClass: 'bg-destructive/15 text-destructive border-destructive/30 hover:bg-destructive/20' },
  no_project_date: { icon: CalendarOff, badgeClass: 'bg-muted text-muted-foreground border-border' },
  no_task_dates: { icon: HelpCircle, badgeClass: 'bg-muted text-muted-foreground border-border' },
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

interface DeadlineCompatibilityProps {
  projectEndDate: string | null | undefined;
  tasks: Task[];
  expanded?: boolean;
}

export default function DeadlineCompatibility({ projectEndDate, tasks, expanded = false }: DeadlineCompatibilityProps) {
  const result = useMemo(() => computeCompatibility(projectEndDate, tasks), [projectEndDate, tasks]);
  const { icon: Icon, badgeClass } = statusStyles[result.status];

  const tooltipContent = (
    <div className="space-y-1 text-xs max-w-[220px]">
      <p className="font-semibold">{result.label}</p>
      {projectEndDate && <p>Prazo do projeto: {formatDate(projectEndDate)}</p>}
      {result.maxTaskDate && <p>Última tarefa: {formatDate(result.maxTaskDate)}</p>}
      {result.status === 'compatible' && result.daysDiff > 0 && <p className="text-emerald-600">{result.daysDiff} dias de folga</p>}
      {result.status === 'at_risk' && <p className="text-amber-600">{Math.abs(result.daysDiff)} dias de atraso</p>}
      {result.status === 'overdue' && <p className="text-destructive">{Math.abs(result.daysDiff)} dias de atraso</p>}
      {result.tasksWithoutDate > 0 && <p className="text-muted-foreground">{result.tasksWithoutDate} tarefa{result.tasksWithoutDate > 1 ? 's' : ''} sem prazo</p>}
    </div>
  );

  if (expanded) {
    return (
      <div className={`rounded-lg border p-3 space-y-2 ${
        result.status === 'compatible' ? 'bg-emerald-500/5 border-emerald-500/20' :
        result.status === 'at_risk' ? 'bg-amber-500/5 border-amber-500/20' :
        result.status === 'overdue' ? 'bg-destructive/5 border-destructive/20' :
        'bg-muted/50 border-border'
      }`}>
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4" />
          <span className="text-sm font-medium">{result.label}</span>
        </div>
        <div className="text-xs space-y-0.5 text-muted-foreground">
          {projectEndDate && <p>Prazo do projeto: <span className="font-medium text-foreground">{formatDate(projectEndDate)}</span></p>}
          {result.maxTaskDate && <p>Última tarefa termina em: <span className="font-medium text-foreground">{formatDate(result.maxTaskDate)}</span></p>}
          {result.daysDiff !== 0 && result.maxTaskDate && (
            <p className={result.daysDiff > 0 ? 'text-emerald-600' : 'text-destructive'}>
              {result.daysDiff > 0 ? `${result.daysDiff} dias de folga` : `${Math.abs(result.daysDiff)} dias de atraso`}
            </p>
          )}
          {result.tasksWithoutDate > 0 && (
            <p>⚠ {result.tasksWithoutDate} de {result.totalActiveTasks} tarefas ativas sem prazo definido</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="outline" className={`gap-1 text-[10px] cursor-default ${badgeClass}`}>
          <Icon className="h-3 w-3" />
          {result.label}
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="top">{tooltipContent}</TooltipContent>
    </Tooltip>
  );
}
