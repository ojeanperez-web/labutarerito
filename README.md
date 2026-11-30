# Rito Flow: Clareza e Bem-Estar

You are building a web app called “Rito Flow”. It is a productivity platform with an embedded wellbeing layer and NR-1 aligned prevention tools.
CODE IN ENGLISH. ALL UI TEXTS / LABELS / BUTTONS IN PT-BR.




BRAND & TONE:
- Brand promise: “Clareza para entregar. Ritmo para viver.”
- The app must feel supportive: it “faz com a pessoa”, not only “cobra”.
- Avoid policing language. Use calm, human microcopy.




ROLES & PERMISSIONS (RBAC):
Roles: DIRECTOR, MANAGER, COORDINATOR, COLLABORATOR, HR_SST (optional).
Hierarchy:
- DIRECTOR: can see dashboards for all squads and individuals; can create tasks for anyone; manages org settings.
- MANAGER: can create tasks for their squads; can view squad + individual dashboards for members inside their squads.
- COORDINATOR: can create tasks for their direct collaborators; can view dashboards for their scope.
- COLLABORATOR: can manage own tasks and collaborations; sees own personal analytics.
- HR_SST: handles NR-1 reports/triage/action plans and aggregated dashboards.
Access rules:
- A user can only see productivity details (individual) of users inside their scope (director org-wide, manager squad-level, coordinator direct reports).
- A collaborator never sees other people’s dashboards unless explicitly granted.
- Wellbeing entries are PRIVATE per user; leaders never see individual wellbeing answers.




PRIVACY GUARANTEE (CRITICAL):
- Wellbeing check-ins/check-outs are PRIVATE by default.
- Leadership dashboards show ONLY aggregated wellbeing trends (never individual) and only if sample size >= org privacy threshold (default 5).
- Productivity dashboards may show individual productivity metrics (tasks, times, throughput) as requested.
- Clearly explain “Quem vê o quê?” in Settings and Onboarding.




CORE MODULES / NAV:
Sidebar (PT-BR):
1) “Meu Dia”
2) “Tarefas”
3) “Dashboards”
4) “Ritmo”
5) “NR-1”
6) “Configurações”




KEY UX CONCEPTS (LANGUAGE MUST BE CONSISTENT):
- “Abrir meu Rito” (start-of-day)
- “Entrar em Flow” (focus session)
- “Rito de Pausa” (break reminders)
- “Fechar meu Rito” (end-of-day)




MAIN PAGES:
A) Auth: login/signup
B) Onboarding wizard by role
   - Directors: set org, squads, policies
   - Managers: confirm squads, team setup
   - Coordinators: confirm direct reports
   - Collaborators: configure reminders + explain privacy
   - Include “Manifesto do Rito Flow” screen (short) + “Quem vê o quê?” explanation.
C) Meu Dia (Collaborator home)
   - Start-of-day check-in (<=60s)
   - Top 3 priorities
   - Focus timer (“Entrar em Flow”)
   - Break reminders
   - Inactivity detection + gentle modal after 30 min
   - End-of-day check-out (<=60s)
D) Tarefas
   - Views: Board (Kanban), List, Timeline
   - Task detail drawer: title, purpose, description, owner, collaborators, squad, project, priority, due date, estimate vs actual, attachments, checklist, comments, decisions, dependencies, status, status history.
E) Dashboards (Managers/Directors/Coordinators)
   - “Produtividade por Squad”
   - “Produtividade por Colaborador”
   - Drill-down squad -> person -> tasks list
   - Filters: date range, squad, person, project, priority
F) Ritmo (Analytics)
   - Personal analytics: focus time, interruptions, blockers, streaks, load
   - Team analytics: capacity planned vs available, WIP, bottlenecks, cycle time, throughput, friction index
G) NR-1
   - Report intake (optional anonymity)
   - Workflow + action plan + evidence + close
   - Aggregated dashboards (heatmap/trends/SLA)
H) Configurações/Admin
   - Org policies: inactivity threshold, privacy threshold, WIP limit, reminders defaults, anonymity enabled
   - User settings: reminder intervals, quiet hours, meeting mode, “do not nudge again today”




TASK MANAGEMENT REQUIREMENTS:
- Tasks: time tracking, attachments, sequencing (dependencies), checklists, comments, decisions, priority, due date, owner, collaborators, status.
- Statuses: BACKLOG, TODO, DOING, BLOCKED, DONE.
- Dependencies: BLOCKED if dependency not completed.
- Templates: create templates with default checklist + estimate + sections.




TIME TRACKING & FOCUS:
- Focus sessions (25/50 customizable).
- Link a focus session to a task.
- Track interruptions count, focus minutes/day/week.
- Allow quick “Registrar bloqueio” reason.




INACTIVITY DETECTION (CRITICAL FEATURE):
Goal: if user is inactive in the tool for 30 minutes, show a gentle modal asking if everything is ok and whether they are still working on the task (or forgot to close it).
Definition of inactivity:
- no interaction events (click/keypress/mouse/route changes) AND
- no active focus session running AND
- if a task is in DOING for the user (or time tracking is running), we treat it as possibly “left open”.
Org configurable threshold default = 30 minutes (range 15–60).




When threshold is reached, show modal (PT-BR):
Title: “Tudo certo por aí?”
Body: “Faz um tempo que você não interage com o Rito Flow. Você continua nessa tarefa, quer pausar, ou esqueceu de fechar?”
Buttons:
1) “Continuo na tarefa” -> keep task DOING; log event as CONTINUE.
2) “Vou pausar” -> pause time tracking and/or end focus session; optionally keep status DOING but paused flag OR move to TODO (org policy).
3) “Esqueci de fechar” -> confirm then set task to DONE; stop tracking.
4) “Não estou em tarefa agora” -> stop tracking; clear active task.
5) “Pedir ajuda” -> open short form:
   - Prompt: “O que está te travando?” (text)
   - Optional dropdown: “Tipo de bloqueio” (Dependência / Falta de info / Prioridade / Ferramenta / Pessoa / Outro)
   - Optional: select whom to notify (default: manager/coordinator) within scope
   - On submit: create a HELP_REQUEST record, set task status to BLOCKED (if appropriate), notify selected leader(s).
Also include:
- Toggle: “Não mostrar novamente hoje”
- Secondary action: “Dispensar” (logs DISMISS but still records detection)




HELP REQUEST FLOW (NEW FEATURE):
- Collaborator can create help requests from the inactivity modal and also from task detail.
- Leaders see a “Pedidos de Ajuda” inbox (Dashboard widget + list page).
- Each help request: task link, user, reason, time, status (OPEN/IN_PROGRESS/RESOLVED), comments.
- Resolution: leader can comment and mark as resolved; collaborator gets notification and prompt to resume.




BREAK REMINDERS:
- Reminder types: water, stand up, stretch, eyes rest, breathe.
- User configurable: interval, quiet hours, meeting mode.
- Friendly microcopy (PT-BR). No childish gamification.
- Optional streaks: “dias cuidando do ritmo” (subtle).




WELLBEING LAYER (SUPPORTIVE):
Start-of-day check-in (<=60 seconds):
- Button: “Abrir meu Rito”
- Questions (PT-BR):
  1) “Como você está chegando hoje?” (1–5)
  2) “Energia” (1–5), “Foco” (1–5), “Humor” (1–5)
  3) “O que pode te atrapalhar hoje?” (tags)
  4) “Meta de honra do dia” (1 short sentence)
End-of-day check-out (<=60 seconds):
- Button: “Fechar meu Rito”
- Questions:
  1) “Como foi o dia de verdade?” (1–5)
  2) “O que pesou?” (tags)
  3) “O que deu orgulho?” (one line)
  4) “Quer registrar algo importante?” (optional link to NR-1)
Rules:
- Only the user sees their detailed answers.
- Leaders see aggregated trends only if threshold met.




NR-1 MODULE:
- Intake form:
  - Category: psychosocial, ergonomic, safety, other
  - Severity: low/med/high/critical
  - Frequency: once/recurring
  - Description + attachments
  - Optional anonymity (org policy)
  - Squad/team + date/time
- Workflow:
  NEW -> TRIAGED -> IN_ACTION -> CLOSED
- Action plan:
  owner, action_text, due_date, evidence, status
- Dash:
  aggregated heatmap by squad, trend line, SLA compliance, open actions




PRODUCTIVITY DASHBOARDS (CRITICAL FEATURE):
Managers need dashboards split by squads and individuals.




Dashboards must include:




1) “Produtividade por Squad”:
Filters: date range, squad, project.
KPIs:
- Completed tasks
- Throughput (tasks/week)
- Avg cycle time (created -> done)
- Avg lead time (first progressed -> done)
- On-time rate (% done before due date)
- Blocked time (% time tasks are blocked)
- Focus minutes total (aggregated)
- Avg WIP (tasks in DOING)
- Reopen rate (reopened_count)
- “Índice de fricção” (computed)
Visuals:
- Time series charts for throughput, cycle time, on-time rate
- Table by squad members: completed, cycle time, focus minutes, blocked time, help requests opened




2) “Produtividade por Colaborador”:
Filters: date range, person, squad, project.
KPIs:
- Completed tasks
- Avg cycle time
- On-time rate
- Focus minutes
- Interruptions
- Blocked time
- Active tasks count
- Help requests count + resolution time
Table:
- Task list with status, due date, estimate vs actual, time tracked, blockers, dependencies




3) Drill-down:
- Squad -> click person -> Individual dashboard
- Metrics -> click -> show underlying tasks list




COMPUTED METRICS & EVENT LOGGING (REQUIRED FOR ACCURACY):
To compute blocked time, lead time, and productivity precisely, implement:
- task_status_events: id, task_id, user_id, from_status, to_status, changed_at
- task_progress_events: id, task_id, user_id, event_type (started/paused/resumed/completed/reopened), occurred_at
- inactivity_events: store detection + response
- help_requests: store open/resolve timestamps




METRIC DEFINITIONS:
- Cycle time: created_at -> completed_at
- Lead time: first time moved into TODO/DOING -> completed_at (store first_progress_at)
- On-time: completed_at <= due_date
- Blocked time: sum time in BLOCKED status from task_status_events
- WIP: avg count of DOING tasks per user (daily snapshots or computed)
- Friction index: weighted score combining:
  - interruptions rate
  - urgent/critical ratio
  - blocked time ratio
  - reopen rate
  - help requests frequency
Make it transparent: show formula tooltip in UI.




DATA MODEL (DATABASE TABLES):
- users: id, name, email, role, org_id, squad_id, manager_id, created_at
- orgs: id, name, policies_json (privacy_threshold, inactivity_minutes, wip_limit, reminders_defaults, anonymity_enabled)
- squads: id, org_id, name, director_id, manager_id
- projects: id, org_id, name, description
- tasks: id, org_id, squad_id, project_id, created_by, owner_id, title, description, purpose, priority (low/med/high/critical), status, due_date, estimate_minutes, actual_minutes, first_progress_at, start_at, completed_at, reopened_count, created_at, updated_at
- task_dependencies: id, task_id, depends_on_task_id
- task_checklist_items: id, task_id, text, is_done
- task_comments: id, task_id, user_id, text, created_at
- task_decisions: id, task_id, user_id, decision_text, created_at
- attachments: id, org_id, entity_type (task/nr1), entity_id, file_url, file_name, uploaded_by, created_at
- daily_checkins: id, user_id, org_id, date, mood_score, energy_score, focus_score, blockers_tags_json, note, created_at
- daily_checkouts: id, user_id, org_id, date, day_score, weighted_tags_json, proud_moment, note, created_at
- focus_sessions: id, user_id, org_id, task_id nullable, start_at, end_at, minutes, interruptions_count
- reminders: id, user_id, org_id, type, interval_minutes, quiet_hours_json, enabled, meeting_mode_enabled
- inactivity_events: id, user_id, org_id, task_id nullable, detected_at, threshold_minutes, user_response (continue/pause/forgot_close/not_in_task/help_request/dismiss), resolved_at
- help_requests: id, org_id, task_id, requested_by_user_id, assigned_to_user_id nullable, reason_text, blocker_type, status (open/in_progress/resolved), created_at, resolved_at
- notifications: id, org_id, user_id, type, title, body, link_url, is_read, created_at
- task_status_events: id, task_id, user_id, from_status, to_status, changed_at
- task_progress_events: id, task_id, user_id, event_type, occurred_at
- nr1_reports: id, org_id, created_by_user_id nullable, is_anonymous, squad_id, category, severity, frequency, description, status, created_at
- nr1_actions: id, report_id, owner_id, action_text, due_date, status, evidence_text, closed_at




UI COPY (PT-BR) REQUIRED STRINGS:
- “Rito Flow”
- “Abrir meu Rito”
- “Entrar em Flow”
- “Rito de Pausa”
- “Fechar meu Rito”
- “Tudo certo por aí?”
- “Continuo na tarefa”
- “Vou pausar”
- “Esqueci de fechar”
- “Não estou em tarefa agora”
- “Pedir ajuda”
- “O que está te travando?”
- “Pedidos de Ajuda”
- “Produtividade por Squad”
- “Produtividade por Colaborador”
- “Índice de fricção”
- “Quem vê o quê?”
- “Aqui a gente mede entrega — e protege gente.”




DESIGN REQUIREMENTS:
- Modern, calm, high usability.
- Kanban drag & drop.
- Clear charts and tables.
- Responsive layouts.
- Add tooltips for metrics definitions.




DELIVERABLE:
Implement the app end-to-end with authentication, RBAC, database, pages above, CRUD for squads/projects/tasks, attachments, templates, time tracking, focus sessions, break reminders, inactivity detection modal, help requests flow with notifications, productivity dashboards (squad + individual), wellbeing layer (private), NR-1 workflow, and seed demo data.
All UI texts in PT-BR; code in English.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://labutarerito.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0ef51dd5-c876-4275-927a-3c867b31bffc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
