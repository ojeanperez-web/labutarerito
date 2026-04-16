
The user wants multi-person assignment on tasks AND checklist items, while keeping a single "responsible" person.

**Current state:**
- `tasks` already has `owner_id` (responsible) + `collaborator_ids` (uuid[]) — multi-person already supported on tasks at the data level. Need to verify the UI exposes it well.
- `task_checklist_items` has only `assigned_to` (single uuid) — need to add multi-assignment support while keeping the primary responsible.

Let me check the current UI for both.
