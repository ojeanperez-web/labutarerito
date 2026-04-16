-- 1. Tabela project_members: vincula profiles (coordenadores/gerentes/colaboradores) a obras
CREATE TABLE public.project_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'COORDINATOR',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, profile_id)
);

CREATE INDEX idx_project_members_project ON public.project_members(project_id);
CREATE INDEX idx_project_members_profile ON public.project_members(profile_id);

ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;

-- 2. Tabela project_squads: vincula squads a obras (múltiplos squads por obra)
CREATE TABLE public.project_squads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  squad_id uuid NOT NULL REFERENCES public.squads(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, squad_id)
);

CREATE INDEX idx_project_squads_project ON public.project_squads(project_id);
CREATE INDEX idx_project_squads_squad ON public.project_squads(squad_id);

ALTER TABLE public.project_squads ENABLE ROW LEVEL SECURITY;

-- 3. Atualiza user_can_see_project para considerar project_members e project_squads
CREATE OR REPLACE FUNCTION public.user_can_see_project(_user_id uuid, _project_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _profile_id uuid;
BEGIN
  IF has_role(_user_id, 'DIRECTOR'::app_role) OR has_role(_user_id, 'MANAGER'::app_role) THEN
    RETURN true;
  END IF;

  SELECT id INTO _profile_id FROM profiles WHERE user_id = _user_id LIMIT 1;
  IF _profile_id IS NULL THEN
    RETURN false;
  END IF;

  -- Responsável direto
  IF EXISTS (SELECT 1 FROM projects WHERE id = _project_id AND responsible_id = _profile_id) THEN
    RETURN true;
  END IF;

  -- Membro direto via project_members
  IF EXISTS (SELECT 1 FROM project_members WHERE project_id = _project_id AND profile_id = _profile_id) THEN
    RETURN true;
  END IF;

  -- Membro de squad vinculado via project_squads
  IF EXISTS (
    SELECT 1
    FROM project_squads ps
    JOIN squad_members sm ON sm.squad_id = ps.squad_id
    WHERE ps.project_id = _project_id
      AND sm.user_id = _user_id
  ) THEN
    RETURN true;
  END IF;

  -- Squad legado (campo squad_id no projeto)
  IF EXISTS (
    SELECT 1
    FROM projects p
    JOIN squad_members sm ON sm.squad_id = p.squad_id
    WHERE p.id = _project_id
      AND sm.user_id = _user_id
  ) THEN
    RETURN true;
  END IF;

  -- Owner ou collaborator de alguma task do projeto
  IF EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.project_id = _project_id
      AND (t.owner_id = _profile_id OR _profile_id = ANY(COALESCE(t.collaborator_ids, '{}'::uuid[])))
  ) THEN
    RETURN true;
  END IF;

  -- Squad vinculado à task via task_squads
  IF EXISTS (
    SELECT 1
    FROM tasks t
    JOIN task_squads ts ON ts.task_id = t.id
    JOIN squad_members sm ON sm.squad_id = ts.squad_id
    WHERE t.project_id = _project_id
      AND sm.user_id = _user_id
  ) THEN
    RETURN true;
  END IF;

  -- Assignee/collaborator de algum checklist item das tasks do projeto
  IF EXISTS (
    SELECT 1
    FROM tasks t
    JOIN task_checklist_items ci ON ci.task_id = t.id
    WHERE t.project_id = _project_id
      AND (ci.assigned_to = _profile_id OR _profile_id = ANY(COALESCE(ci.collaborator_ids, '{}'::uuid[])))
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- 4. Policies project_members
CREATE POLICY "Users can view project members in their scope"
  ON public.project_members FOR SELECT
  TO authenticated
  USING (user_can_see_project(auth.uid(), project_id));

CREATE POLICY "Directors/Managers/Coordinators can manage project members"
  ON public.project_members FOR ALL
  TO authenticated
  USING (
    has_role(auth.uid(), 'DIRECTOR'::app_role)
    OR has_role(auth.uid(), 'MANAGER'::app_role)
    OR has_role(auth.uid(), 'COORDINATOR'::app_role)
  )
  WITH CHECK (
    has_role(auth.uid(), 'DIRECTOR'::app_role)
    OR has_role(auth.uid(), 'MANAGER'::app_role)
    OR has_role(auth.uid(), 'COORDINATOR'::app_role)
  );

-- 5. Policies project_squads
CREATE POLICY "Users can view project squads in their scope"
  ON public.project_squads FOR SELECT
  TO authenticated
  USING (user_can_see_project(auth.uid(), project_id));

CREATE POLICY "Directors/Managers/Coordinators can manage project squads"
  ON public.project_squads FOR ALL
  TO authenticated
  USING (
    has_role(auth.uid(), 'DIRECTOR'::app_role)
    OR has_role(auth.uid(), 'MANAGER'::app_role)
    OR has_role(auth.uid(), 'COORDINATOR'::app_role)
  )
  WITH CHECK (
    has_role(auth.uid(), 'DIRECTOR'::app_role)
    OR has_role(auth.uid(), 'MANAGER'::app_role)
    OR has_role(auth.uid(), 'COORDINATOR'::app_role)
  );