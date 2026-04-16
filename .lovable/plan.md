O usuário quer adicionar opções de ordenação na página de Tarefas (`/tarefas`).

**Onde adicionar**: Junto à barra de filtros existente em `src/pages/Tarefas.tsx` (linha ~225, área dos selects de Projeto/Prioridade/Responsável/Etapa).

**Opções de ordenação**:

- A-Z (título crescente)
- Z-A (título decrescente)  
- Data de criação (mais recente primeiro)
- Data de criação (mais antiga primeiro)
- Prazo previsto (mais próximo primeiro)
- Prazo previsto (mais distante primeiro)
- Numerais crescente
- numerais decrescente

**Aplicação**:

- Ordenação aplicada sobre `filteredTasks` via `useMemo` adicional (`sortedTasks`).
- Funciona nas três views: Board (Kanban), Lista e Timeline — em cada uma, usar `sortedTasks` ao invés de `filteredTasks`.
- No Board, a ordenação define a ordem dos cards dentro de cada coluna de status.

**Implementação**:

1. Adicionar estado `sortBy` com default `'created_desc'`.
2. Adicionar `<Select>` ao lado dos demais filtros, com ícone `ArrowUpDown`.
3. Criar `sortedTasks` via `useMemo` com função de comparação por critério.
4. Tarefas sem `due_date` vão para o final ao ordenar por prazo.
5. Substituir uso de `filteredTasks` por `sortedTasks` nos três views (`getTasksForColumn`, tabela da lista, e props do `TaskTimeline`).

**Arquivo afetado**: `src/pages/Tarefas.tsx` (único arquivo).