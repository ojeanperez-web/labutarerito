
CREATE TABLE public.project_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id TEXT NOT NULL DEFAULT 'org-1',
  created_by UUID NOT NULL,
  label TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '🏗️',
  description TEXT NOT NULL DEFAULT '',
  default_status TEXT NOT NULL DEFAULT 'PLANNING',
  default_duration_days INTEGER,
  squad_ids UUID[] DEFAULT '{}',
  wbs_template_id TEXT,
  phases JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.project_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view project templates"
  ON public.project_templates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Directors/Managers can manage project templates"
  ON public.project_templates FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'DIRECTOR') OR has_role(auth.uid(), 'MANAGER'));

CREATE POLICY "Creator can manage own templates"
  ON public.project_templates FOR ALL
  TO authenticated
  USING (auth.uid() = created_by);
