
-- Função para obter IDs visíveis por hierarquia
CREATE OR REPLACE FUNCTION public.get_visible_user_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  -- Se DIRECTOR: todos
  SELECT p.user_id FROM profiles p
  WHERE get_user_role(_user_id) = 'DIRECTOR'
  UNION
  -- Se MANAGER: membros dos squads que gerencia
  SELECT sm.user_id FROM squad_members sm
  JOIN squads s ON s.id = sm.squad_id
  WHERE s.manager_id = _user_id
    AND get_user_role(_user_id) = 'MANAGER'
  UNION
  -- Se COORDINATOR: subordinados diretos
  SELECT p.user_id FROM profiles p
  WHERE p.manager_id = (SELECT id FROM profiles WHERE user_id = _user_id)
    AND get_user_role(_user_id) = 'COORDINATOR'
  UNION
  -- Sempre ve a si mesmo
  SELECT _user_id
$$;

-- RLS: permitir DIRECTOR inserir/atualizar roles
CREATE POLICY "Directors can insert user roles"
ON public.user_roles
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'DIRECTOR'::app_role));

CREATE POLICY "Directors can update user roles"
ON public.user_roles
FOR UPDATE
USING (has_role(auth.uid(), 'DIRECTOR'::app_role));

-- RLS: permitir DIRECTOR/MANAGER atualizar manager_id de profiles
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
USING (
  auth.uid() = user_id
  OR has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
);
