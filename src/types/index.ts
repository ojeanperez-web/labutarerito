// ============ ENUMS ============

export type AppRole = 'DIRECTOR' | 'MANAGER' | 'COORDINATOR' | 'COLLABORATOR' | 'HR_SST';

export type TaskStatus = 'BACKLOG' | 'TODO' | 'DOING' | 'BLOCKED' | 'DONE';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export type NR1Category = 'psychosocial' | 'ergonomic' | 'safety' | 'other';

export type NR1Severity = 'low' | 'medium' | 'high' | 'critical';

export type NR1Frequency = 'once' | 'recurring';

export type NR1Status = 'NEW' | 'TRIAGED' | 'IN_ACTION' | 'CLOSED';

export type HelpRequestStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export type BlockerType = 'dependency' | 'lack_of_info' | 'priority' | 'tool' | 'person' | 'other';

export type InactivityResponse = 'continue' | 'pause' | 'forgot_close' | 'not_in_task' | 'help_request' | 'dismiss';

export type ReminderType = 'water' | 'stand_up' | 'stretch' | 'eyes_rest' | 'breathe';

export type ProgressEventType = 'started' | 'paused' | 'resumed' | 'completed' | 'reopened';

// ============ ENTITIES ============

export interface Org {
  id: string;
  name: string;
  policies: OrgPolicies;
}

export interface OrgPolicies {
  privacy_threshold: number;
  inactivity_minutes: number;
  wip_limit: number;
  reminders_defaults: Record<ReminderType, number>;
  anonymity_enabled: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  org_id: string;
  squad_id: string | null;
  manager_id: string | null;
  avatar_url?: string;
  created_at: string;
}

export interface Squad {
  id: string;
  org_id: string;
  name: string;
  director_id: string;
  manager_id: string;
}

export interface Project {
  id: string;
  org_id: string;
  name: string;
  description: string;
}

export interface Task {
  id: string;
  org_id: string;
  squad_id: string;
  project_id: string;
  created_by: string;
  owner_id: string;
  collaborator_ids: string[];
  title: string;
  description: string;
  purpose: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  estimate_minutes: number | null;
  actual_minutes: number;
  first_progress_at: string | null;
  start_at: string | null;
  completed_at: string | null;
  reopened_count: number;
  is_na?: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskDependency {
  id: string;
  task_id: string;
  depends_on_task_id: string;
}

export interface TaskChecklistItem {
  id: string;
  task_id: string;
  text: string;
  is_done: boolean;
  is_na?: boolean;
}

export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  text: string;
  created_at: string;
}

export interface TaskDecision {
  id: string;
  task_id: string;
  user_id: string;
  decision_text: string;
  created_at: string;
}

export interface DailyCheckin {
  id: string;
  user_id: string;
  org_id: string;
  date: string;
  mood_score: number;
  energy_score: number;
  focus_score: number;
  humor_score: number;
  blockers_tags: string[];
  note: string;
  created_at: string;
}

export interface DailyCheckout {
  id: string;
  user_id: string;
  org_id: string;
  date: string;
  day_score: number;
  weighted_tags: string[];
  proud_moment: string;
  note: string;
  created_at: string;
}

export interface FocusSession {
  id: string;
  user_id: string;
  org_id: string;
  task_id: string | null;
  start_at: string;
  end_at: string | null;
  minutes: number;
  interruptions_count: number;
}

export interface HelpRequest {
  id: string;
  org_id: string;
  task_id: string;
  requested_by_user_id: string;
  assigned_to_user_id: string | null;
  reason_text: string;
  blocker_type: BlockerType;
  status: HelpRequestStatus;
  created_at: string;
  resolved_at: string | null;
}

export interface InactivityEvent {
  id: string;
  user_id: string;
  org_id: string;
  task_id: string | null;
  detected_at: string;
  threshold_minutes: number;
  user_response: InactivityResponse;
  resolved_at: string | null;
}

export interface Notification {
  id: string;
  org_id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  link_url: string;
  is_read: boolean;
  created_at: string;
}

export interface TaskStatusEvent {
  id: string;
  task_id: string;
  user_id: string;
  from_status: TaskStatus | null;
  to_status: TaskStatus;
  changed_at: string;
}

export interface NR1Report {
  id: string;
  org_id: string;
  created_by_user_id: string | null;
  is_anonymous: boolean;
  squad_id: string;
  category: NR1Category;
  severity: NR1Severity;
  frequency: NR1Frequency;
  description: string;
  status: NR1Status;
  created_at: string;
}

export interface NR1Action {
  id: string;
  report_id: string;
  owner_id: string;
  action_text: string;
  due_date: string;
  status: 'pending' | 'in_progress' | 'done';
  evidence_text: string;
  closed_at: string | null;
}

export interface Reminder {
  id: string;
  user_id: string;
  org_id: string;
  type: ReminderType;
  interval_minutes: number;
  quiet_hours: { start: string; end: string };
  enabled: boolean;
  meeting_mode_enabled: boolean;
}

// ============ PROJECT / OBRA TYPES ============

export type ProjectStatus = 'MARKET_RESEARCH' | 'FEASIBILITY_STUDY' | 'MUNICIPAL_APPROVAL' | 'STATE_APPROVAL' | 'INCORPORATION' | 'PLANNING' | 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD';

export type MeasurementStatus = 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'PAID';

export interface Measurement {
  id: string;
  project_id: string;
  period: string;
  value: number;
  status: MeasurementStatus;
  items: string;
  created_at: string;
}

export interface TimesheetEntry {
  id: string;
  user_id: string;
  project_id: string;
  date: string;
  hours: number;
  activity_description: string;
}
