
-- 1) nr1_actions: tighten SELECT
DROP POLICY IF EXISTS "NR1 actions visibility" ON public.nr1_actions;
CREATE POLICY "NR1 actions visibility" ON public.nr1_actions
FOR SELECT TO authenticated
USING (
  owner_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.nr1_reports r
    WHERE r.id = nr1_actions.report_id
      AND r.created_by_user_id = auth.uid()
  )
  OR has_role(auth.uid(), 'HR_SST'::app_role)
  OR has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
);

-- 2) prevision_sync: restrict SELECT
DROP POLICY IF EXISTS "Authenticated can view prevision_sync" ON public.prevision_sync;
CREATE POLICY "Privileged can view prevision_sync" ON public.prevision_sync
FOR SELECT TO authenticated
USING (
  has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR user_can_see_project(auth.uid(), project_id)
);

-- 3) user_roles: scope policies to authenticated only
DROP POLICY IF EXISTS "Directors can insert user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Directors can update user roles" ON public.user_roles;
CREATE POLICY "Directors can insert user roles" ON public.user_roles
FOR INSERT TO authenticated
WITH CHECK (has_role(auth.uid(), 'DIRECTOR'::app_role));
CREATE POLICY "Directors can update user roles" ON public.user_roles
FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'::app_role))
WITH CHECK (has_role(auth.uid(), 'DIRECTOR'::app_role));

-- 4) Revoke EXECUTE on SECURITY DEFINER functions from anonymous role
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.get_user_role(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.get_visible_user_ids(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.user_can_see_project(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.user_can_see_task(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.coordinator_can_manage_profile(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.coordinator_can_manage_squad(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.is_protected_profile(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.get_profile_emails() FROM anon, public;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_visible_user_ids(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_can_see_project(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_can_see_task(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.coordinator_can_manage_profile(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.coordinator_can_manage_squad(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_protected_profile(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_profile_emails() TO authenticated;
