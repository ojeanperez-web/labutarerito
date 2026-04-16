
-- Allow COORDINATOR to manage squads
DROP POLICY IF EXISTS "Directors/Managers can manage squads" ON public.squads;
CREATE POLICY "Directors/Managers/Coordinators can manage squads"
ON public.squads FOR ALL TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'::app_role) OR has_role(auth.uid(), 'MANAGER'::app_role) OR has_role(auth.uid(), 'COORDINATOR'::app_role))
WITH CHECK (has_role(auth.uid(), 'DIRECTOR'::app_role) OR has_role(auth.uid(), 'MANAGER'::app_role) OR has_role(auth.uid(), 'COORDINATOR'::app_role));

-- Allow COORDINATOR to manage squad_members
DROP POLICY IF EXISTS "Directors/Managers can manage squad members" ON public.squad_members;
CREATE POLICY "Directors/Managers/Coordinators can manage squad members"
ON public.squad_members FOR ALL TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'::app_role) OR has_role(auth.uid(), 'MANAGER'::app_role) OR has_role(auth.uid(), 'COORDINATOR'::app_role))
WITH CHECK (has_role(auth.uid(), 'DIRECTOR'::app_role) OR has_role(auth.uid(), 'MANAGER'::app_role) OR has_role(auth.uid(), 'COORDINATOR'::app_role));

-- Allow COORDINATOR to update profiles (for setting manager_id, squad_id of their reports)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile or staff manage"
ON public.profiles FOR UPDATE
USING (
  auth.uid() = user_id
  OR has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
);
