
CREATE TABLE public.task_squads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  squad_id UUID NOT NULL REFERENCES public.squads(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'executor',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(task_id, squad_id)
);

ALTER TABLE public.task_squads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view task squads"
  ON public.task_squads FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Directors/Managers can manage task squads"
  ON public.task_squads FOR ALL
  TO authenticated
  USING (
    has_role(auth.uid(), 'DIRECTOR') OR 
    has_role(auth.uid(), 'MANAGER') OR 
    has_role(auth.uid(), 'COORDINATOR')
  );

CREATE INDEX idx_task_squads_task_id ON public.task_squads(task_id);
CREATE INDEX idx_task_squads_squad_id ON public.task_squads(squad_id);
