ALTER TABLE public.task_checklist_items
ADD COLUMN IF NOT EXISTS collaborator_ids uuid[] NOT NULL DEFAULT '{}'::uuid[];