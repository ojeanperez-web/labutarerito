-- Função: verifica se o coordenador pode gerenciar este profile
-- Regra: subordinado direto (manager_id) OU compartilha squad com o coordenador
CREATE OR REPLACE FUNCTION public.coordinator_can_manage_profile(_coord_user_id uuid, _profile_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _coord_profile_id uuid;
BEGIN
  SELECT id INTO _coord_profile_id FROM profiles WHERE user_id = _coord_user_id LIMIT 1;
  IF _coord_profile_id IS NULL THEN
    RETURN false;
  END IF;

  -- Subordinado direto
  IF EXISTS (SELECT 1 FROM profiles WHERE id = _profile_id AND manager_id = _coord_profile_id) THEN
    RETURN true;
  END IF;

  -- Compartilha squad: o coordenador é membro/manager de um squad em que o profile alvo também está
  IF EXISTS (
    SELECT 1
    FROM squad_members sm_target
    JOIN profiles p_target ON p_target.user_id = sm_target.user_id
    WHERE p_target.id = _profile_id
      AND sm_target.squad_id IN (
        SELECT squad_id FROM squad_members WHERE user_id = _coord_user_id
        UNION
        SELECT id FROM squads WHERE manager_id = _coord_profile_id
      )
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- Função: verifica se o coordenador pode gerenciar este squad
-- Regra: é membro do squad OU coordena (manager_id) o squad
CREATE OR REPLACE FUNCTION public.coordinator_can_manage_squad(_coord_user_id uuid, _squad_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _coord_profile_id uuid;
BEGIN
  SELECT id INTO _coord_profile_id FROM profiles WHERE user_id = _coord_user_id LIMIT 1;
  IF _coord_profile_id IS NULL THEN
    RETURN false;
  END IF;

  -- Coordena (manager_id) o squad
  IF EXISTS (SELECT 1 FROM squads WHERE id = _squad_id AND manager_id = _coord_profile_id) THEN
    RETURN true;
  END IF;

  -- É membro do squad
  IF EXISTS (SELECT 1 FROM squad_members WHERE squad_id = _squad_id AND user_id = _coord_user_id) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- ===== project_members =====
DROP POLICY IF EXISTS "Directors/Managers/Coordinators can manage project members" ON public.project_members;

-- Directors/Managers: livre
CREATE POLICY "Directors and Managers manage project members"
ON public.project_members
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'::app_role) OR has_role(auth.uid(), 'MANAGER'::app_role))
WITH CHECK (has_role(auth.uid(), 'DIRECTOR'::app_role) OR has_role(auth.uid(), 'MANAGER'::app_role));

-- Coordinators: somente profiles dentro do seu escopo
CREATE POLICY "Coordinators manage project members in their scope"
ON public.project_members
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'COORDINATOR'::app_role)
  AND coordinator_can_manage_profile(auth.uid(), profile_id)
)
WITH CHECK (
  has_role(auth.uid(), 'COORDINATOR'::app_role)
  AND coordinator_can_manage_profile(auth.uid(), profile_id)
);

-- ===== project_squads =====
DROP POLICY IF EXISTS "Directors/Managers/Coordinators can manage project squads" ON public.project_squads;

CREATE POLICY "Directors and Managers manage project squads"
ON public.project_squads
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'::app_role) OR has_role(auth.uid(), 'MANAGER'::app_role))
WITH CHECK (has_role(auth.uid(), 'DIRECTOR'::app_role) OR has_role(auth.uid(), 'MANAGER'::app_role));

CREATE POLICY "Coordinators manage project squads in their scope"
ON public.project_squads
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'COORDINATOR'::app_role)
  AND coordinator_can_manage_squad(auth.uid(), squad_id)
)
WITH CHECK (
  has_role(auth.uid(), 'COORDINATOR'::app_role)
  AND coordinator_can_manage_squad(auth.uid(), squad_id)
);