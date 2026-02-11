
-- Add task_id to timesheet_entries for linking timesheet to tasks
ALTER TABLE public.timesheet_entries 
ADD COLUMN task_id uuid REFERENCES public.tasks(id);

-- Create index for better performance on task lookups
CREATE INDEX idx_timesheet_entries_task_id ON public.timesheet_entries(task_id);
