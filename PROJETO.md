# Rito Flow — Labutare

Plataforma de produtividade com camada de bem-estar e prevenção NR-1, voltada à gestão de obras/empreendimentos da Labutare.
**App publicado:** https://labutarerito.lovable.app

## Stack
- React + Vite + TypeScript, Tailwind CSS, shadcn/ui, React Router, TanStack Query
- Backend: Lovable Cloud (banco Postgres com RLS, autenticação, Edge Functions)
- Código em inglês, interface em PT-BR

## Rotas
| Rota | Página | Acesso |
|---|---|---|
| `/` | Landing pública | Todos |
| `/auth` | Login / cadastro | Todos |
| `/onboarding` | Onboarding por papel | Autenticado |
| `/meu-dia` | Check-in, prioridades, Flow, check-out | Autenticado |
| `/tarefas` | Kanban, Lista, Timeline | Autenticado (escopo por hierarquia) |
| `/obras` | Empreendimentos, pipeline, EAP, equipe, orçamento | Autenticado (escopo por vínculo) |
| `/dashboards` | Produtividade por Squad / Colaborador, Gargalos | Líderes |
| `/ritmo` | Analytics pessoal e de time | Autenticado |
| `/nr1` | Relatos e planos de ação NR-1 | Somente Diretor |
| `/financeiro` | Financeiro | Somente Diretor |
| `/timesheet` | Apontamento de horas | Somente Diretor |
| `/configuracoes` | Usuários, equipes, templates | Autenticado |

## Papéis e permissões
Hierarquia: **Diretor > Gerente > Squads > Coordenador > Colaborador**
- **Diretor**: super-usuário, CRUD completo, gestão de usuários e senhas.
- **Gerente**: gerencia squads e obras.
- **Coordenador**: cria obras e usa templates; gerencia apenas subordinados diretos e squads dos quais participa; vê só obras/tarefas às quais está vinculado.
- **Colaborador**: vê e gerencia apenas suas tarefas.
- Perfis Diretor/Gerente são protegidos contra edição por níveis inferiores.
- Dados de bem-estar são privados; líderes veem só agregados (mín. 5 pessoas).

## Funcionalidades principais
- **Rito**: abrir/fechar o dia, sessões de Flow ligadas a tarefas em "Fazendo", detecção de inatividade (30 min) e pedidos de ajuda.
- **Tarefas**: Kanban com prazo, responsável e colaboradores editáveis no card; checklist com atribuição individual; dependências com bloqueio automático; marcação **N/A** (Coordenador+).
- **Obras**: pipeline de 9 etapas, EAP (1 = Etapa, 1.1 = Tarefa, 1.1.1 = Checklist) com progresso em cascata, Gantt, compatibilidade de prazos, orçamento previsto x realizado, equipe (`project_members` / `project_squads`).
- **Templates**: template padrão Labutare 2, templates de obra e de EAP; extração de EAP por IA a partir de imagens.
- **Integração Prevision**: sincronização de cronogramas.
- **NR-1**: relatos (anônimos ou identificados), triagem, plano de ação e dashboards agregados.

## Banco de dados (tabelas)
budget_items, daily_checkins, daily_checkouts, focus_sessions, help_requests, inactivity_events, measurements, notifications, prevision_sync, profiles, project_members, project_phases, project_squads, project_templates, projects, reminders, squad_members, squads, task_checklist_items, task_comments, task_decisions, task_dependencies, task_squads, task_status_events, tasks, timesheet_entries, user_roles, wbs_templates

Funções de segurança: `has_role`, `get_user_role`, `user_can_see_project`, `user_can_see_task`, `coordinator_can_manage_profile`, `coordinator_can_manage_squad`, `get_profile_emails`.

## Edge Functions
- `manage-users` — criar, excluir e redefinir senha de usuários (somente Diretor)
- `extract-wbs` — extração de EAP de imagens com IA
- `sync-prevision` — sincronização com a API Prevision

## Estrutura de pastas
```text
src/
  pages/            páginas (rotas)
  components/
    layout/         layout, sidebar, guarda de rota de Diretor
    obras/          gestão de obras, EAP, equipe, orçamento, Gantt
    tasks/          tarefas, checklist, drawer de detalhes
    wellbeing/      check-in/out, Flow, inatividade
    settings/       usuários e equipes
    nr1/            relatos NR-1
  contexts/         Auth e Rito
  hooks/            acesso a dados e escopo de hierarquia
  data/             templates de EAP
supabase/
  functions/        Edge Functions
  migrations/       migrações do banco
```

## Rodar localmente
```sh
git clone <url-do-repositorio>
cd <pasta>
npm i
npm run dev
```
