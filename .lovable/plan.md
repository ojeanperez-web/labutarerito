

## Problema

Hoje todas as obras e tarefas aparecem para qualquer usuário autenticado porque as policies de SELECT em `projects`, `tasks`, `project_phases`, `budget_items`, `measurements` e `task_checklist_items` usam `USING (true)`. Apenas Diretores e Gerentes deveriam ver tudo. Coordenadores e Colaboradores devem enxergar apenas o que lhes diz respeito.

## Regra de visibilidade (acordada com o contexto do projeto)

- **DIRECTOR / MANAGER**: enxergam todos os projetos e tarefas (mantém o comportamento atual de gestão).
- **COORDINATOR**: vê um projeto se for `responsible_id`, se pertencer a um squad cujo `squad_id` ele é membro, ou se tiver alguma tarefa nele em que seja `owner` / `collaborator`. Vê tarefas em que é `owner_id`, está em `collaborator_ids`, é membro de algum `task_squads`, ou pertence a um item de checklist (`assigned_to` / `collaborator_ids`).
- **COLLABORATOR**: mesmas regras do Coordenador (pertencimento por responsabilidade direta, squad da tarefa ou checklist).
- **HR_SST**: mantém comportamento atual (acesso aos módulos de bem-estar/NR-1, sem obras).

Isso bate com a Stack Overflow knowledge: as policies novas serão PERMISSIVE, mas usarão um helper SECURITY DEFINER que retorna boolean — evitando recursão e centralizando a lógica.

## O que vou implementar

### 1. Migração SQL

**Helper functions (SECURITY DEFINER):**
- `public.user_can_see_project(_user_id uuid, _project_id uuid) returns boolean` — true se DIRECTOR/MANAGER, ou se `_user_id` é responsible, membro do squad do projeto, owner/collaborator de qualquer task no projeto, ou assignee/collaborator de qualquer checklist item de tasks do projeto.
- `public.user_can_see_task(_user_id uuid, _task_id uuid) returns boolean` — true se DIRECTOR/MANAGER, owner_id == profile do usuário, profile do usuário em `collaborator_ids`, membro de squad em `task_squads`, ou assignee/collaborator de algum checklist item da task.

**Policies reescritas (DROP + CREATE) para SELECT:**
- `projects`: `USING (public.user_can_see_project(auth.uid(), id))`
- `tasks`: `USING (public.user_can_see_task(auth.uid(), id))`
- `project_phases`: `USING (DIRECTOR/MANAGER OR user_can_see_project(auth.uid(), project_id))`
- `budget_items`: idem (precisa ver o projeto)
- `measurements`: idem
- `task_checklist_items`: `USING (DIRECTOR/MANAGER OR user_can_see_task(auth.uid(), task_id) OR assigned_to == profile OR profile in collaborator_ids)`
- `task_squads`, `task_dependencies`, `task_status_events`, `task_comments`, `task_decisions`: filtrar via `user_can_see_task`.

As policies de INSERT/UPDATE/DELETE ficam intactas (Coordenadores continuam podendo criar empreendimentos, conforme alinhado anteriormente).

### 2. Sem mudança no front-end

Como a RLS passa a filtrar no servidor, `useProjects()`, `useTasks()`, `useTasksByPhase()` etc. continuam idênticos — o Mateus simplesmente deixará de receber registros que não lhe pertencem. Isso evita lógica duplicada no cliente e fecha qualquer rota direta por URL.

### 3. Diretor não-impactado

O usuário master (DIRECTOR) continua vendo tudo via `has_role(..., 'DIRECTOR')` no helper.

## Notas técnicas

- Funções marcadas `STABLE SECURITY DEFINER SET search_path = public` para evitar recursão (mesmo padrão de `get_visible_user_ids` e `has_role` já usados).
- Usar `EXISTS (...)` em vez de joins para performance.
- Como `tasks.collaborator_ids` e `task_checklist_items.collaborator_ids` são `uuid[]` de `profiles.id`, o helper traduz `auth.uid()` → `profiles.id` uma vez no início.
- Coordenador que cria um novo empreendimento mas não se atribui pode acabar não vendo o próprio projeto — para evitar isso, a função também considera o usuário como visível se o profile correspondente é `responsible_id` do projeto, e quando UM Coordenador/Colaborador estiver em qualquer squad do projeto via squad_members.

## Plano de validação

1. Logar como Mateus (Coordenador) → deve ver apenas obras em que é responsável, está no squad, ou tem tarefas atribuídas.
2. Logar como Diretor → continua vendo todas as obras e tarefas.
3. Criar tarefa atribuída ao Mateus em uma obra que ele não via → a obra passa a aparecer para ele automaticamente.
4. Testar Kanban (`/tarefas`) — deve mostrar apenas tarefas relevantes.
5. Confirmar que `/obras`, dashboards e Gantt respeitam o mesmo escopo.

