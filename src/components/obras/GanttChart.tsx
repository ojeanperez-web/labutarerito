import { useMemo, useState } from 'react';
import { differenceInDays, parseISO, format, addDays, startOfMonth, endOfMonth, eachMonthOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, ChevronDown } from 'lucide-react';
import type { ProjectStatus } from '@/types';

interface GanttPhase {
  id: string;
  project_id: string;
  name: string;
  start_date: string | null;
  end_date: string | null;
  progress_percent: number;
  sort_order: number;
}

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
  MARKET_RESEARCH: 'bg-chart-1',
  FEASIBILITY_STUDY: 'bg-chart-2',
  MUNICIPAL_APPROVAL: 'bg-chart-3',
  STATE_APPROVAL: 'bg-chart-4',
  INCORPORATION: 'bg-chart-5',
  PLANNING: 'bg-muted-foreground/40',
  IN_PROGRESS: 'bg-primary',
  COMPLETED: 'bg-green-500',
  ON_HOLD: 'bg-destructive/70',
};

const phaseColors = [
  'bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5',
];

const statusLabels: Record<ProjectStatus, string> = {
  MARKET_RESEARCH: 'Pesquisa de Mercado',
  FEASIBILITY_STUDY: 'Estudo de Viabilidade',
  MUNICIPAL_APPROVAL: 'Aprovação Municipal',
  STATE_APPROVAL: 'Aprovação Estadual',
  INCORPORATION: 'Incorporação',
  PLANNING: 'Planejamento',
  IN_PROGRESS: 'Em Obra',
  COMPLETED: 'Concluída',
  ON_HOLD: 'Paralisada',
};

interface GanttChartProps {
  projects: GanttProject[];
  phases?: GanttPhase[];
}

export default function GanttChart({ projects, phases = [] }: GanttChartProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const validProjects = projects.filter(p => p.start_date && p.end_date);

  // Also include phase dates in timeline calculation
  const allDates = useMemo(() => {
    const projectDates = validProjects.flatMap(p => [parseISO(p.start_date), parseISO(p.end_date)]);
    const phaseDates = phases
      .filter(ph => ph.start_date && ph.end_date)
      .flatMap(ph => [parseISO(ph.start_date!), parseISO(ph.end_date!)]);
    return [...projectDates, ...phaseDates];
  }, [validProjects, phases]);

  const { timelineStart, totalDays, months } = useMemo(() => {
    if (allDates.length === 0) {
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

    const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));
    const s = startOfMonth(addDays(minDate, -15));
    const e = endOfMonth(addDays(maxDate, 15));

    return {
      timelineStart: s,
      timelineEnd: e,
      totalDays: differenceInDays(e, s),
      months: eachMonthOfInterval({ start: s, end: e }),
    };
  }, [allDates]);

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

  const phasesByProject = phases.reduce<Record<string, GanttPhase[]>>((acc, ph) => {
    (acc[ph.project_id] ||= []).push(ph);
    return acc;
  }, {});

  const toggleExpand = (projectId: string) => {
    setExpanded(prev => ({ ...prev, [projectId]: !prev[projectId] }));
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="rounded-lg border bg-card overflow-hidden">
        {/* Header */}
        <div className="flex border-b">
          <div className="w-52 shrink-0 border-r bg-muted/30 px-3 py-2 text-xs font-medium text-muted-foreground">
            Obra / Etapa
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
          const projectPhases = (phasesByProject[project.id] || []).filter(ph => ph.start_date && ph.end_date);
          const hasPhases = projectPhases.length > 0;
          const isExpanded = expanded[project.id];

          return (
            <div key={project.id}>
              {/* Project row */}
              <div
                className={`flex items-center border-b hover:bg-muted/20 transition-colors ${idx % 2 === 0 ? 'bg-background' : 'bg-muted/10'}`}
                style={{ minHeight: 44 }}
              >
                <div className="w-52 shrink-0 border-r px-3 py-2 flex items-center gap-1.5">
                  {hasPhases ? (
                    <button onClick={() => toggleExpand(project.id)} className="shrink-0 text-muted-foreground hover:text-foreground">
                      {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    </button>
                  ) : (
                    <span className="w-3.5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight truncate">{project.name}</p>
                    {project.client_name && (
                      <p className="text-[10px] text-muted-foreground truncate">{project.client_name}</p>
                    )}
                  </div>
                </div>

                <div className="relative flex-1 h-10 px-1">
                  {todayOffset !== null && (
                    <div className="absolute top-0 bottom-0 w-px bg-destructive/50 z-10" style={{ left: `${todayOffset}%` }} />
                  )}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="absolute top-1/2 -translate-y-1/2 h-6 rounded-sm cursor-default overflow-hidden" style={barStyle}>
                        <div className={`absolute inset-0 ${color} opacity-25 rounded-sm`} />
                        <div className={`absolute inset-y-0 left-0 ${color} rounded-sm transition-all`} style={{ width: `${project.progress_percent}%` }} />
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

              {/* Phase rows */}
              {isExpanded && projectPhases.map((phase, pi) => {
                const phaseBar = getBarStyle(phase.start_date!, phase.end_date!);
                const phaseColor = phaseColors[pi % phaseColors.length];

                return (
                  <div
                    key={phase.id}
                    className="flex items-center border-b bg-muted/5 hover:bg-muted/15 transition-colors"
                    style={{ minHeight: 36 }}
                  >
                    <div className="w-52 shrink-0 border-r px-3 py-1.5 pl-9">
                      <p className="text-[11px] text-muted-foreground leading-tight truncate">{phase.name}</p>
                    </div>
                    <div className="relative flex-1 h-8 px-1">
                      {todayOffset !== null && (
                        <div className="absolute top-0 bottom-0 w-px bg-destructive/50 z-10" style={{ left: `${todayOffset}%` }} />
                      )}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="absolute top-1/2 -translate-y-1/2 h-4 rounded-sm cursor-default overflow-hidden" style={phaseBar}>
                            <div className={`absolute inset-0 ${phaseColor} opacity-20 rounded-sm`} />
                            <div className={`absolute inset-y-0 left-0 ${phaseColor} rounded-sm transition-all`} style={{ width: `${phase.progress_percent}%` }} />
                            <span className="relative z-10 flex items-center h-full px-1 text-[9px] font-medium text-foreground truncate">
                              {phase.progress_percent}%
                            </span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs space-y-1">
                          <p className="font-semibold">{phase.name}</p>
                          <p>{format(parseISO(phase.start_date!), 'dd/MM/yy')} → {format(parseISO(phase.end_date!), 'dd/MM/yy')}</p>
                          <p>Progresso: {phase.progress_percent}%</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                );
              })}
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
