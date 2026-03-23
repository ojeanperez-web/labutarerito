
-- Function to create cascading notifications on task events
CREATE OR REPLACE FUNCTION public.notify_on_task_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  creator_name TEXT;
  task_title TEXT;
  squad_rec RECORD;
  member_rec RECORD;
  coord_user_id UUID;
BEGIN
  task_title := NEW.title;

  -- Get creator name
  SELECT name INTO creator_name FROM profiles WHERE id = NEW.created_by;
  IF creator_name IS NULL THEN creator_name := 'Alguém'; END IF;

  -- ON INSERT: notify coordinator(s) of the task's squad
  IF TG_OP = 'INSERT' AND NEW.squad_id IS NOT NULL THEN
    -- Find squad members who are coordinators
    FOR member_rec IN
      SELECT sm.user_id
      FROM squad_members sm
      JOIN user_roles ur ON ur.user_id = sm.user_id
      WHERE sm.squad_id = NEW.squad_id
        AND ur.role = 'COORDINATOR'
        AND sm.user_id != NEW.created_by  -- don't notify yourself
    LOOP
      INSERT INTO notifications (user_id, type, title, body, link_url)
      VALUES (
        member_rec.user_id,
        'task_created',
        'Nova tarefa criada',
        creator_name || ' criou a tarefa "' || task_title || '"',
        '/tarefas'
      );
    END LOOP;
  END IF;

  -- ON UPDATE: notify new owner when assigned
  IF TG_OP = 'UPDATE' THEN
    -- Owner changed
    IF (OLD.owner_id IS DISTINCT FROM NEW.owner_id) AND NEW.owner_id IS NOT NULL THEN
      -- Get the user_id from the profile
      SELECT user_id INTO coord_user_id FROM profiles WHERE id = NEW.owner_id;
      IF coord_user_id IS NOT NULL AND coord_user_id != (SELECT user_id FROM profiles WHERE id = NEW.created_by) THEN
        INSERT INTO notifications (user_id, type, title, body, link_url)
        VALUES (
          coord_user_id,
          'task_assigned',
          'Tarefa atribuída a você',
          'Você foi designado responsável pela tarefa "' || task_title || '"',
          '/tarefas'
        );
      END IF;
    END IF;

    -- Collaborators added
    IF OLD.collaborator_ids IS DISTINCT FROM NEW.collaborator_ids AND NEW.collaborator_ids IS NOT NULL THEN
      DECLARE
        new_collab UUID;
        old_ids UUID[] := COALESCE(OLD.collaborator_ids, '{}');
      BEGIN
        FOREACH new_collab IN ARRAY NEW.collaborator_ids
        LOOP
          IF NOT (new_collab = ANY(old_ids)) THEN
            SELECT user_id INTO coord_user_id FROM profiles WHERE id = new_collab;
            IF coord_user_id IS NOT NULL THEN
              INSERT INTO notifications (user_id, type, title, body, link_url)
              VALUES (
                coord_user_id,
                'task_collaborator',
                'Você foi adicionado como colaborador',
                'Você foi adicionado à tarefa "' || task_title || '"',
                '/tarefas'
              );
            END IF;
          END IF;
        END LOOP;
      END;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Create the trigger
CREATE TRIGGER trg_notify_on_task_change
  AFTER INSERT OR UPDATE ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_task_change();
