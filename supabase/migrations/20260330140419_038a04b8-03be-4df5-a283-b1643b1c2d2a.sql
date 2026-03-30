
-- Function: when a task status changes, enforce dependency blocking
-- 1. If a task moves OUT of DONE → block all dependent tasks
-- 2. If a task moves TO DONE → check if dependents can be unblocked
-- 3. When moving a task to non-BLOCKED status, verify all deps are DONE first

CREATE OR REPLACE FUNCTION public.enforce_task_dependencies()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  dep_rec RECORD;
  all_deps_done BOOLEAN;
  incomplete_dep_count INT;
BEGIN
  -- CASE 1: Task moved TO DONE → check if any dependent tasks can be unblocked
  IF NEW.status = 'DONE' AND (OLD.status IS NULL OR OLD.status != 'DONE') THEN
    FOR dep_rec IN
      SELECT td.task_id 
      FROM task_dependencies td 
      WHERE td.depends_on_task_id = NEW.id
    LOOP
      -- Check if ALL dependencies of this dependent task are now DONE
      SELECT COUNT(*) = 0 INTO all_deps_done
      FROM task_dependencies td2
      JOIN tasks t ON t.id = td2.depends_on_task_id
      WHERE td2.task_id = dep_rec.task_id
        AND t.status != 'DONE';
      
      -- If all deps done and task is BLOCKED, move to TODO
      IF all_deps_done THEN
        UPDATE tasks SET status = 'TODO', updated_at = now()
        WHERE id = dep_rec.task_id AND status = 'BLOCKED';
      END IF;
    END LOOP;
  END IF;

  -- CASE 2: Task moved OUT of DONE → block dependent tasks
  IF OLD.status = 'DONE' AND NEW.status != 'DONE' THEN
    UPDATE tasks SET status = 'BLOCKED', updated_at = now()
    WHERE id IN (
      SELECT td.task_id FROM task_dependencies td WHERE td.depends_on_task_id = NEW.id
    ) AND status != 'DONE';
  END IF;

  -- CASE 3: Task trying to move to an active status (TODO, DOING) but has incomplete deps → force BLOCKED
  IF NEW.status IN ('TODO', 'DOING') AND NEW.status != OLD.status THEN
    SELECT COUNT(*) INTO incomplete_dep_count
    FROM task_dependencies td
    JOIN tasks t ON t.id = td.depends_on_task_id
    WHERE td.task_id = NEW.id
      AND t.status != 'DONE';
    
    IF incomplete_dep_count > 0 THEN
      NEW.status := 'BLOCKED';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Trigger fires BEFORE update (to potentially override status) and AFTER (to cascade)
CREATE TRIGGER trg_enforce_deps_before
  BEFORE UPDATE OF status ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION enforce_task_dependencies();

-- Also block tasks when a new dependency is created
CREATE OR REPLACE FUNCTION public.enforce_dep_on_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  dep_status TEXT;
BEGIN
  SELECT status INTO dep_status FROM tasks WHERE id = NEW.depends_on_task_id;
  IF dep_status IS NOT NULL AND dep_status != 'DONE' THEN
    UPDATE tasks SET status = 'BLOCKED', updated_at = now()
    WHERE id = NEW.task_id AND status NOT IN ('DONE', 'BLOCKED');
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_dep_on_insert
  AFTER INSERT ON task_dependencies
  FOR EACH ROW
  EXECUTE FUNCTION enforce_dep_on_insert();
