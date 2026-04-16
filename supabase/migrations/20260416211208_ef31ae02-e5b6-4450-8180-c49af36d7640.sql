CREATE OR REPLACE FUNCTION public.user_can_see_task(_user_id uuid, _task_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _profile_id uuid;
  _project_id uuid;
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

  -- Membro direto da obra (project_members) ou via squad vinculado (project_squads)
  SELECT project_id INTO _project_id FROM tasks WHERE id = _task_id;
  IF _project_id IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM project_members pm
      WHERE pm.project_id = _project_id AND pm.profile_id = _profile_id
    ) THEN
      RETURN true;
    END IF;

    IF EXISTS (
      SELECT 1
      FROM project_squads ps
      JOIN squad_members sm ON sm.squad_id = ps.squad_id
      WHERE ps.project_id = _project_id AND sm.user_id = _user_id
    ) THEN
      RETURN true;
    END IF;
  END IF;

  RETURN false;
END;
$function$;