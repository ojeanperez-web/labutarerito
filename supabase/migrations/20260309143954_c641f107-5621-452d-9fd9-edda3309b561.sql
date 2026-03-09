
CREATE TABLE public.wbs_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id TEXT NOT NULL DEFAULT 'org-1',
  created_by UUID NOT NULL,
  label TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '📋',
  description TEXT NOT NULL DEFAULT '',
  themes JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.wbs_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view org templates"
  ON public.wbs_templates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can insert templates"
  ON public.wbs_templates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Creator can update own templates"
  ON public.wbs_templates FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

CREATE POLICY "Creator can delete own templates"
  ON public.wbs_templates FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);
