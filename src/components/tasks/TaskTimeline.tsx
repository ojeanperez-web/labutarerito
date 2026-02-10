import { useMemo } from 'react';
import { getUserById, getProjectById } from '@/data/mock-data';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Task } from '@/types';

const statusColors: Record<string, string> = {
  BACKLOG: 'bg-status-backlog',
  TODO: 'bg-status-todo',
  DOING: 'bg-status-doing',
  BLOCKED: 'bg-status-blocked',
  DONE: 'bg-status-done',
};

interface Props {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function TaskTimeline({ tasks, onTaskClick }: Props) {
  const { tasksWithDates, dayLabels, totalDays, startDate } = useMemo(() => {
    const now = new Date();
    const withDates = tasks.filter(t => t.due_date || t.created_at);

    // Find range: 14 days before today to 14 days after
    const rangeStart = new Date(now);
    rangeStart.setDate(rangeStart.getDate() - 14);
    const rangeEnd = new Date(now);
    rangeEnd.setDate(rangeEnd.getDate() + 14);

    const days = Math.ceil((rangeEnd.getTime() - rangeStart.getTime()) / (1000 * 60 * 60 * 24));

    const labels: string[] = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(rangeStart);
      d.setDate(d.getDate() + i);
      labels.push(d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }));
    }

    return { tasksWithDates: withDates, dayLabels: labels, totalDays: days, startDate: rangeStart };
  }, [tasks]);

  const getBarPosition = (task: Task) => {
    const start = task.start_at || task.created_at;
    const end = task.completed_at || task.due_date || start;

    const startMs = new Date(start).getTime() - startDate.getTime();
    const endMs = new Date(end).getTime() - startDate.getTime();
    const totalMs = totalDays * 24 * 60 * 60 * 1000;

    const left = Math.max(0, (startMs / totalMs) * 100);
    const width = Math.max(2, Math.min(100 - left, ((endMs - startMs) / totalMs) * 100));

    return { left: `${left}%`, width: `${width}%` };
  };

  const todayPosition = useMemo(() => {
    const now = new Date();
    const ms = now.getTime() - startDate.getTime();
    const totalMs = totalDays * 24 * 60 * 60 * 1000;
    return `${(ms / totalMs) * 100}%`;
  }, [startDate, totalDays]);

  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Header with day labels */}
      <div className="flex border-b bg-muted/50 overflow-x-auto">
        <div className="w-[200px] flex-shrink-0 p-2 text-xs font-medium text-muted-foreground border-r">
          Tarefa
        </div>
        <div className="flex-1 relative min-w-[600px]">
          <div className="flex">
            {dayLabels.filter((_, i) => i % 2 === 0).map((label, i) => (
              <div key={i} className="flex-1 text-center text-[9px] text-muted-foreground py-1 border-r border-border/30">
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rows */}
      <div className="overflow-x-auto">
        {tasksWithDates.map(task => {
          const owner = getUserById(task.owner_id);
          const pos = getBarPosition(task);
          return (
            <div
              key={task.id}
              className="flex border-b hover:bg-muted/30 cursor-pointer transition-colors"
              onClick={() => onTaskClick(task)}
            >
              <div className="w-[200px] flex-shrink-0 p-2 border-r">
                <p className="text-xs font-medium truncate">{task.title}</p>
                <p className="text-[10px] text-muted-foreground">{owner?.name}</p>
              </div>
              <div className="flex-1 relative min-w-[600px] py-2 px-1">
                {/* Today line */}
                <div
                  className="absolute top-0 bottom-0 w-px bg-destructive/40 z-10"
                  style={{ left: todayPosition }}
                />
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={`absolute h-5 rounded-full ${statusColors[task.status]} opacity-80 hover:opacity-100 transition-opacity top-1/2 -translate-y-1/2`}
                      style={{ left: pos.left, width: pos.width, minWidth: '12px' }}
                    />
                  </TooltipTrigger>
                  <TooltipContent className="text-xs">
                    <p className="font-medium">{task.title}</p>
                    <p>{task.status} · {task.priority}</p>
                    {task.due_date && <p>Prazo: {new Date(task.due_date).toLocaleDateString('pt-BR')}</p>}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          );
        })}
      </div>

      {tasksWithDates.length === 0 && (
        <div className="p-8 text-center text-sm text-muted-foreground">
          Nenhuma tarefa com datas para exibir.
        </div>
      )}
    </div>
  );
}
