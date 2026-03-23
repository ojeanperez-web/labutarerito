

## Indicador de Compatibilidade de Prazos (Projeto vs. Tarefas)

### O que sera construido

Um indicador visual que compara o prazo final do projeto (`end_date`) com a maior data de entrega entre suas tarefas (`due_date`). Mostra se o cronograma das tarefas esta compativel, em risco ou estourado em relacao ao prazo do projeto.

### Onde aparece

1. **Card do projeto** (lista de obras): badge colorido ao lado da data do projeto
2. **Dialog de detalhe do projeto**: indicador expandido na aba "Informações" e na aba "Tarefas"

### Logica de calculo

```text
Prazo do Projeto:  end_date (ex: 2026-12-31)
Maior prazo tarefa: MAX(tasks.due_date) WHERE project_id = X
Tarefas sem prazo:  COUNT(tasks WHERE due_date IS NULL AND status != 'DONE')

Se MAX(due_date) <= end_date       → ✅ "Compatível" (verde)
Se MAX(due_date) <= end_date + 15d → ⚠️ "Em risco" (amarelo)
Se MAX(due_date) >  end_date + 15d → 🔴 "Estourado" (vermelho)
Se não há end_date no projeto      → "Sem prazo definido"
Se não há tarefas com due_date     → "Tarefas sem prazo"

Dias de folga = end_date - MAX(due_date)
```

### Implementacao

**1. Criar componente `DeadlineCompatibility`**
- Props: `projectEndDate`, `tasks[]`
- Calcula MAX(due_date), conta tarefas sem prazo, determina status
- Renderiza badge com cor + tooltip com detalhes (dias de folga/atraso, tarefas sem prazo)

**2. Integrar no card do projeto** (`Obras.tsx`)
- Ao lado da linha de datas, mostrar o badge de compatibilidade
- Usa as tarefas ja carregadas via `useTasks()`

**3. Integrar na aba "Informações" do dialog de detalhe**
- Linha adicional com prazo estimado pelas tarefas vs prazo do projeto
- Barra visual comparativa

**4. Integrar na aba "Tarefas" do dialog**
- Resumo no topo: "Última tarefa termina em DD/MM/AAAA — X dias antes/depois do prazo do projeto"

### Arquivos afetados

| Arquivo | Acao |
|---------|------|
| `src/components/obras/DeadlineCompatibility.tsx` | Criar — componente de indicador |
| `src/pages/Obras.tsx` | Editar — integrar nos cards e dialog |

### Detalhes tecnicos

- Nenhuma mudanca de banco necessaria — usa `projects.end_date` e `tasks.due_date` existentes
- Componente puro, sem queries adicionais — recebe dados como props
- Tarefas com status `DONE` sao desconsideradas do calculo de risco (ja finalizadas)

