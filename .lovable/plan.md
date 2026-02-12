

# Melhorar a ferramenta "Entrar em Flow"

## Problema Atual
O timer de Flow e puramente visual -- nao conta o tempo de verdade. O `elapsed` nunca incrementa, os botoes de duracao nao resetam o timer, nao ha notificacao ao terminar, e nao e possivel vincular a sessao a uma tarefa especifica.

## Melhorias Propostas

### 1. Timer funcional com `setInterval`
- Quando o usuario clicar "Entrar em Flow", iniciar um intervalo de 1 segundo que incrementa `elapsed` a cada minuto
- Exibir minutos e segundos restantes no formato `MM:SS`
- O progresso circular do SVG acompanha o tempo real

### 2. Opcao de duracao customizada
- Alem de 25 e 50 min, adicionar opcao de 15 min (sessao curta) e um campo para valor custom
- Bloquear troca de duracao enquanto o timer estiver ativo

### 3. Vincular a uma tarefa
- Adicionar um seletor (dropdown) acima do timer para escolher qual tarefa DOING sera o foco da sessao
- Mostrar o nome da tarefa vinculada durante a sessao

### 4. Notificacao ao finalizar
- Quando `elapsed >= focusMinutes`, pausar automaticamente, exibir um toast de parabens e tocar uma notificacao sonora (usando Audio API)
- Sugerir uma pausa antes de iniciar outra sessao

### 5. Contagem de sessoes e foco acumulado
- Manter em estado local (e no RitoContext) o total de minutos focados e numero de sessoes concluidas no dia
- Alimentar o card "Resumo de hoje" com o foco acumulado real em vez de "-- min"

### 6. Botao de reset
- Adicionar um botao para resetar o timer quando pausado (voltar ao inicio sem precisar trocar duracao)

---

## Detalhes Tecnicos

**Arquivo modificado:** `src/pages/MeuDia.tsx`

- Substituir os estados simples `focusActive` / `elapsed` por logica com `useEffect` + `setInterval` que incrementa `elapsed` a cada segundo
- Mostrar tempo como `MM:SS` calculando `const remaining = focusMinutes * 60 - elapsedSeconds`
- Progress SVG usa `elapsedSeconds / (focusMinutes * 60)` para proporcao correta
- Ao atingir 0, auto-pausa + toast + som

**Arquivo modificado:** `src/contexts/RitoContext.tsx`

- Adicionar campo `focusMinutesAccumulated: number` e `focusSessionsCount: number` ao estado
- Adicionar metodo `addFocusSession(minutes: number)` que incrementa ambos
- Persistir no localStorage junto com o resto do estado

**Componente do timer:**
- Extrair logica do timer em componente proprio `src/components/wellbeing/FocusTimer.tsx` para manter `MeuDia.tsx` limpo
- Props: `tasks` (lista de tarefas DOING), `onSessionComplete(minutes)`
- Internamente gerencia: duracao selecionada, tarefa vinculada, estado do timer, elapsed seconds

**Resumo de hoje:**
- O card de resumo passa a ler `focusMinutesAccumulated` e `focusSessionsCount` do RitoContext

