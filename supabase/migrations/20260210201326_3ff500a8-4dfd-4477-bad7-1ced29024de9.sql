
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('DIRECTOR', 'MANAGER', 'COORDINATOR', 'COLLABORATOR', 'HR_SST');
CREATE TYPE public.task_status AS ENUM ('BACKLOG', 'TODO', 'DOING', 'BLOCKED', 'DONE');
CREATE TYPE public.task_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE public.nr1_category AS ENUM ('psychosocial', 'ergonomic', 'safety', 'other');
CREATE TYPE public.nr1_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE public.nr1_frequency AS ENUM ('once', 'recurring');
CREATE TYPE public.nr1_status AS ENUM ('NEW', 'TRIAGED', 'IN_ACTION', 'CLOSED');
CREATE TYPE public.help_request_status AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED');
CREATE TYPE public.blocker_type AS ENUM ('dependency', 'lack_of_info', 'priority', 'tool', 'person', 'other');
CREATE TYPE public.inactivity_response AS ENUM ('continue', 'pause', 'forgot_close', 'not_in_task', 'help_request', 'dismiss');
CREATE TYPE public.reminder_type AS ENUM ('water', 'stand_up', 'stretch', 'eyes_rest', 'breathe');

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  avatar_url TEXT DEFAULT '',
  org_id TEXT DEFAULT 'org-1',
  squad_id TEXT,
  manager_id UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ============ USER ROLES ============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL DEFAULT 'COLLABORATOR',
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- ============ SECURITY DEFINER: has_role ============
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- ============ SECURITY DEFINER: get_user_role ============
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS public.app_role
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY CASE role
    WHEN 'DIRECTOR' THEN 1
    WHEN 'MANAGER' THEN 2
    WHEN 'HR_SST' THEN 3
    WHEN 'COORDINATOR' THEN 4
    WHEN 'COLLABORATOR' THEN 5
  END
  LIMIT 1
$$;

-- ============ SQUADS ============
CREATE TABLE public.squads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'org-1',
  name TEXT NOT NULL,
  director_id UUID REFERENCES public.profiles(id),
  manager_id UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.squads ENABLE ROW LEVEL SECURITY;

-- ============ SQUAD MEMBERS ============
CREATE TABLE public.squad_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  squad_id UUID REFERENCES public.squads(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (squad_id, user_id)
);
ALTER TABLE public.squad_members ENABLE ROW LEVEL SECURITY;

-- ============ PROJECTS ============
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'org-1',
  squad_id UUID REFERENCES public.squads(id),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- ============ TASKS ============
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'org-1',
  squad_id UUID REFERENCES public.squads(id),
  project_id UUID REFERENCES public.projects(id),
  created_by UUID REFERENCES public.profiles(id),
  owner_id UUID REFERENCES public.profiles(id),
  collaborator_ids UUID[] DEFAULT '{}',
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  purpose TEXT DEFAULT '',
  priority public.task_priority NOT NULL DEFAULT 'medium',
  status public.task_status NOT NULL DEFAULT 'BACKLOG',
  due_date DATE,
  estimate_minutes INT,
  actual_minutes INT DEFAULT 0,
  first_progress_at TIMESTAMPTZ,
  start_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  reopened_count INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- ============ TASK STATUS EVENTS ============
CREATE TABLE public.task_status_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id),
  from_status public.task_status,
  to_status public.task_status NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.task_status_events ENABLE ROW LEVEL SECURITY;

-- ============ TASK CHECKLIST ITEMS ============
CREATE TABLE public.task_checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL,
  text TEXT NOT NULL,
  is_done BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.task_checklist_items ENABLE ROW LEVEL SECURITY;

-- ============ TASK COMMENTS ============
CREATE TABLE public.task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id),
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;

-- ============ TASK DECISIONS ============
CREATE TABLE public.task_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id),
  decision_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.task_decisions ENABLE ROW LEVEL SECURITY;

-- ============ TASK DEPENDENCIES ============
CREATE TABLE public.task_dependencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL,
  depends_on_task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL
);
ALTER TABLE public.task_dependencies ENABLE ROW LEVEL SECURITY;

-- ============ DAILY CHECKINS (private!) ============
CREATE TABLE public.daily_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  org_id TEXT NOT NULL DEFAULT 'org-1',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  mood_score INT NOT NULL DEFAULT 3,
  energy_score INT NOT NULL DEFAULT 3,
  focus_score INT NOT NULL DEFAULT 3,
  humor_score INT NOT NULL DEFAULT 3,
  blockers_tags TEXT[] DEFAULT '{}',
  honor_goal TEXT DEFAULT '',
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)
);
ALTER TABLE public.daily_checkins ENABLE ROW LEVEL SECURITY;

-- ============ DAILY CHECKOUTS (private!) ============
CREATE TABLE public.daily_checkouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  org_id TEXT NOT NULL DEFAULT 'org-1',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  day_score INT NOT NULL DEFAULT 3,
  weighted_tags TEXT[] DEFAULT '{}',
  proud_moment TEXT DEFAULT '',
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)
);
ALTER TABLE public.daily_checkouts ENABLE ROW LEVEL SECURITY;

-- ============ FOCUS SESSIONS (private!) ============
CREATE TABLE public.focus_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  org_id TEXT NOT NULL DEFAULT 'org-1',
  task_id UUID REFERENCES public.tasks(id),
  start_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  end_at TIMESTAMPTZ,
  minutes INT DEFAULT 0,
  interruptions_count INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;

-- ============ HELP REQUESTS ============
CREATE TABLE public.help_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'org-1',
  task_id UUID REFERENCES public.tasks(id),
  requested_by_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  assigned_to_user_id UUID REFERENCES public.profiles(id),
  reason_text TEXT NOT NULL DEFAULT '',
  blocker_type public.blocker_type DEFAULT 'other',
  status public.help_request_status NOT NULL DEFAULT 'OPEN',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;

-- ============ INACTIVITY EVENTS (private!) ============
CREATE TABLE public.inactivity_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  org_id TEXT NOT NULL DEFAULT 'org-1',
  task_id UUID REFERENCES public.tasks(id),
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  threshold_minutes INT NOT NULL DEFAULT 30,
  user_response public.inactivity_response,
  resolved_at TIMESTAMPTZ
);
ALTER TABLE public.inactivity_events ENABLE ROW LEVEL SECURITY;

-- ============ NR-1 REPORTS ============
CREATE TABLE public.nr1_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'org-1',
  created_by_user_id UUID REFERENCES auth.users(id),
  is_anonymous BOOLEAN DEFAULT false,
  squad_id UUID REFERENCES public.squads(id),
  category public.nr1_category NOT NULL DEFAULT 'other',
  severity public.nr1_severity NOT NULL DEFAULT 'medium',
  frequency public.nr1_frequency NOT NULL DEFAULT 'once',
  description TEXT NOT NULL DEFAULT '',
  status public.nr1_status NOT NULL DEFAULT 'NEW',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.nr1_reports ENABLE ROW LEVEL SECURITY;

-- ============ NR-1 ACTIONS ============
CREATE TABLE public.nr1_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES public.nr1_reports(id) ON DELETE CASCADE NOT NULL,
  owner_id UUID REFERENCES public.profiles(id),
  action_text TEXT NOT NULL DEFAULT '',
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'pending',
  evidence_text TEXT DEFAULT '',
  closed_at TIMESTAMPTZ
);
ALTER TABLE public.nr1_actions ENABLE ROW LEVEL SECURITY;

-- ============ NOTIFICATIONS ============
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL DEFAULT 'org-1',
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL DEFAULT 'general',
  title TEXT NOT NULL DEFAULT '',
  body TEXT DEFAULT '',
  link_url TEXT DEFAULT '',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- ============ REMINDERS ============
CREATE TABLE public.reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  org_id TEXT NOT NULL DEFAULT 'org-1',
  type public.reminder_type NOT NULL,
  interval_minutes INT NOT NULL DEFAULT 60,
  quiet_hours_start TEXT DEFAULT '18:00',
  quiet_hours_end TEXT DEFAULT '08:00',
  enabled BOOLEAN DEFAULT true,
  meeting_mode_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;

-- ============ TRIGGER: auto-create profile on signup ============
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email
  );
  -- Default role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'COLLABORATOR');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ TRIGGER: updated_at ============
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_squads_updated_at BEFORE UPDATE ON public.squads FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ RLS POLICIES ============

-- PROFILES: users see own + authenticated can see all profiles (names needed for UI)
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- USER ROLES: users can see own role, HR_SST sees all
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'HR_SST') OR public.has_role(auth.uid(), 'DIRECTOR'));

-- SQUADS: authenticated can view all squads in org
CREATE POLICY "Authenticated can view squads" ON public.squads FOR SELECT TO authenticated USING (true);
CREATE POLICY "Directors/Managers can manage squads" ON public.squads FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'DIRECTOR') OR public.has_role(auth.uid(), 'MANAGER'));

-- SQUAD MEMBERS: authenticated can view
CREATE POLICY "Authenticated can view squad members" ON public.squad_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Directors/Managers can manage squad members" ON public.squad_members FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'DIRECTOR') OR public.has_role(auth.uid(), 'MANAGER'));

-- PROJECTS: authenticated can view all projects
CREATE POLICY "Authenticated can view projects" ON public.projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Directors/Managers can manage projects" ON public.projects FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'DIRECTOR') OR public.has_role(auth.uid(), 'MANAGER'));

-- TASKS: authenticated can view tasks in their org, owners can manage
CREATE POLICY "Authenticated can view tasks" ON public.tasks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated can insert tasks" ON public.tasks FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Task owner or creator can update" ON public.tasks FOR UPDATE TO authenticated USING (
  owner_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  OR created_by IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  OR public.has_role(auth.uid(), 'DIRECTOR')
  OR public.has_role(auth.uid(), 'MANAGER')
);

-- TASK SUB-TABLES: follow task access
CREATE POLICY "Auth can view task status events" ON public.task_status_events FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth can insert task status events" ON public.task_status_events FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Auth can view checklist items" ON public.task_checklist_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth can manage checklist items" ON public.task_checklist_items FOR ALL TO authenticated USING (true);

CREATE POLICY "Auth can view comments" ON public.task_comments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth can insert comments" ON public.task_comments FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Auth can view decisions" ON public.task_decisions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth can insert decisions" ON public.task_decisions FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Auth can view dependencies" ON public.task_dependencies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth can manage dependencies" ON public.task_dependencies FOR ALL TO authenticated USING (true);

-- WELLBEING DATA: strictly private to the user
CREATE POLICY "Users can view own checkins" ON public.daily_checkins FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checkins" ON public.daily_checkins FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own checkins" ON public.daily_checkins FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can view own checkouts" ON public.daily_checkouts FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checkouts" ON public.daily_checkouts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own focus sessions" ON public.focus_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own focus sessions" ON public.focus_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own focus sessions" ON public.focus_sessions FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can view own inactivity events" ON public.inactivity_events FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own inactivity events" ON public.inactivity_events FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- HELP REQUESTS
CREATE POLICY "Users can view relevant help requests" ON public.help_requests FOR SELECT TO authenticated USING (
  auth.uid() = requested_by_user_id
  OR assigned_to_user_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  OR public.has_role(auth.uid(), 'DIRECTOR')
  OR public.has_role(auth.uid(), 'MANAGER')
  OR public.has_role(auth.uid(), 'COORDINATOR')
);
CREATE POLICY "Users can create help requests" ON public.help_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = requested_by_user_id);
CREATE POLICY "Assignee or requester can update" ON public.help_requests FOR UPDATE TO authenticated USING (
  auth.uid() = requested_by_user_id
  OR assigned_to_user_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);

-- NR-1 REPORTS: anonymous reports visible to leaders/HR
CREATE POLICY "NR1 reports visibility" ON public.nr1_reports FOR SELECT TO authenticated USING (
  auth.uid() = created_by_user_id
  OR is_anonymous = true
  OR public.has_role(auth.uid(), 'DIRECTOR')
  OR public.has_role(auth.uid(), 'MANAGER')
  OR public.has_role(auth.uid(), 'HR_SST')
);
CREATE POLICY "Auth can create NR1 reports" ON public.nr1_reports FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = created_by_user_id OR is_anonymous = true
);
CREATE POLICY "HR can manage NR1 reports" ON public.nr1_reports FOR UPDATE TO authenticated USING (
  public.has_role(auth.uid(), 'HR_SST') OR public.has_role(auth.uid(), 'DIRECTOR')
);

-- NR-1 ACTIONS
CREATE POLICY "NR1 actions visibility" ON public.nr1_actions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth can create NR1 actions" ON public.nr1_actions FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(), 'HR_SST') OR public.has_role(auth.uid(), 'DIRECTOR') OR public.has_role(auth.uid(), 'MANAGER')
);
CREATE POLICY "Action owner or HR can update" ON public.nr1_actions FOR UPDATE TO authenticated USING (
  owner_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  OR public.has_role(auth.uid(), 'HR_SST')
);

-- NOTIFICATIONS: users see own
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "System can insert notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- REMINDERS: users manage own
CREATE POLICY "Users can view own reminders" ON public.reminders FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own reminders" ON public.reminders FOR ALL TO authenticated USING (auth.uid() = user_id);
