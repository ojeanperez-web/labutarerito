-- Add is_na column to tasks
ALTER TABLE public.tasks
ADD COLUMN IF NOT EXISTS is_na boolean NOT NULL DEFAULT false;

-- Add is_na column to checklist items
ALTER TABLE public.task_checklist_items
ADD COLUMN IF NOT EXISTS is_na boolean NOT NULL DEFAULT false;

-- Update progress recalculation to exclude N/A tasks
CREATE OR REPLACE FUNCTION public.recalculate_phase_progress()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_phase_id uuid;
  v_project_id uuid;
  v_total int;
  v_done int;
  v_phase_progress int;
  phase_rec RECORD;
  v_total_tasks int := 0;
  v_total_done int := 0;
BEGIN
  v_phase_id := COALESCE(NEW.phase_id, OLD.phase_id);
  IF v_phase_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT project_id INTO v_project_id FROM project_phases WHERE id = v_phase_id;
  IF v_project_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Exclude N/A tasks from progress calculation
  SELECT COUNT(*), COUNT(*) FILTER (WHERE status = 'DONE')
  INTO v_total, v_done
  FROM tasks WHERE phase_id = v_phase_id AND is_na = false;

  IF v_total > 0 THEN
    v_phase_progress := ROUND((v_done::numeric / v_total::numeric) * 100);
  ELSE
    v_phase_progress := 0;
  END IF;

  UPDATE project_phases SET progress_percent = v_phase_progress, updated_at = now()
  WHERE id = v_phase_id;

  IF TG_OP = 'UPDATE' AND OLD.phase_id IS DISTINCT FROM NEW.phase_id AND OLD.phase_id IS NOT NULL THEN
    SELECT COUNT(*), COUNT(*) FILTER (WHERE status = 'DONE')
    INTO v_total, v_done
    FROM tasks WHERE phase_id = OLD.phase_id AND is_na = false;
    
    IF v_total > 0 THEN
      v_phase_progress := ROUND((v_done::numeric / v_total::numeric) * 100);
    ELSE
      v_phase_progress := 0;
    END IF;
    
    UPDATE project_phases SET progress_percent = v_phase_progress, updated_at = now()
    WHERE id = OLD.phase_id;
  END IF;

  FOR phase_rec IN
    SELECT pp.id, pp.progress_percent,
           (SELECT COUNT(*) FROM tasks t WHERE t.phase_id = pp.id AND t.is_na = false) as task_count
    FROM project_phases pp WHERE pp.project_id = v_project_id
  LOOP
    v_total_tasks := v_total_tasks + phase_rec.task_count;
    v_total_done := v_total_done + ROUND(phase_rec.task_count * phase_rec.progress_percent / 100.0);
  END LOOP;

  IF v_total_tasks > 0 THEN
    UPDATE projects SET progress_percent = ROUND((v_total_done::numeric / v_total_tasks::numeric) * 100), updated_at = now()
    WHERE id = v_project_id;
  ELSE
    UPDATE projects SET progress_percent = 0, updated_at = now()
    WHERE id = v_project_id;
  END IF;

  RETURN NEW;
END;
$function$;