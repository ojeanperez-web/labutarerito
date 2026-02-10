import { useMemo } from 'react';
import { differenceInDays, parseISO, format, addDays, startOfMonth, endOfMonth, eachMonthOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import type { ProjectStatus } from '@/types';

interface GanttProject {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  progress_percent: number;
  status: ProjectStatus;
  client_name?: string;
}

const statusColors: Record<ProjectStatus, string> = {
  PLANNING: 'bg-muted-foreground/40',
  IN_PROGRESS: 'bg-primary',
  COMPLETED: 'bg-green-500',
  ON_HOLD: 'bg-destructive/70',
};

const statusLabels: Record<ProjectStatus, string> = {
  PLANNING: 'Planejamento',
  IN_PROGRESS: 'Em execução',
  COMPLETED: 'Concluída',
  ON_HOLD: 'Paralisada',
};

interface GanttChartProps {
  projects: GanttProject[];
}

export default function GanttChart({ projects }: GanttChartProps) {
  const validProjects = projects.filter(p => p.start_date && p.end_date);

  const { timelineStart, timelineEnd, totalDays, months } = useMemo(() => {
    if (validProjects.length === 0) {
      const now = new Date();
      const s = startOfMonth(now);
      const e = endOfMonth(addDays(now, 180));
      return {
        timelineStart: s,
        timelineEnd: e,
        totalDays: differenceInDays(e, s),
        months: eachMonthOfInterval({ start: s, end: e }),
      };
    }

    const dates = validProjects.flatMap(p => [parseISO(p.start_date), parseISO(p.end_date)]);
    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));

    const s = startOfMonth(addDays(minDate, -15));
    const e = endOfMonth(addDays(maxDate, 15));

    return {
      timelineStart: s,
      timelineEnd: e,
      totalDays: differenceInDays(e, s),
      months: eachMonthOfInterval({ start: s, end: e }),
    };
  }, [validProjects]);

  if (validProjects.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-8 text-center text-muted-foreground">
        Nenhuma obra com datas de início e término definidas para exibir no cronograma.
      </div>
    );
  }

  const getBarStyle = (start: string, end: string) => {
    const startDate = parseISO(start);
    const endDate = parseISO(end);
    const offsetDays = differenceInDays(startDate, timelineStart);
    const durationDays = differenceInDays(endDate, startDate);
    const left = (offsetDays / totalDays) * 100;
    const width = Math.max((durationDays / totalDays) * 100, 1);
    return { left: `${left}%`, width: `${width}%` };
  };

  const todayOffset = (() => {
    const days = differenceInDays(new Date(), timelineStart);
    const pct = (days / totalDays) * 100;
    return pct >= 0 && pct <= 100 ? pct : null;
  })();

  return (
    <TooltipProvider delayDuration={200}>
      <div className="rounded-lg border bg-card overflow-hidden">
        {/* Header with months */}
        <div className="flex border-b">
          <div className="w-48 shrink-0 border-r bg-muted/30 px-3 py-2 text-xs font-medium text-muted-foreground">
            Obra
          </div>
          <div className="relative flex-1 flex">
            {months.map((month, i) => {
              const monthStart = month;
              const monthEnd = endOfMonth(month);
              const startOffset = Math.max(differenceInDays(monthStart, timelineStart), 0);
              const endOffset = Math.min(differenceInDays(monthEnd, timelineStart), totalDays);
              const width = ((endOffset - startOffset) / totalDays) * 100;

              return (
                <div
                  key={i}
                  className="border-r py-2 px-1 text-[10px] font-medium text-muted-foreground uppercase tracking-wider text-center truncate"
                  style={{ width: `${width}%`, minWidth: 0 }}
                >
                  {format(month, 'MMM yy', { locale: ptBR })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Rows */}
        {validProjects.map((project, idx) => {
          const barStyle = getBarStyle(project.start_date, project.end_date);
          const color = statusColors[project.status];

          return (
            <div
              key={project.id}
              className={`flex items-center border-b last:border-b-0 hover:bg-muted/20 transition-colors ${idx % 2 === 0 ? 'bg-background' : 'bg-muted/10'}`}
              style={{ minHeight: 44 }}
            >
              {/* Project name */}
              <div className="w-48 shrink-0 border-r px-3 py-2">
                <p className="text-xs font-medium leading-tight truncate">{project.name}</p>
                {project.client_name && (
                  <p className="text-[10px] text-muted-foreground truncate">{project.client_name}</p>
                )}
              </div>

              {/* Bar area */}
              <div className="relative flex-1 h-10 px-1">
                {/* Today marker */}
                {todayOffset !== null && (
                  <div
                    className="absolute top-0 bottom-0 w-px bg-destructive/50 z-10"
                    style={{ left: `${todayOffset}%` }}
                  />
                )}

                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className="absolute top-1/2 -translate-y-1/2 h-6 rounded-sm cursor-default overflow-hidden"
                      style={barStyle}
                    >
                      {/* Background bar */}
                      <div className={`absolute inset-0 ${color} opacity-25 rounded-sm`} />
                      {/* Progress fill */}
                      <div
                        className={`absolute inset-y-0 left-0 ${color} rounded-sm transition-all`}
                        style={{ width: `${project.progress_percent}%` }}
                      />
                      {/* Label */}
                      <span className="relative z-10 flex items-center h-full px-1.5 text-[10px] font-medium text-foreground truncate">
                        {project.progress_percent}%
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs space-y-1">
                    <p className="font-semibold">{project.name}</p>
                    <p>{format(parseISO(project.start_date), 'dd/MM/yy')} → {format(parseISO(project.end_date), 'dd/MM/yy')}</p>
                    <p>Progresso: {project.progress_percent}%</p>
                    <Badge variant="outline" className="text-[10px]">{statusLabels[project.status]}</Badge>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          );
        })}

        {/* Legend */}
        <div className="flex items-center gap-4 px-3 py-2 border-t bg-muted/20 text-[10px] text-muted-foreground flex-wrap">
          {Object.entries(statusColors).map(([status, color]) => (
            <div key={status} className="flex items-center gap-1">
              <div className={`h-2.5 w-2.5 rounded-sm ${color}`} />
              <span>{statusLabels[status as ProjectStatus]}</span>
            </div>
          ))}
          <div className="flex items-center gap-1">
            <div className="h-3 w-px bg-destructive/50" />
            <span>Hoje</span>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
