

# Rito Flow — Plano de Implementação

## Visão Geral
Construir toda a estrutura de UI do Rito Flow com dados mock realistas, depois conectar ao Lovable Cloud (Supabase) incrementalmente. Todas as telas terão aparência e comportamento funcional desde o início.

---

## Fase 1 — Fundação & Layout Global

### 1.1 Layout com Sidebar
- Sidebar com navegação PT-BR: "Meu Dia", "Tarefas", "Dashboards", "Ritmo", "NR-1", "Configurações"
- Avatar do usuário no rodapé da sidebar com nome e papel
- Layout responsivo (sidebar colapsável em mobile)
- Tema visual calm & modern com cores suaves da marca

### 1.2 Sistema de Dados Mock
- Criar dados mock completos: org, squads, projetos, usuários (com diferentes roles), tarefas em todos os status, check-ins, focus sessions, help requests, NR-1 reports
- Simular RBAC no frontend para alternar entre visões de DIRECTOR, MANAGER, COORDINATOR e COLLABORATOR

---

## Fase 2 — Páginas Principais (UI Skeleton)

### 2.1 Auth (Login/Signup)
- Tela de login e cadastro com campos email/senha
- Visual limpo, brand Rito Flow, tagline "Clareza para entregar. Ritmo para viver."

### 2.2 Onboarding Wizard
- Wizard multi-step adaptado ao role do usuário
- Tela "Manifesto do Rito Flow" (breve, inspiracional)
- Tela "Quem vê o quê?" explicando privacidade
- Steps específicos: Director (org + squads + políticas), Manager (confirmar squads), Coordinator (confirmar reports diretos), Collaborator (lembretes + privacidade)

### 2.3 Meu Dia (Home do Colaborador)
- Botão "Abrir meu Rito" → modal de check-in rápido (humor 1–5, energia, foco, humor, bloqueios, meta do dia)
- Top 3 prioridades do dia
- Timer "Entrar em Flow" com duração configurável (25/50 min), vinculável a uma tarefa
- Indicador de "Rito de Pausa" com lembretes (água, alongar, olhos, respirar)
- Modal de inatividade "Tudo certo por aí?" com as 5 opções + "Pedir ajuda" + "Dispensar" + toggle "Não mostrar novamente hoje"
- Botão "Fechar meu Rito" → modal de check-out (como foi o dia, o que pesou, orgulho, link NR-1)

### 2.4 Tarefas
- 3 views: Board (Kanban com drag & drop), Lista, Timeline
- Kanban com colunas: BACKLOG, TODO, DOING, BLOCKED, DONE
- Drawer de detalhe da tarefa: título, propósito, descrição, owner, colaboradores, squad, projeto, prioridade, data, estimativa vs real, anexos, checklist, comentários, decisões, dependências, status, histórico de status
- Criação e edição de tarefas
- Templates de tarefas
- Registro de bloqueio rápido

### 2.5 Dashboards (Liderança)
- **Produtividade por Squad**: KPIs (tarefas concluídas, throughput, cycle time, lead time, on-time rate, blocked time, focus minutes, WIP, reopen rate, índice de fricção) + gráficos de série temporal + tabela por membro
- **Produtividade por Colaborador**: KPIs individuais + tabela de tarefas com status, prazos, tempo, blockers
- Drill-down: squad → pessoa → lista de tarefas
- Filtros: período, squad, pessoa, projeto, prioridade
- Widget "Pedidos de Ajuda" para líderes
- Tooltips explicando cada métrica (inclusive fórmula do índice de fricção)

### 2.6 Ritmo (Analytics Pessoal & Time)
- Analytics pessoal: tempo de foco, interrupções, blockers, streaks, carga
- Analytics de time: capacidade planejada vs disponível, WIP, gargalos, cycle time, throughput, índice de fricção
- Gráficos e cards visuais

### 2.7 NR-1
- Formulário de intake: categoria, severidade, frequência, descrição, anexos, anonimato opcional, squad, data/hora
- Workflow visual: NOVO → TRIAGEM → EM AÇÃO → FECHADO
- Plano de ação: responsável, ação, prazo, evidência, status
- Dashboard agregado: heatmap por squad, linha de tendência, SLA, ações abertas

### 2.8 Configurações
- Políticas da org: threshold de inatividade, threshold de privacidade, limite WIP, defaults de lembretes, anonimato
- Configurações pessoais: intervalos de lembrete, quiet hours, modo reunião, "não perturbar hoje"
- Seção "Quem vê o quê?" com explicação clara de privacidade

---

## Fase 3 — Backend & Dados Reais (Lovable Cloud)

### 3.1 Database Schema
- Criar todas as tabelas conforme especificação: users, orgs, squads, projects, tasks, task_dependencies, task_checklist_items, task_comments, task_decisions, attachments, daily_checkins, daily_checkouts, focus_sessions, reminders, inactivity_events, help_requests, notifications, task_status_events, task_progress_events, nr1_reports, nr1_actions
- Roles em tabela separada (user_roles) com função `has_role` security definer
- RLS policies respeitando hierarquia RBAC

### 3.2 Autenticação
- Login/signup com Supabase Auth
- Proteção de rotas por autenticação
- Redirecionamento pós-login baseado em role e status de onboarding

### 3.3 RBAC & Privacidade
- Implementar permissões por role em RLS
- Wellbeing data privado (RLS: apenas o próprio usuário)
- Dashboards agregados com threshold de privacidade
- Produtividade individual visível apenas dentro do escopo hierárquico

### 3.4 CRUD & Funcionalidades
- Conectar todas as páginas ao banco
- CRUD completo para tarefas, squads, projetos
- Time tracking real
- Focus sessions persistidas
- Inactivity events e help requests gravados
- Notificações
- Upload de anexos via Supabase Storage

### 3.5 Seed de Dados Demo
- Org "Rito Demo" com squads, projetos
- Usuários demo em cada role
- Tarefas em todos os status com histórico de eventos
- Check-ins e check-outs dos últimos 30 dias
- Focus sessions, help requests, NR-1 reports
- Dados suficientes para dashboards mostrarem gráficos reais

---

## Design & UX
- Paleta calm: tons de azul/verde suaves, fundo claro, tipografia limpa
- Cards com bordas suaves e sombras sutis
- Microcopies acolhedoras em PT-BR (nunca policialescos)
- Responsivo para desktop e mobile
- Tooltips explicativos em métricas
- Kanban com drag & drop fluido

