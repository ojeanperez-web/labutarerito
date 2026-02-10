import type {
  Org, User, Squad, Project, Task, TaskChecklistItem,
  TaskComment, FocusSession, DailyCheckin, DailyCheckout,
  HelpRequest, NR1Report, NR1Action, Notification, TaskStatusEvent,
} from '@/types';

// ============ ORG ============

export const mockOrg: Org = {
  id: 'org-1',
  name: 'Rito Demo',
  policies: {
    privacy_threshold: 5,
    inactivity_minutes: 30,
    wip_limit: 3,
    reminders_defaults: { water: 60, stand_up: 45, stretch: 90, eyes_rest: 30, breathe: 120 },
    anonymity_enabled: true,
  },
};

// ============ USERS ============

export const mockUsers: User[] = [
  { id: 'u1', name: 'Ana Diretora', email: 'ana@rito.dev', role: 'DIRECTOR', org_id: 'org-1', squad_id: null, manager_id: null, avatar_url: '', created_at: '2025-01-01' },
  { id: 'u2', name: 'Bruno Gerente', email: 'bruno@rito.dev', role: 'MANAGER', org_id: 'org-1', squad_id: 'sq-1', manager_id: 'u1', avatar_url: '', created_at: '2025-01-02' },
  { id: 'u3', name: 'Carla Coordenadora', email: 'carla@rito.dev', role: 'COORDINATOR', org_id: 'org-1', squad_id: 'sq-1', manager_id: 'u2', avatar_url: '', created_at: '2025-01-03' },
  { id: 'u4', name: 'Diego Colaborador', email: 'diego@rito.dev', role: 'COLLABORATOR', org_id: 'org-1', squad_id: 'sq-1', manager_id: 'u3', avatar_url: '', created_at: '2025-01-04' },
  { id: 'u5', name: 'Elena Colaboradora', email: 'elena@rito.dev', role: 'COLLABORATOR', org_id: 'org-1', squad_id: 'sq-1', manager_id: 'u3', avatar_url: '', created_at: '2025-01-05' },
  { id: 'u6', name: 'Felipe Colaborador', email: 'felipe@rito.dev', role: 'COLLABORATOR', org_id: 'org-1', squad_id: 'sq-2', manager_id: 'u7', avatar_url: '', created_at: '2025-01-06' },
  { id: 'u7', name: 'Gabi Coordenadora', email: 'gabi@rito.dev', role: 'COORDINATOR', org_id: 'org-1', squad_id: 'sq-2', manager_id: 'u2', avatar_url: '', created_at: '2025-01-07' },
  { id: 'u8', name: 'Helena RH', email: 'helena@rito.dev', role: 'HR_SST', org_id: 'org-1', squad_id: null, manager_id: null, avatar_url: '', created_at: '2025-01-08' },
];

export const mockCurrentUser = mockUsers[3]; // Diego - COLLABORATOR

// ============ SQUADS ============

export const mockSquads: Squad[] = [
  { id: 'sq-1', org_id: 'org-1', name: 'Produto', director_id: 'u1', manager_id: 'u2' },
  { id: 'sq-2', org_id: 'org-1', name: 'Engenharia', director_id: 'u1', manager_id: 'u2' },
];

// ============ PROJECTS ============

export const mockProjects: Project[] = [
  { id: 'p-1', org_id: 'org-1', name: 'App Mobile v2', description: 'Redesign do app mobile' },
  { id: 'p-2', org_id: 'org-1', name: 'Plataforma Web', description: 'Nova plataforma web' },
  { id: 'p-3', org_id: 'org-1', name: 'Integração ERP', description: 'Integração com sistema ERP' },
];

// ============ TASKS ============

const today = new Date();
const d = (offset: number) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + offset);
  return dt.toISOString().split('T')[0];
};

export const mockTasks: Task[] = [
  { id: 't1', org_id: 'org-1', squad_id: 'sq-1', project_id: 'p-1', created_by: 'u3', owner_id: 'u4', collaborator_ids: ['u5'], title: 'Redesenhar tela de login', description: 'Criar nova UI para login com biometria', purpose: 'Melhorar conversão de novos usuários', priority: 'high', status: 'DOING', due_date: d(3), estimate_minutes: 480, actual_minutes: 240, first_progress_at: d(-2), start_at: d(-2), completed_at: null, reopened_count: 0, created_at: d(-5), updated_at: d(-1) },
  { id: 't2', org_id: 'org-1', squad_id: 'sq-1', project_id: 'p-1', created_by: 'u3', owner_id: 'u4', collaborator_ids: [], title: 'Implementar onboarding', description: 'Fluxo de onboarding para novos usuários', purpose: 'Reduzir churn nos primeiros 7 dias', priority: 'medium', status: 'TODO', due_date: d(7), estimate_minutes: 960, actual_minutes: 0, first_progress_at: null, start_at: null, completed_at: null, reopened_count: 0, created_at: d(-3), updated_at: d(-3) },
  { id: 't3', org_id: 'org-1', squad_id: 'sq-1', project_id: 'p-2', created_by: 'u2', owner_id: 'u5', collaborator_ids: ['u4'], title: 'API de notificações push', description: 'Integrar com Firebase Cloud Messaging', purpose: 'Engajar usuários com notificações relevantes', priority: 'high', status: 'BLOCKED', due_date: d(2), estimate_minutes: 600, actual_minutes: 320, first_progress_at: d(-4), start_at: d(-4), completed_at: null, reopened_count: 1, created_at: d(-7), updated_at: d(0) },
  { id: 't4', org_id: 'org-1', squad_id: 'sq-1', project_id: 'p-1', created_by: 'u3', owner_id: 'u4', collaborator_ids: [], title: 'Testes de acessibilidade', description: 'Rodar testes de acessibilidade WCAG 2.1', purpose: 'Garantir inclusão digital', priority: 'low', status: 'BACKLOG', due_date: d(14), estimate_minutes: 240, actual_minutes: 0, first_progress_at: null, start_at: null, completed_at: null, reopened_count: 0, created_at: d(-2), updated_at: d(-2) },
  { id: 't5', org_id: 'org-1', squad_id: 'sq-1', project_id: 'p-2', created_by: 'u2', owner_id: 'u5', collaborator_ids: [], title: 'Dashboard de analytics', description: 'Visualização de métricas de uso', purpose: 'Permitir decisões data-driven', priority: 'medium', status: 'DONE', due_date: d(-1), estimate_minutes: 720, actual_minutes: 680, first_progress_at: d(-10), start_at: d(-10), completed_at: d(-1), reopened_count: 0, created_at: d(-14), updated_at: d(-1) },
  { id: 't6', org_id: 'org-1', squad_id: 'sq-2', project_id: 'p-3', created_by: 'u7', owner_id: 'u6', collaborator_ids: [], title: 'Mapear endpoints ERP', description: 'Documentar todos os endpoints disponíveis', purpose: 'Base para integração técnica', priority: 'critical', status: 'DOING', due_date: d(1), estimate_minutes: 360, actual_minutes: 280, first_progress_at: d(-3), start_at: d(-3), completed_at: null, reopened_count: 0, created_at: d(-5), updated_at: d(0) },
  { id: 't7', org_id: 'org-1', squad_id: 'sq-2', project_id: 'p-3', created_by: 'u7', owner_id: 'u6', collaborator_ids: [], title: 'Autenticação OAuth ERP', description: 'Implementar fluxo OAuth com ERP', purpose: 'Segurança na integração', priority: 'high', status: 'TODO', due_date: d(5), estimate_minutes: 480, actual_minutes: 0, first_progress_at: null, start_at: null, completed_at: null, reopened_count: 0, created_at: d(-2), updated_at: d(-2) },
  { id: 't8', org_id: 'org-1', squad_id: 'sq-1', project_id: 'p-1', created_by: 'u3', owner_id: 'u4', collaborator_ids: ['u5'], title: 'Corrigir bug de cache', description: 'Cache de imagens não invalida corretamente', purpose: 'Evitar dados stale para o usuário', priority: 'critical', status: 'DONE', due_date: d(-3), estimate_minutes: 120, actual_minutes: 90, first_progress_at: d(-4), start_at: d(-4), completed_at: d(-3), reopened_count: 0, created_at: d(-5), updated_at: d(-3) },
];

// ============ CHECKLIST ============

export const mockChecklists: TaskChecklistItem[] = [
  { id: 'cl1', task_id: 't1', text: 'Criar wireframe', is_done: true },
  { id: 'cl2', task_id: 't1', text: 'Implementar UI', is_done: true },
  { id: 'cl3', task_id: 't1', text: 'Integrar biometria', is_done: false },
  { id: 'cl4', task_id: 't1', text: 'Testes', is_done: false },
];

// ============ COMMENTS ============

export const mockComments: TaskComment[] = [
  { id: 'cm1', task_id: 't1', user_id: 'u4', text: 'Wireframe aprovado pela Carla', created_at: d(-3) },
  { id: 'cm2', task_id: 't1', user_id: 'u3', text: 'Ótimo trabalho! Seguir com implementação.', created_at: d(-2) },
  { id: 'cm3', task_id: 't3', user_id: 'u5', text: 'Bloqueado esperando credenciais do Firebase', created_at: d(-1) },
];

// ============ FOCUS SESSIONS ============

export const mockFocusSessions: FocusSession[] = [
  { id: 'fs1', user_id: 'u4', org_id: 'org-1', task_id: 't1', start_at: `${d(0)}T09:00:00`, end_at: `${d(0)}T09:50:00`, minutes: 50, interruptions_count: 1 },
  { id: 'fs2', user_id: 'u4', org_id: 'org-1', task_id: 't1', start_at: `${d(-1)}T14:00:00`, end_at: `${d(-1)}T14:25:00`, minutes: 25, interruptions_count: 0 },
  { id: 'fs3', user_id: 'u4', org_id: 'org-1', task_id: null, start_at: `${d(-2)}T10:00:00`, end_at: `${d(-2)}T10:50:00`, minutes: 50, interruptions_count: 2 },
  { id: 'fs4', user_id: 'u5', org_id: 'org-1', task_id: 't3', start_at: `${d(-1)}T09:00:00`, end_at: `${d(-1)}T09:50:00`, minutes: 50, interruptions_count: 0 },
  { id: 'fs5', user_id: 'u6', org_id: 'org-1', task_id: 't6', start_at: `${d(0)}T08:00:00`, end_at: `${d(0)}T08:50:00`, minutes: 50, interruptions_count: 1 },
];

// ============ CHECKINS / CHECKOUTS ============

const generateCheckins = (): DailyCheckin[] => {
  const checkins: DailyCheckin[] = [];
  for (let i = 0; i < 14; i++) {
    checkins.push({
      id: `ci-${i}`,
      user_id: 'u4',
      org_id: 'org-1',
      date: d(-i),
      mood_score: Math.floor(Math.random() * 3) + 3,
      energy_score: Math.floor(Math.random() * 3) + 2,
      focus_score: Math.floor(Math.random() * 3) + 3,
      humor_score: Math.floor(Math.random() * 3) + 2,
      blockers_tags: i % 3 === 0 ? ['reuniões', 'interrupções'] : [],
      note: '',
      created_at: `${d(-i)}T08:30:00`,
    });
  }
  return checkins;
};

export const mockCheckins: DailyCheckin[] = generateCheckins();

const generateCheckouts = (): DailyCheckout[] => {
  const checkouts: DailyCheckout[] = [];
  for (let i = 1; i < 14; i++) {
    checkouts.push({
      id: `co-${i}`,
      user_id: 'u4',
      org_id: 'org-1',
      date: d(-i),
      day_score: Math.floor(Math.random() * 3) + 3,
      weighted_tags: i % 4 === 0 ? ['reuniões longas'] : ['boa produtividade'],
      proud_moment: 'Entreguei o wireframe no prazo',
      note: '',
      created_at: `${d(-i)}T17:30:00`,
    });
  }
  return checkouts;
};

export const mockCheckouts: DailyCheckout[] = generateCheckouts();

// ============ HELP REQUESTS ============

export const mockHelpRequests: HelpRequest[] = [
  { id: 'hr1', org_id: 'org-1', task_id: 't3', requested_by_user_id: 'u5', assigned_to_user_id: 'u3', reason_text: 'Preciso das credenciais do Firebase para continuar', blocker_type: 'lack_of_info', status: 'OPEN', created_at: d(-1), resolved_at: null },
  { id: 'hr2', org_id: 'org-1', task_id: 't6', requested_by_user_id: 'u6', assigned_to_user_id: 'u7', reason_text: 'Documentação do ERP está desatualizada', blocker_type: 'lack_of_info', status: 'IN_PROGRESS', created_at: d(-2), resolved_at: null },
];

// ============ NR-1 ============

export const mockNR1Reports: NR1Report[] = [
  { id: 'nr1', org_id: 'org-1', created_by_user_id: null, is_anonymous: true, squad_id: 'sq-1', category: 'psychosocial', severity: 'medium', frequency: 'recurring', description: 'Pressão constante por entregas sem planejamento adequado', status: 'TRIAGED', created_at: d(-10) },
  { id: 'nr2', org_id: 'org-1', created_by_user_id: 'u6', is_anonymous: false, squad_id: 'sq-2', category: 'ergonomic', severity: 'low', frequency: 'recurring', description: 'Cadeiras sem regulagem adequada para altura', status: 'IN_ACTION', created_at: d(-20) },
  { id: 'nr3', org_id: 'org-1', created_by_user_id: null, is_anonymous: true, squad_id: 'sq-1', category: 'psychosocial', severity: 'high', frequency: 'once', description: 'Reunião com comportamento agressivo de liderança', status: 'NEW', created_at: d(-2) },
];

export const mockNR1Actions: NR1Action[] = [
  { id: 'na1', report_id: 'nr2', owner_id: 'u8', action_text: 'Solicitar orçamento para cadeiras ergonômicas', due_date: d(5), status: 'in_progress', evidence_text: '', closed_at: null },
  { id: 'na2', report_id: 'nr1', owner_id: 'u8', action_text: 'Reunião com gerência sobre planejamento de sprints', due_date: d(3), status: 'pending', evidence_text: '', closed_at: null },
];

// ============ NOTIFICATIONS ============

export const mockNotifications: Notification[] = [
  { id: 'n1', org_id: 'org-1', user_id: 'u4', type: 'task_assigned', title: 'Nova tarefa atribuída', body: 'Você foi atribuído à tarefa "Implementar onboarding"', link_url: '/tarefas', is_read: false, created_at: d(-1) },
  { id: 'n2', org_id: 'org-1', user_id: 'u4', type: 'help_resolved', title: 'Pedido de ajuda resolvido', body: 'Seu pedido sobre Firebase foi respondido', link_url: '/tarefas', is_read: true, created_at: d(-2) },
  { id: 'n3', org_id: 'org-1', user_id: 'u3', type: 'help_request', title: 'Novo pedido de ajuda', body: 'Elena precisa de ajuda com credenciais Firebase', link_url: '/dashboards', is_read: false, created_at: d(-1) },
];

// ============ STATUS EVENTS (for metrics) ============

export const mockStatusEvents: TaskStatusEvent[] = [
  { id: 'se1', task_id: 't1', user_id: 'u4', from_status: null, to_status: 'BACKLOG', changed_at: d(-5) },
  { id: 'se2', task_id: 't1', user_id: 'u4', from_status: 'BACKLOG', to_status: 'TODO', changed_at: d(-4) },
  { id: 'se3', task_id: 't1', user_id: 'u4', from_status: 'TODO', to_status: 'DOING', changed_at: d(-2) },
  { id: 'se4', task_id: 't3', user_id: 'u5', from_status: 'DOING', to_status: 'BLOCKED', changed_at: d(-1) },
  { id: 'se5', task_id: 't5', user_id: 'u5', from_status: 'DOING', to_status: 'DONE', changed_at: d(-1) },
  { id: 'se6', task_id: 't8', user_id: 'u4', from_status: 'DOING', to_status: 'DONE', changed_at: d(-3) },
];

// ============ HELPERS ============

export function getUserById(id: string): User | undefined {
  return mockUsers.find(u => u.id === id);
}

export function getSquadById(id: string): Squad | undefined {
  return mockSquads.find(s => s.id === id);
}

export function getProjectById(id: string): Project | undefined {
  return mockProjects.find(p => p.id === id);
}

export function getTasksByUser(userId: string): Task[] {
  return mockTasks.filter(t => t.owner_id === userId || t.collaborator_ids.includes(userId));
}

export function getTasksBySquad(squadId: string): Task[] {
  return mockTasks.filter(t => t.squad_id === squadId);
}

export function getTasksByStatus(status: Task['status']): Task[] {
  return mockTasks.filter(t => t.status === status);
}

export function getUsersBySquad(squadId: string): User[] {
  return mockUsers.filter(u => u.squad_id === squadId);
}
