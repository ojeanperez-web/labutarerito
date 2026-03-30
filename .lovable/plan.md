## Reestruturar EAP: Etapas → Tarefas → Checklists com Progresso em Cascata

### Contexto

A EAP precisa seguir uma regra clara:

- **Número inteiro** (1, 2, 3...) = **ETAPA** (fase do projeto, tabela `project_phases`)
- **X.Y** (4.1, 5.2, 6.1...) = **TAREFA** (tabela `tasks`, visível no dashboard Tarefas)
- **X.Y.Z+** (6.1.1, 6.2.3...) = **Checklist** dentro da tarefa pai (tabela `task_checklist_items`)

Ao concluir tarefas, o progresso da etapa e do projeto deve ser recalculado automaticamente.

### O que sera feito

**1. Migração: vincular tarefas a etapas**

Adicionar coluna `phase_id` na tabela `tasks` (referenciando `project_phases.id`). Isso permite calcular o progresso de cada etapa com base nas tarefas concluídas.

**2. Refatorar a lógica de importação da EAP** (`WBSImportModal.tsx`)

Regra de mapeamento:

- Nível 1 (código sem ponto: `1`, `2`, `6`) → cria `project_phase`
- Nível 2 (um ponto: `4.1`, `6.2`) → cria `task` vinculada à fase, com `phase_id`
- Nível 3+ (dois ou mais pontos: `6.1.1`, `6.2.3`) → cria `task_checklist_item` na tarefa pai do nível 2

Etapas sem sub-itens (ex: `1 - Documentação Preliminar`) criam uma tarefa única com mesmo nome vinculada à fase.

**3. Cálculo automático de progresso em cascata**

Criar um trigger no banco que recalcula:

- `project_phases.progress_percent` = % de tarefas DONE naquela fase
- `projects.progress_percent` = média ponderada das fases (por quantidade de tarefas)

O trigger dispara a cada UPDATE em `tasks.status` (quando muda para/de DONE).

**4. Atualizar UI para exibir progresso calculado**

- Cards de projeto em `Obras.tsx`: remover slider manual de progresso, usar valor calculado automaticamente
- Cards de etapa em `ProjectPhasesManager.tsx`: exibir progresso baseado nas tarefas vinculadas
- Filtro de tarefas por etapa no dashboard `Tarefas.tsx`: novo filtro por fase

**5. Atualizar hooks de dados**

- `useCreateTask`: incluir `phase_id` nos dados enviados
- `useTasks`: incluir `phase_id` nos retornos
- Novo: `useTasksByPhase(phaseId)` para listar tarefas de uma etapa

6. Atualização do template.  
o template podera ser editado para o melhor uso a ser definido pelo usuário no momento da abertura do projeto. Importante então repassar as etapas e tarefas antes da criação do projeto, visualmente.  
O usuário poderá nesse momento linkar etapas e tarefas como pre e pós obirgatoriamento.

### Arquivos afetados


| Arquivo                                         | Acao                                               |
| ----------------------------------------------- | -------------------------------------------------- |
| Migration SQL                                   | Criar — `phase_id` em tasks + trigger de progresso |
| `src/components/obras/WBSImportModal.tsx`       | Editar — nova lógica de mapeamento EAP             |
| `src/pages/Obras.tsx`                           | Editar — progresso automático (remover slider)     |
| `src/components/obras/ProjectPhasesManager.tsx` | Editar — mostrar progresso por tarefas             |
| `src/pages/Tarefas.tsx`                         | Editar — filtro por etapa                          |
| `src/hooks/use-supabase-data.ts`                | Editar — `phase_id` nos hooks                      |


### Detalhes tecnicos

**Trigger SQL de progresso:**

```sql
-- Ao mudar status de uma task, recalcula progress da phase e do project
CREATE FUNCTION recalculate_phase_progress()
  RETURNS trigger AS $$
  -- Conta tasks DONE / total na phase
  -- Atualiza project_phases.progress_percent
  -- Depois recalcula projects.progress_percent como média das fases
$$;

CREATE TRIGGER trg_recalc_progress
  AFTER UPDATE OF status ON tasks
  FOR EACH ROW EXECUTE FUNCTION recalculate_phase_progress();
```

**Mapeamento de importação (pseudocódigo):**

```text
Para cada nó da EAP:
  Se código não tem ponto (ex: "4") → criar phase
  Se código tem 1 ponto (ex: "4.1") → criar task com phase_id da fase pai
  Se código tem 2+ pontos (ex: "6.1.1") → criar checklist_item na task "6.1"
  
Etapa sem filhos (ex: "1") → criar phase + 1 task automática
```