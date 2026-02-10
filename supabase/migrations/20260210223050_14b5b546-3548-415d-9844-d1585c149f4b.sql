
-- Create project phases table
CREATE TABLE public.project_phases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  progress_percent INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  org_id TEXT NOT NULL DEFAULT 'org-1',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.project_phases ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Authenticated can view project phases"
  ON public.project_phases FOR SELECT USING (true);

CREATE POLICY "Directors/Managers can manage project phases"
  ON public.project_phases FOR ALL
  USING (has_role(auth.uid(), 'DIRECTOR') OR has_role(auth.uid(), 'MANAGER') OR has_role(auth.uid(), 'COORDINATOR'));

-- Updated_at trigger
CREATE TRIGGER update_project_phases_updated_at
  BEFORE UPDATE ON public.project_phases
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
