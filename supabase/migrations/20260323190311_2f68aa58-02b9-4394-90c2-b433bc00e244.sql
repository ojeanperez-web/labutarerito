CREATE TABLE public.prevision_sync (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  prevision_project_id text NOT NULL,
  prevision_type text NOT NULL DEFAULT 'construction',
  last_synced_at timestamptz,
  sync_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, prevision_project_id)
);

ALTER TABLE public.prevision_sync ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view prevision_sync"
  ON public.prevision_sync FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Directors/Managers can manage prevision_sync"
  ON public.prevision_sync FOR ALL TO authenticated
  USING (
    has_role(auth.uid(), 'DIRECTOR'::app_role)
    OR has_role(auth.uid(), 'MANAGER'::app_role)
  );