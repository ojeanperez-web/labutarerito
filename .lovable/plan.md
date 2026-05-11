## Objetivo

Limpar o template padrão usado no Rito (WBS Labutare 2) removendo dois tipos de itens que o JP pediu para tirar antes do teste:

- Todos os checklists/itens chamados **"HISTÓRICO DO PROJETO"** (~70+ ocorrências em todos os níveis da EAP).
- Todas as tarefas e checklists chamados **"ANTIGOS"** (~10 ocorrências, normalmente como subgrupo dentro de uma tarefa).

## Escopo

Arquivo único: `src/data/wbs-templates-labutare2.ts`.

Para cada nó da árvore (em qualquer profundidade), remover qualquer entry cujo `name` seja exatamente `HISTÓRICO DO PROJETO` ou `ANTIGOS` (case-insensitive, com/sem acento por garantia). Quando o item removido tiver filhos, os filhos também saem (eles eram conteúdo legado anexado a esse nó).

Os códigos EAP (1.1, 2.2.1, etc.) dos demais itens **não serão renumerados** — manter os códigos originais para preservar referência/templates já importados. Só haverá "buracos" na numeração.

## Implementação técnica

1. Reescrever a constante exportada percorrendo a estrutura recursivamente e filtrando os nós alvo. Pode ser feito manualmente (edição direta) ou via pequena função utilitária local apenas para gerar o arquivo limpo.
2. Como abordagem mais segura para revisão, fazer a limpeza por edição direta no arquivo (line-replace por bloco), garantindo que cada `{ code: '...', name: 'HISTÓRICO DO PROJETO' }` (ou `ANTIGOS`) e seu sub-array `children` adjacente sejam removidos juntos.
3. Não há mudança de schema, RLS, hooks, componentes ou tipos. Nenhuma migração SQL.
4. Templates já importados em projetos existentes no banco **não** serão alterados (o pedido é sobre o padrão para novos projetos/teste). Caso o JP queira limpar também o que já foi gerado, isso vira um passo separado.

## Validação

- Abrir Configurações → Templates / iniciar uma nova obra com o template Labutare 2 e confirmar que não aparece mais "HISTÓRICO DO PROJETO" nem "ANTIGOS" em nenhum nível.
- `rg -n "HISTÓRICO DO PROJETO|ANTIGOS" src/data/wbs-templates-labutare2.ts` deve retornar vazio.

## Pergunta antes de implementar

Confirma que o pedido é só **remover do template padrão** (novos projetos), sem mexer em obras já criadas no banco? Se quiser, posso também rodar um script para limpar etapas/tarefas/checklists já existentes com esses nomes.
