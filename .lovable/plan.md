

## Dashboard de Gargalos — Identificação de Bloqueios Multi-time

### O que sera construido

Uma nova aba "Gargalos" no Dashboards existente que identifica e visualiza tarefas problemáticas (bloqueadas, atrasadas, em risco) cruzando dados entre projetos, times e responsáveis. O objetivo é dar visibilidade imediata aos pontos de travamento.

### Onde aparece

Nova aba no `Dashboards.tsx` existente, ao lado de "Produtividade por Squad" e "Produtividade por Colaborador".

### Seções do dashboard

**1. Cards de resumo (topo)**
- Total de tarefas bloqueadas
- Total de tarefas atrasadas (due_date < hoje, status != DONE)
- Total de tarefas em risco (due_date nos próximos 7 dias, status != DONE)
- Tempo médio bloqueado (diferença entre evento BLOCKED e agora, via `task_status_events`)

**2. Lista de gargalos críticos**
Tabela ordenada por severidade mostrando:
- Tarefa (clicável, abre TaskDetailDrawer)
- Projeto vinculado
- Time(s) envolvido(s) (via `task_squads` + `squads`)
- Responsável
- Tipo de problema: 🔴 Bloqueada | 🟡 Atrasada | 🟠 Em risco
- Dias bloqueado/atrasado
- Prioridade

**3. Gargalos por time (gráfico de barras)**
Barras empilhadas por squad: bloqueadas vs atrasadas vs em risco. Identifica qual time concentra mais problemas.

**4. Gargalos por projeto (resumo)**
Cards compactos por projeto mostrando contagem de problemas, destacando projetos com mais gargalos.

### Logica de classificacao

```text
BLOQUEADA: status = 'BLOCKED'
ATRASADA:  due_date < hoje AND status NOT IN ('DONE')
EM RISCO:  due_date <= hoje + 7 dias AND status NOT IN ('DONE', 'BLOCKED')
```

### Implementacao

**1. Adicionar aba "Gargalos" no Dashboards.tsx**
- Nova TabsTrigger + TabsContent
- Usa dados já carregados: `tasks`, `squads`, `projects`, `profiles`
- Carrega `task_squads` para identificar multi-time

**2. Criar hook `useTaskSquads`**
- Query simples em `task_squads` para mapear tarefas a múltiplos squads

**3. Calcular métricas client-side**
- Filtrar tarefas bloqueadas, atrasadas e em risco
- Cruzar com squads via `task_squads`
- Agrupar por squad e por projeto

### Arquivos afetados

| Arquivo | Acao |
|---------|------|
| `src/pages/Dashboards.tsx` | Editar — nova aba Gargalos com cards, tabela e gráfico |
| `src/hooks/use-supabase-data.ts` | Editar — adicionar `useTaskSquads` |

### Detalhes tecnicos

- Nenhuma migração necessária — usa tabelas existentes (`tasks`, `task_squads`, `squads`, `task_status_events`)
- Gráfico de barras empilhadas usando Recharts (já instalado)
- Respeita filtros de squad/projeto já existentes no dashboard
- Respeita hierarquia de visibilidade (`useHierarchyScope`)

