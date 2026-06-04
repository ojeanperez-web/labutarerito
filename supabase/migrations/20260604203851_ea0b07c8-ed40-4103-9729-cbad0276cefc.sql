
-- 1) NR-1 reports: restrict anonymous visibility to HR/Director
DROP POLICY IF EXISTS "NR1 reports visibility" ON public.nr1_reports;
CREATE POLICY "NR1 reports visibility" ON public.nr1_reports
FOR SELECT TO authenticated
USING (
  (auth.uid() = created_by_user_id)
  OR has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'HR_SST'::app_role)
);

-- 2) daily_checkouts: explicit UPDATE policy (own rows only)
DROP POLICY IF EXISTS "Users can update own checkouts" ON public.daily_checkouts;
CREATE POLICY "Users can update own checkouts" ON public.daily_checkouts
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 3) Profiles: hide email via column-level grant
REVOKE SELECT ON public.profiles FROM authenticated;
GRANT SELECT (id, user_id, name, avatar_url, manager_id, squad_id, org_id, created_at, updated_at)
  ON public.profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.profiles TO authenticated;

-- RPC to retrieve emails for self + privileged roles
CREATE OR REPLACE FUNCTION public.get_profile_emails()
RETURNS TABLE(user_id uuid, email text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT p.user_id, p.email
  FROM public.profiles p
  WHERE
    p.user_id = auth.uid()
    OR has_role(auth.uid(), 'DIRECTOR'::app_role)
    OR has_role(auth.uid(), 'HR_SST'::app_role)
$$;
GRANT EXECUTE ON FUNCTION public.get_profile_emails() TO authenticated;

-- 4) Tighten always-true INSERT policies
DROP POLICY IF EXISTS "Auth can insert comments" ON public.task_comments;
CREATE POLICY "Auth can insert comments" ON public.task_comments
FOR INSERT TO authenticated
WITH CHECK (user_id IN (SELECT id FROM public.profiles WHERE profiles.user_id = auth.uid()));

DROP POLICY IF EXISTS "Auth can insert decisions" ON public.task_decisions;
CREATE POLICY "Auth can insert decisions" ON public.task_decisions
FOR INSERT TO authenticated
WITH CHECK (user_id IN (SELECT id FROM public.profiles WHERE profiles.user_id = auth.uid()));

DROP POLICY IF EXISTS "Auth can insert task status events" ON public.task_status_events;
CREATE POLICY "Auth can insert task status events" ON public.task_status_events
FOR INSERT TO authenticated
WITH CHECK (
  user_id IS NULL
  OR user_id IN (SELECT id FROM public.profiles WHERE profiles.user_id = auth.uid())
);

DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;
CREATE POLICY "Notifications insert by self or admins" ON public.notifications
FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  OR has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
);

DROP POLICY IF EXISTS "Authenticated can insert tasks" ON public.tasks;
CREATE POLICY "Authenticated can insert tasks" ON public.tasks
FOR INSERT TO authenticated
WITH CHECK (
  created_by IS NULL
  OR created_by IN (SELECT id FROM public.profiles WHERE profiles.user_id = auth.uid())
  OR has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
);
