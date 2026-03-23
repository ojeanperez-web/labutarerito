

## Integração com API Prevision — Sincronização de Obras e Cronograma

### Contexto

A API Prevision (`api.prevision.com.br`) oferece endpoints REST para Construction e Incorporation, com autenticação via Bearer JWT. A documentação OpenAPI completa foi analisada.

### Pré-requisito: Token de API

Antes de implementar, será solicitado o **Token de API da Prevision** via ferramenta de secrets. Ele é obtido na plataforma Prevision, no menu do usuário, opção "API key".

### O que sera construido

**1. Migração: tabela `prevision_sync`**

Vincula projetos locais a projetos da Prevision:
- `id`, `project_id` (FK projects), `prevision_project_id` (text)
- `prevision_type` (construction | incorporation)
- `last_synced_at`, `sync_config` (JSONB)
- RLS: Directors/Managers podem gerenciar

**2. Edge Function `sync-prevision`**

Proxy seguro com 3 ações:
- `list-projects`: chama `/construction/api/v1/projects` + `/incorporation/api/v1/projects`
- `get-schedule`: chama `/construction/api/v1/projects/{id}/schedule` → retorna `ScheduleActivity[]`
- `get-incorporation`: chama `/incorporation/api/v1/projects/{id}` → retorna `IncorporationTask[]`

Autenticação: Bearer token armazenado como secret `PREVISION_API_TOKEN`.

**3. Mapeamento de dados**

```text
Prevision                                    →  IzzyPlan
─────────────────────────────────────────────────────────
ScheduleActivity.service                     →  tasks.title
ScheduleActivity.start_date / end_date       →  tasks.start_at / due_date
ScheduleActivity.physical_progress_%_realized→  progresso (descrição)
ScheduleActivity.responsible                 →  tasks.description
ScheduleActivity.critical_path               →  tasks.priority = critical
ScheduleActivity.delay_reasons               →  task_comments (automático)
IncorporationTask.name                       →  tasks.title
IncorporationTask.wbs_code                   →  hierarquia fase/tarefa
IncorporationTask.start_date / end_date      →  tasks.start_at / due_date
IncorporationTask.is_critical                →  tasks.priority = critical
IncorporationTask.realized_progress          →  progresso
```

**4. UI: Modal de Sincronização + Hook**

- `src/components/obras/PrevisionSyncModal.tsx`: modal com 2 etapas
  - Lista projetos Prevision (construction + incorporation)
  - Permite vincular a um projeto local e importar atividades como tarefas
- `src/hooks/use-prevision-sync.ts`: hooks para invocar a edge function e gerenciar vinculos
- Botão "Sincronizar Prevision" no header de `Obras.tsx`

**5. Re-sincronização**

Ao re-sincronizar, atualiza datas e progresso das tarefas já vinculadas (match por título + prevision_project_id), sem duplicar.

### Arquivos afetados

| Arquivo | Acao |
|---------|------|
| Migration SQL | Criar — tabela `prevision_sync` |
| `supabase/functions/sync-prevision/index.ts` | Criar — edge function proxy |
| `src/components/obras/PrevisionSyncModal.tsx` | Criar — modal de sincronização |
| `src/hooks/use-prevision-sync.ts` | Criar — hooks de integração |
| `src/pages/Obras.tsx` | Editar — botão de sincronização |

### Rate limits respeitados

- Listagem de projetos: 6 req/min
- Schedule (construction): 12 req/hora
- Incorporation details: 30 req/min

### Fluxo de implementação

1. Solicitar o secret `PREVISION_API_TOKEN` ao usuário
2. Criar migração da tabela `prevision_sync`
3. Criar edge function `sync-prevision`
4. Criar componentes e hooks de UI
5. Integrar no Obras.tsx

