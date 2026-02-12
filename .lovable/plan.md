

# Dashboard de Empreendimentos em Obras

## Objetivo
Adicionar novos status de empreendimento ao sistema e criar um painel visual (dashboard) na pagina Obras mostrando a contagem por categoria do ciclo de vida de um empreendimento.

## Novos Status

Os status atuais (Planejamento, Em execucao, Concluida, Paralisada) serao expandidos com:

| Status (banco) | Label no UI |
|---|---|
| MARKET_RESEARCH | Pesquisa de Mercado |
| FEASIBILITY_STUDY | Estudo de Viabilidade |
| MUNICIPAL_APPROVAL | Aprovacao Municipal |
| STATE_APPROVAL | Aprovacao Estadual |
| INCORPORATION | Incorporacao |
| IN_PROGRESS | Em Obra |
| PLANNING | Planejamento |
| ON_HOLD | Paralisada |
| COMPLETED | Concluida |

## Dashboard Visual

Substituir os 4 cards de resumo atuais por um painel mais completo com:
- Uma linha de cards coloridos, cada um representando um status do pipeline com icone, contagem e label
- Os cards funcionam como filtro rapido (clicavel para filtrar a lista)
- Manter os resumos de orcamento total e progresso medio abaixo
- Layout responsivo: 3 colunas em telas grandes, 2 em medias, 1 em pequenas

## Detalhes Tecnicos

### 1. Migracao SQL
Adicionar novos valores ao enum `project_status`:

```sql
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'MARKET_RESEARCH';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'FEASIBILITY_STUDY';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'MUNICIPAL_APPROVAL';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'STATE_APPROVAL';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'INCORPORATION';
```

### 2. Atualizar `src/types/index.ts`
Expandir o tipo `ProjectStatus` com os novos valores.

### 3. Atualizar `src/pages/Obras.tsx`
- Expandir `statusConfig` com os novos status, cada um com label, variante de badge e icone
- Substituir a grid de 4 cards de resumo por um componente de dashboard pipeline
- Cada card do pipeline mostra: icone + contagem + label do status
- Clicar em um card filtra a lista por aquele status (reutilizando `statusFilter`)
- Card ativo (filtrado) fica com borda/destaque visual
- Manter cards de "Orcamento total" e "Progresso medio" como resumo secundario
- Atualizar o formulario de criacao para permitir selecionar os novos status
- Atualizar o seletor de status nos cards de projeto

### 4. Formulario de criacao
Adicionar campo de "Fase atual" ao criar nova obra, com dropdown dos novos status (default: PLANNING).

