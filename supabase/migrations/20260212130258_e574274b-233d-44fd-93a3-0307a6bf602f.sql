
CREATE TABLE public.budget_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  phase_id uuid REFERENCES public.project_phases(id) ON DELETE SET NULL,
  category text NOT NULL DEFAULT 'outros',
  description text NOT NULL DEFAULT '',
  planned_value numeric NOT NULL DEFAULT 0,
  actual_value numeric NOT NULL DEFAULT 0,
  org_id text NOT NULL DEFAULT 'org-1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.budget_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view budget items"
  ON public.budget_items FOR SELECT USING (true);

CREATE POLICY "Directors/Managers can manage budget items"
  ON public.budget_items FOR ALL
  USING (has_role(auth.uid(), 'DIRECTOR') OR has_role(auth.uid(), 'MANAGER') OR has_role(auth.uid(), 'COORDINATOR'));

CREATE INDEX idx_budget_items_project ON public.budget_items(project_id);

CREATE TRIGGER update_budget_items_updated_at
  BEFORE UPDATE ON public.budget_items
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
