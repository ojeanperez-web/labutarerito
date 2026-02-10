
## Pagina Home + Templates por area da Labutare

### 1. Nova pagina `src/pages/Home.tsx`

Pagina publica (sem autenticacao) que apresenta o Rito Flow. Estrutura em secoes verticais com scroll suave:

**Hero**
- Logo Rito Flow + tagline "Clareza para entregar. Ritmo para viver."
- Subtitulo contextualizando para construtoras/incorporadoras
- CTA "Comece agora" -> `/auth`

**Funcionalidades** (grid de cards com icones)
- Meu Dia: check-in emocional e foco diario
- Tarefas: kanban com subtarefas, bloqueios e templates
- Dashboards: metricas de entrega e bem-estar da equipe
- Ritmo: acompanhamento de foco e sessoes de trabalho
- NR-1: relatos de riscos psicossociais (conformidade legal)

**Areas atendidas** (grid com icones por area)
- Arquitetura, Projetos, Edificacoes, Engenharia, Administrativo, Compras, Financeiro, Comunicacao
- Cada card mostra 2-3 exemplos de templates pre-prontos para aquela area

**Manifesto**
- Secao com o tom "faz com a pessoa": texto curto sobre clareza, ritmo e cuidado com quem constroi

**Footer**
- Links simples + CTA secundario

### 2. Templates por area em `src/components/tasks/TaskTemplates.tsx`

Expandir o array `templates` com templates especificos para construcao civil, agrupados por area:

| Area | Templates |
|---|---|
| Arquitetura | Revisao de projeto arquitetonico, Compatibilizacao de disciplinas |
| Projetos | Cronograma de obra, Acompanhamento de marco contratual |
| Edificacoes | Checklist de vistoria, Controle de qualidade de etapa |
| Engenharia | Analise de solo/fundacao, Laudo tecnico |
| Administrativo | Processo de contratacao, Controle de documentos |
| Compras | Cotacao de materiais, Acompanhamento de entrega de fornecedor |
| Financeiro | Medicao de obra, Conciliacao de pagamentos |
| Comunicacao | Comunicado de obra, Relatorio para stakeholders |

Cada template tera `label`, `title`, `description` (com checklist pre-preenchido), `purpose` e `priority` adequados.

Os templates serao agrupados visualmente no dropdown com separadores e labels de area.

### 3. Roteamento

- Rota `/` passa a ser a Home publica
- Rota `/meu-dia` vira a pagina autenticada (antigo `/`)
- Atualizar `App.tsx` e `AppSidebar.tsx` para refletir a mudanca

### Detalhes tecnicos

**Arquivos criados:**
- `src/pages/Home.tsx` — pagina landing page completa

**Arquivos modificados:**
- `src/App.tsx` — rota `/` -> Home, `/meu-dia` -> MeuDia (dentro do AppLayout)
- `src/components/layout/AppSidebar.tsx` — atualizar path de "Meu Dia" para `/meu-dia`
- `src/components/tasks/TaskTemplates.tsx` — expandir com ~16 templates agrupados por area
- `src/components/layout/AppLayout.tsx` — redirecionar usuario autenticado para `/meu-dia` se necessario
