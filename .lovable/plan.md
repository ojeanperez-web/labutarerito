## Atualizar Template EAP + Checklist com Atribuição de Responsável

### Contexto

O template de Incorporação Imobiliária precisa ser atualizado com a estrutura completa enviada (7 fases, com até 3 níveis de profundidade). Além disso, os itens de checklist dentro das tarefas precisam permitir atribuição a membros específicos do time.

### O que sera feito

**1. Migração: adicionar `assigned_to` na tabela `task_checklist_items**`

- Nova coluna `assigned_to UUID` (nullable, referencia `profiles.id`)
- Permite que o coordenador atribua cada item do checklist a uma pessoa do seu time

**2. Atualizar template "Incorporação Imobiliária"**

- Substituir o template atual pelo completo com todas as 7 fases e sub-níveis:
  - 1: Documentação Preliminar
  - 2: Levantamento Planialtimétrico
  - 3: Estudo de Viabilidade
  - 4: Regularização (4.1-4.8)
  - 5: Parcelamento do Solo (5.1-5.8)
  - 6: Projetos (6.1-6.5, com sub-níveis 6.1.1-6.4.8)
  - 7: Documentos Projetos (7.1-7.11)

**3. Atualizar UI do Checklist no TaskDetailDrawer**

- Cada item de checklist terá um seletor de responsável (avatar/nome do membro do squad)  
Adicionar um contador para data de entrega da tarefa
- Mostrar avatar/iniciais ao lado do item quando atribuído
- Coordenadores podem criar, editar, atribuir e remover itens

**4. Atualizar hooks**

- Ajustar `useUpsertChecklistItem` para suportar o campo `assigned_to`
- Adicionar notificação quando um item de checklist é atribuído a alguém

### Arquivos afetados


| Arquivo                                     | Acao                                                      |
| ------------------------------------------- | --------------------------------------------------------- |
| Migration SQL                               | Criar — adicionar `assigned_to` em `task_checklist_items` |
| `src/data/wbs-templates.ts`                 | Editar — template completo com 7 fases                    |
| `src/components/tasks/TaskDetailDrawer.tsx` | Editar — UI de atribuição no checklist                    |
| `src/hooks/use-supabase-data.ts`            | Editar — suportar `assigned_to` no upsert                 |


### Detalhes tecnicos

- A coluna `assigned_to` referencia `profiles.id` (não `auth.users`)
- O seletor de responsável filtra membros do squad vinculado à tarefa via `squad_members`
- O trigger `notify_on_task_change` existente não cobre checklist — uma notificação inline será criada via código ao atribuir