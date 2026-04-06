
ALTER TABLE public.task_checklist_items
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.task_checklist_items(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS wbs_code text;

CREATE INDEX IF NOT EXISTS idx_checklist_parent_id ON public.task_checklist_items(parent_id);
CREATE INDEX IF NOT EXISTS idx_checklist_sort_order ON public.task_checklist_items(task_id, parent_id, sort_order);
