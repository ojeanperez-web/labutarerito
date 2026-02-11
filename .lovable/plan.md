

## Gestao Hierarquica - Niveis de Visibilidade e Gestao de Squads

### Contexto Atual

- Ja existe a tabela `user_roles` com os roles: DIRECTOR, MANAGER, COORDINATOR, COLLABORATOR, HR_SST
- Ja existe a tabela `squads` (com `director_id`, `manager_id`) e `squad_members`, porem ambas estao vazias
- A tabela `profiles` tem `manager_id` e `squad_id`, mas estao nulos para o usuario atual
- Os dashboards e queries hoje nao filtram dados por hierarquia -- mostram tudo para todos
- A funcao `get_user_role()` e `has_role()` ja existem como security definer functions

### O Que Sera Implementado

#### 1. Pagina de Gestao de Equipes (nova rota `/configuracoes/equipes` ou seção dentro de Configuracoes)

Visivel apenas para DIRECTOR e MANAGER. Permitira:

- **Criar / editar squads**: nome, selecionar diretor e gerente responsaveis
- **Adicionar / remover membros**: atribuir colaboradores a squads via `squad_members`
- **Definir manager_id no profile**: vincular cada colaborador ao seu coordenador/gerente direto
- **Alterar role de usuarios**: promover/rebaixar (somente DIRECTOR pode alterar roles)

#### 2. Funcao de Escopo Hierarquico (banco de dados)

Criar uma funcao `get_visible_user_ids(user_id)` que retorna os IDs dos usuarios visiveis para determinado papel:

- **DIRECTOR**: todos os usuarios da org
- **MANAGER**: membros dos squads onde ele e manager
- **COORDINATOR**: usuarios onde `profiles.manager_id` aponta para ele
- **COLLABORATOR**: apenas ele mesmo

#### 3. Hook `useHierarchyScope` (frontend)

Um hook React que:
- Carrega o role do usuario atual
- Carrega os squads e membros relevantes
- Retorna uma lista de `user_ids` visiveis e `squad_ids` visiveis
- Sera usado como filtro nos dashboards, tarefas e metricas

#### 4. Adaptar Dashboards com Escopo

- O filtro de squad mostrara apenas squads que o usuario tem permissao de ver
- A listagem de membros mostrara apenas colaboradores no escopo
- Metricas (throughput, cycle time, etc.) serao calculadas apenas sobre tarefas dos usuarios no escopo

#### 5. Adaptar Queries de Dados

Hooks como `useTasks`, `useProfiles`, `useHelpRequests` receberao filtros opcionais de escopo:
- Filtrar `tasks` por `owner_id IN visibleUserIds`
- Filtrar `profiles` por hierarquia
- Filtrar `help_requests`, `focus_sessions` pelo escopo

#### 6. Atualizar RLS Policies (onde necessario)

Alguns ajustes de RLS para reforcar o escopo no backend:
- `daily_checkins` / `daily_checkouts`: manter privados (apenas o proprio usuario)
- `tasks`: SELECT ja e aberto, o filtro sera no frontend + hook
- `timesheet_entries`: adicionar visibilidade para manager/coordinator dos membros do squad

---

### Detalhes Tecnicos

**Migracao SQL:**

```sql
-- Funcao para obter IDs visiveis por hierarquia
CREATE OR REPLACE FUNCTION public.get_visible_user_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  -- Se DIRECTOR: todos
  SELECT p.user_id FROM profiles p
  WHERE get_user_role(_user_id) = 'DIRECTOR'
  UNION
  -- Se MANAGER: membros dos squads que gerencia
  SELECT sm.user_id FROM squad_members sm
  JOIN squads s ON s.id = sm.squad_id
  WHERE s.manager_id = _user_id
    AND get_user_role(_user_id) = 'MANAGER'
  UNION
  -- Se COORDINATOR: subordinados diretos
  SELECT p.user_id FROM profiles p
  WHERE p.manager_id = (SELECT id FROM profiles WHERE user_id = _user_id)
    AND get_user_role(_user_id) = 'COORDINATOR'
  UNION
  -- Sempre ve a si mesmo
  SELECT _user_id
$$;
```

**Novas paginas/componentes:**

- `src/components/settings/TeamManagement.tsx` -- CRUD de squads e membros
- `src/hooks/use-hierarchy-scope.ts` -- hook que retorna escopo visivel

**Hooks modificados:**

- `useSquads` -- filtrar por squads do escopo
- `useProfiles` -- filtrar por usuarios visiveis
- `Dashboards.tsx` -- usar escopo para metricas

**Novos hooks de mutacao:**

- `useCreateSquad`, `useUpdateSquad`
- `useAddSquadMember`, `useRemoveSquadMember`
- `useUpdateUserRole` (somente DIRECTOR)
- `useUpdateProfile` (para definir `manager_id`)

**RLS adicionais:**

- `user_roles` INSERT: permitir DIRECTOR inserir/atualizar roles
- `squad_members` INSERT/DELETE: permitir DIRECTOR e MANAGER
- `squads` INSERT/UPDATE: ja existem policies adequadas

**Configuracoes page:**

- Adicionar aba/secao "Equipes" dentro de Configuracoes (visivel para DIRECTOR/MANAGER)
- Listar squads com membros, permitir edicao inline

