
-- ============ ENUM TYPES ============
CREATE TYPE public.project_status AS ENUM ('PLANNING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD');
CREATE TYPE public.measurement_status AS ENUM ('PENDING', 'SUBMITTED', 'APPROVED', 'PAID');

-- ============ OBRAS (extends projects table with new columns) ============
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS address text DEFAULT '',
  ADD COLUMN IF NOT EXISTS status project_status NOT NULL DEFAULT 'PLANNING',
  ADD COLUMN IF NOT EXISTS budget numeric(14,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS start_date date,
  ADD COLUMN IF NOT EXISTS end_date date,
  ADD COLUMN IF NOT EXISTS progress_percent integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS client_name text DEFAULT '',
  ADD COLUMN IF NOT EXISTS responsible_id uuid REFERENCES public.profiles(id);

-- ============ MEASUREMENTS ============
CREATE TABLE public.measurements (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  org_id text NOT NULL DEFAULT 'org-1',
  period text NOT NULL DEFAULT '',
  value numeric(14,2) NOT NULL DEFAULT 0,
  status measurement_status NOT NULL DEFAULT 'PENDING',
  items text NOT NULL DEFAULT '',
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.measurements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view measurements"
  ON public.measurements FOR SELECT
  USING (true);

CREATE POLICY "Directors/Managers can manage measurements"
  ON public.measurements FOR ALL
  USING (has_role(auth.uid(), 'DIRECTOR') OR has_role(auth.uid(), 'MANAGER') OR has_role(auth.uid(), 'COORDINATOR'));

CREATE TRIGGER update_measurements_updated_at
  BEFORE UPDATE ON public.measurements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ TIMESHEET ENTRIES ============
CREATE TABLE public.timesheet_entries (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  org_id text NOT NULL DEFAULT 'org-1',
  date date NOT NULL DEFAULT CURRENT_DATE,
  hours numeric(4,1) NOT NULL DEFAULT 0,
  activity_description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.timesheet_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own timesheet entries"
  ON public.timesheet_entries FOR SELECT
  USING (auth.uid() = user_id OR has_role(auth.uid(), 'DIRECTOR') OR has_role(auth.uid(), 'MANAGER') OR has_role(auth.uid(), 'COORDINATOR'));

CREATE POLICY "Users can insert own timesheet entries"
  ON public.timesheet_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own timesheet entries"
  ON public.timesheet_entries FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own timesheet entries"
  ON public.timesheet_entries FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_timesheet_entries_updated_at
  BEFORE UPDATE ON public.timesheet_entries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
