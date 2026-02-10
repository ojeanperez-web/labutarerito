

## Reposicionar o Rito Flow para Escritorios de Engenharia e Incorporadoras

Baseado na referencia do FlowUp e nas necessidades reais de escritorios de engenharia e incorporadoras, vamos expandir significativamente a ferramenta mantendo o diferencial de bem-estar.

---

### 1. Reformular a Home (`src/pages/Home.tsx`)

Reescrever a landing page com foco no publico de engenharia/incorporacao, inspirado no FlowUp:

**Nova estrutura de secoes:**
- **Hero**: "Gestao inteligente para quem constroi." — foco em obras, cronogramas, equipes e bem-estar
- **Dores (Sem vs Com Rito Flow)**: secao comparativa mostrando problemas reais (cronogramas confusos, custo real das obras descontrolado, equipes sem visibilidade, retrabalho por falhas de comunicacao) vs solucoes do Rito Flow
- **Funcionalidades expandidas** (grid de 8-10 cards):
  - Cronogramas visuais (Kanban + Timeline por obra)
  - Gestao de obras e projetos simultaneos
  - Controle de horas por equipe e frente de trabalho
  - Medicoes e controle financeiro
  - Dashboards de produtividade e margem por obra
  - Templates prontos por departamento
  - Bem-estar e check-in emocional (diferencial)
  - NR-1 e conformidade legal
  - Gestao de equipes em campo e escritorio
  - Relatorios para stakeholders
- **Areas atendidas** (manter e refinar os 8 departamentos existentes com exemplos mais ricos)
- **Manifesto** atualizado: foco em "a ferramenta que entende que quem constroi precisa de clareza, ritmo e cuidado"
- **Footer** com CTA

### 2. Expandir Features na Sidebar (`src/components/layout/AppSidebar.tsx`)

Adicionar novas rotas no menu lateral:
- **Obras/Projetos** (icone Building2) — visao centralizada de projetos/obras
- **Financeiro** (icone DollarSign) — medicoes, custos, margem
- **Timesheet** (icone Clock) — controle de horas por equipe

### 3. Criar pagina Obras/Projetos (`src/pages/Obras.tsx`)

Pagina central para gerenciar obras e projetos:
- Lista de obras/projetos com status (Em planejamento, Em execucao, Concluida, Paralisada)
- Card por obra mostrando: nome, endereco/localizacao, etapa atual, progresso (%), responsavel, prazo
- Filtros por status e responsavel
- Modal de criacao de novo projeto/obra
- Ao clicar numa obra, exibir detalhes com abas: Tarefas vinculadas, Cronograma, Equipe, Documentos

### 4. Criar pagina Financeiro (`src/pages/Financeiro.tsx`)

Visao financeira por obra:
- Cards resumo: Orcamento total, Realizado, Saldo, Margem (%)
- Tabela de medicoes com status (Pendente, Enviada, Aprovada, Paga)
- Filtro por obra/projeto
- Modal para registrar nova medicao (periodo, etapas medidas, valor, documentos)
- Grafico de orcado vs realizado por obra

### 5. Criar pagina Timesheet (`src/pages/Timesheet.tsx`)

Controle de horas de trabalho:
- Registro de horas por dia, por obra/projeto e por atividade
- Visao semanal tipo planilha
- Totalizadores: horas na semana, horas por obra, horas por colaborador
- Para lideres: visao consolidada da equipe

### 6. Expandir Templates (`src/components/tasks/TaskTemplates.tsx`)

Adicionar templates mais especificos para o dia-a-dia de engenharia:
- **Arquitetura**: Analise de viabilidade, Aprovacao em prefeitura, Projeto de interiores
- **Engenharia**: Dimensionamento estrutural, Memorial de calculo, Acompanhamento de concretagem
- **Edificacoes**: Diario de obra, Medicao fisica, Comissionamento de sistemas
- **Compras**: Mapa comparativo de precos, Qualificacao de fornecedor
- **Financeiro**: Fluxo de caixa da obra, Reajuste contratual
- **Projetos**: Plano de ataque, Reuniao de kick-off

### 7. Atualizar Roteamento (`src/App.tsx`)

Adicionar novas rotas protegidas:
- `/obras` -> Obras
- `/financeiro` -> Financeiro
- `/timesheet` -> Timesheet

### 8. Atualizar Types (`src/types/index.ts`)

Adicionar novos tipos:
- `ProjectStatus`: 'PLANNING' | 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD'
- `MeasurementStatus`: 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'PAID'
- Expandir `Project` com campos: `address`, `status`, `budget`, `start_date`, `end_date`, `progress_percent`, `client_name`
- Interface `Measurement`: id, project_id, period, value, status, items, created_at
- Interface `TimesheetEntry`: id, user_id, project_id, date, hours, activity_description

---

### Resumo de arquivos

**Criados:**
- `src/pages/Obras.tsx`
- `src/pages/Financeiro.tsx`
- `src/pages/Timesheet.tsx`

**Modificados:**
- `src/pages/Home.tsx` — reformulacao completa da landing page
- `src/App.tsx` — 3 novas rotas
- `src/components/layout/AppSidebar.tsx` — 3 novos itens no menu
- `src/components/tasks/TaskTemplates.tsx` — ~12 templates adicionais
- `src/types/index.ts` — novos tipos e interfaces

**Nao modificados (backend):**
- Nenhuma migracao de banco neste momento — as novas paginas usarao as tabelas `projects` e `tasks` existentes, com dados mockados localmente para campos ainda nao presentes no banco. Migracoes podem ser feitas em um passo seguinte.

