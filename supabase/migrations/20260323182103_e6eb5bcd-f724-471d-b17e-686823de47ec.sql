
ALTER TABLE public.task_checklist_items
  ADD COLUMN assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN due_date DATE;
