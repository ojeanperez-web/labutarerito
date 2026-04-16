
-- ============================================================
-- Helper: user_can_see_project
-- ============================================================
CREATE OR REPLACE FUNCTION public.user_can_see_project(_user_id uuid, _project_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _profile_id uuid;
BEGIN
  -- Diretores e Gerentes veem tudo
  IF has_role(_user_id, 'DIRECTOR'::app_role) OR has_role(_user_id, 'MANAGER'::app_role) THEN
    RETURN true;
  END IF;

  -- Resolve profile id once
  SELECT id INTO _profile_id FROM profiles WHERE user_id = _user_id LIMIT 1;
  IF _profile_id IS NULL THEN
    RETURN false;
  END IF;

  -- Responsável direto pelo projeto
  IF EXISTS (SELECT 1 FROM projects WHERE id = _project_id AND responsible_id = _profile_id) THEN
    RETURN true;
  END IF;

  -- Membro do squad do projeto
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

-- ============================================================
-- Helper: user_can_see_task
-- ============================================================
CREATE OR REPLACE FUNCTION public.user_can_see_task(_user_id uuid, _task_id uuid)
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

  -- Owner, creator ou collaborator
  IF EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = _task_id
      AND (
        t.owner_id = _profile_id
        OR t.created_by = _profile_id
        OR _profile_id = ANY(COALESCE(t.collaborator_ids, '{}'::uuid[]))
      )
  ) THEN
    RETURN true;
  END IF;

  -- Membro de squad vinculado à task (task_squads)
  IF EXISTS (
    SELECT 1
    FROM task_squads ts
    JOIN squad_members sm ON sm.squad_id = ts.squad_id
    WHERE ts.task_id = _task_id
      AND sm.user_id = _user_id
  ) THEN
    RETURN true;
  END IF;

  -- Assignee/collaborator de algum checklist item da task
  IF EXISTS (
    SELECT 1 FROM task_checklist_items ci
    WHERE ci.task_id = _task_id
      AND (ci.assigned_to = _profile_id OR _profile_id = ANY(COALESCE(ci.collaborator_ids, '{}'::uuid[])))
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- ============================================================
-- PROJECTS: SELECT por hierarquia
-- ============================================================
DROP POLICY IF EXISTS "Authenticated can view projects" ON public.projects;

CREATE POLICY "Users can view projects in their scope"
ON public.projects
FOR SELECT
TO authenticated
USING (public.user_can_see_project(auth.uid(), id));

-- ============================================================
-- TASKS: SELECT por hierarquia
-- ============================================================
DROP POLICY IF EXISTS "Authenticated can view tasks" ON public.tasks;

CREATE POLICY "Users can view tasks in their scope"
ON public.tasks
FOR SELECT
TO authenticated
USING (public.user_can_see_task(auth.uid(), id));

-- ============================================================
-- PROJECT_PHASES: SELECT por hierarquia (via projeto)
-- ============================================================
DROP POLICY IF EXISTS "Authenticated can view project phases" ON public.project_phases;

CREATE POLICY "Users can view project phases in their scope"
ON public.project_phases
FOR SELECT
TO authenticated
USING (public.user_can_see_project(auth.uid(), project_id));

-- ============================================================
-- BUDGET_ITEMS: SELECT por hierarquia (via projeto)
-- ============================================================
DROP POLICY IF EXISTS "Authenticated can view budget items" ON public.budget_items;

CREATE POLICY "Users can view budget items in their scope"
ON public.budget_items
FOR SELECT
TO authenticated
USING (public.user_can_see_project(auth.uid(), project_id));

-- ============================================================
-- MEASUREMENTS: SELECT por hierarquia (via projeto)
-- ============================================================
DROP POLICY IF EXISTS "Authenticated can view measurements" ON public.measurements;

CREATE POLICY "Users can view measurements in their scope"
ON public.measurements
FOR SELECT
TO authenticated
USING (public.user_can_see_project(auth.uid(), project_id));

-- ============================================================
-- TASK_CHECKLIST_ITEMS: SELECT por hierarquia (via task)
-- ============================================================
DROP POLICY IF EXISTS "Auth can view checklist items" ON public.task_checklist_items;
DROP POLICY IF EXISTS "Auth can manage checklist items" ON public.task_checklist_items;

CREATE POLICY "Users can view checklist items in their scope"
ON public.task_checklist_items
FOR SELECT
TO authenticated
USING (
  public.user_can_see_task(auth.uid(), task_id)
  OR assigned_to IN (SELECT id FROM profiles WHERE user_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.user_id = auth.uid()
      AND p.id = ANY(COALESCE(collaborator_ids, '{}'::uuid[]))
  )
);

-- Manter possibilidade de gerenciar (insert/update/delete) para gestão e quem tem acesso à task
CREATE POLICY "Users can manage checklist items in their scope"
ON public.task_checklist_items
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
  OR public.user_can_see_task(auth.uid(), task_id)
)
WITH CHECK (
  has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
  OR public.user_can_see_task(auth.uid(), task_id)
);

-- ============================================================
-- TASK_SQUADS: SELECT via task
-- ============================================================
DROP POLICY IF EXISTS "Authenticated can view task squads" ON public.task_squads;

CREATE POLICY "Users can view task squads in their scope"
ON public.task_squads
FOR SELECT
TO authenticated
USING (public.user_can_see_task(auth.uid(), task_id));

-- ============================================================
-- TASK_DEPENDENCIES: SELECT via task
-- ============================================================
DROP POLICY IF EXISTS "Auth can view dependencies" ON public.task_dependencies;
DROP POLICY IF EXISTS "Auth can manage dependencies" ON public.task_dependencies;

CREATE POLICY "Users can view task dependencies in their scope"
ON public.task_dependencies
FOR SELECT
TO authenticated
USING (public.user_can_see_task(auth.uid(), task_id));

CREATE POLICY "Users can manage task dependencies in their scope"
ON public.task_dependencies
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
  OR public.user_can_see_task(auth.uid(), task_id)
)
WITH CHECK (
  has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
  OR public.user_can_see_task(auth.uid(), task_id)
);

-- ============================================================
-- TASK_STATUS_EVENTS: SELECT via task
-- ============================================================
DROP POLICY IF EXISTS "Auth can view task status events" ON public.task_status_events;

CREATE POLICY "Users can view task status events in their scope"
ON public.task_status_events
FOR SELECT
TO authenticated
USING (public.user_can_see_task(auth.uid(), task_id));

-- ============================================================
-- TASK_COMMENTS: SELECT via task
-- ============================================================
DROP POLICY IF EXISTS "Auth can view comments" ON public.task_comments;

CREATE POLICY "Users can view task comments in their scope"
ON public.task_comments
FOR SELECT
TO authenticated
USING (public.user_can_see_task(auth.uid(), task_id));

-- ============================================================
-- TASK_DECISIONS: SELECT via task
-- ============================================================
DROP POLICY IF EXISTS "Auth can view decisions" ON public.task_decisions;

CREATE POLICY "Users can view task decisions in their scope"
ON public.task_decisions
FOR SELECT
TO authenticated
USING (public.user_can_see_task(auth.uid(), task_id));
