-- Helper to detect protected profiles (DIRECTOR or MANAGER)
CREATE OR REPLACE FUNCTION public.is_protected_profile(_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.user_id
    WHERE p.id = _profile_id
      AND ur.role IN ('DIRECTOR', 'MANAGER')
  )
$$;

-- Drop the overly permissive update policy
DROP POLICY IF EXISTS "Users can update own profile or staff manage" ON public.profiles;

-- Self-update: anyone can edit their own profile
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Directors can update any profile
CREATE POLICY "Directors can update any profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'::app_role))
WITH CHECK (has_role(auth.uid(), 'DIRECTOR'::app_role));

-- Managers can update non-protected profiles (cannot touch other Directors/Managers)
CREATE POLICY "Managers can update non-protected profiles"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
  has_role(auth.uid(), 'MANAGER'::app_role)
  AND NOT public.is_protected_profile(id)
)
WITH CHECK (
  has_role(auth.uid(), 'MANAGER'::app_role)
  AND NOT public.is_protected_profile(id)
);

-- Coordinators can only update profiles inside their scope, never protected ones
CREATE POLICY "Coordinators can update profiles in their scope"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
  has_role(auth.uid(), 'COORDINATOR'::app_role)
  AND public.coordinator_can_manage_profile(auth.uid(), id)
  AND NOT public.is_protected_profile(id)
)
WITH CHECK (
  has_role(auth.uid(), 'COORDINATOR'::app_role)
  AND public.coordinator_can_manage_profile(auth.uid(), id)
  AND NOT public.is_protected_profile(id)
);