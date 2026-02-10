
## Corrigir erros de build nos hooks do Supabase

Os erros sao todos do mesmo tipo: o Supabase SDK espera arrays nos `.insert()`, mas estamos passando objetos. A solucao e wrappear cada valor em `[valor]` ou usar cast `as any`.

### Alteracoes no `src/hooks/use-supabase-data.ts`

6 correcoes, todas no padrao `.insert([valor] as any)`:

1. **Linha 70** (`useCreateTask`): `.insert(task)` -> `.insert([task] as any)`
2. **Linha 225** (`useCreateStatusEvent`): `.insert(event)` -> `.insert([event] as any)`
3. **Linha 277** (`useCreateCheckin`): `.insert(checkin)` -> `.insert([checkin] as any)`
4. **Linha 296** (`useCreateCheckout`): `.insert(checkout)` -> `.insert([checkout] as any)`
5. **Linha 329** (`useCreateHelpRequest`): `.insert(req)` -> `.insert([req] as any)`

### Alteracao no `src/pages/Tarefas.tsx`

6. **Linha 153**: Adicionar `id` explicitamente no cast:
   ```typescript
   updateTask.mutate(updates as { id: string } & Record<string, any>);
   ```

### Resumo

- 5 fixes identicos em `use-supabase-data.ts` (wrap insert arg em array + `as any`)
- 1 fix de tipagem em `Tarefas.tsx` (cast do objeto para incluir `id`)
- Nenhuma mudanca de logica, apenas ajustes de tipo
