

## Novo Template "Labutare 2" com Sub-checklists Aninhados

### Contexto

O arquivo XLSX contém ~660 itens organizados em 7 demandas principais (1-7) com até 6 níveis de profundidade. A regra de mapeamento escolhida é **sub-checklists aninhados**:

- **x** (inteiro) = Etapa (`project_phases`)
- **x.y** (1 ponto) = Tarefa (`tasks`)
- **x.y.z+** (2+ pontos) = Checklist, com hierarquia preservada via `parent_id`

O arquivo também traz **dependências** (coluna Predecessora) que serão mapeadas como `task_dependencies`.

### O que será feito

#### 1. Migração: adicionar `parent_id` ao `task_checklist_items`

Adicionar coluna `parent_id uuid REFERENCES task_checklist_items(id)` para permitir checklists aninhados. Também adicionar `sort_order int DEFAULT 0` e `wbs_code text` para manter a referência da EAP.

#### 2. Adicionar template "Labutare 2" ao `wbs-templates.ts`

Converter toda a estrutura do XLSX para o formato `WBSTemplate` no arquivo local, incluindo todos os ~660 nós com a hierarquia completa.

#### 3. Atualizar lógica de importação no `WBSImportModal.tsx`

Ajustar para que ao importar esta EAP profunda:
- Nível 1 (ex: `4`) → `project_phases`
- Nível 2 (ex: `4.1`) → `tasks` com `phase_id`
- Nível 3+ (ex: `4.1.2`, `4.1.2.1`) → `task_checklist_items` com `parent_id` referenciando o checklist pai
- Dependências da coluna "Predecessora" → `task_dependencies`

#### 4. Atualizar `ChecklistSection.tsx` para renderização aninhada

Modificar a exibição do checklist para suportar hierarquia visual:
- Indentação por nível
- Colapsar/expandir sub-checklists
- Progresso calculado recursivamente (sub-itens contribuem para o item pai)

### Arquivos afetados

| Arquivo | Ação |
|---------|------|
| `supabase/migrations/...` | Criar — `parent_id`, `sort_order`, `wbs_code` em `task_checklist_items` |
| `src/data/wbs-templates.ts` | Editar — adicionar template Labutare 2 com ~660 nós |
| `src/components/obras/WBSImportModal.tsx` | Editar — lógica de importação multi-nível com parent_id |
| `src/components/tasks/ChecklistSection.tsx` | Editar — renderização hierárquica de checklists |
| `src/hooks/use-supabase-data.ts` | Editar — ajustar query de checklist para incluir parent_id |

### Detalhes técnicos

**Mapeamento de importação:**
```text
Para cada nó do template:
  Sem ponto → project_phase
  1 ponto (x.y) → task
  2+ pontos (x.y.z...) → checklist_item
    parent_id = checklist_item do código pai (ex: 5.3.1 é pai de 5.3.1.2)
```

**Dependências:** Parsed da coluna "Predecessora", convertidas em `task_dependencies` entre tarefas (nível x.y). Dependências entre checklists serão ignoradas (não há bloqueio nesse nível).

