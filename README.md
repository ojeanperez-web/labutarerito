# Rito Flow

**Clareza para entregar. Ritmo para viver.**

> Um projeto para gerenciar tarefas na construção civil — com a preocupação no colaborador.

**App publicado:** https://labutarerito.lovable.app

---

## Por que existimos

A obra não espera. O concreto cura na data marcada, o fornecedor entrega quando consegue, a prefeitura aprova quando quer. Entre o cronograma e a realidade existe um vão — e é gente que segura a ponta dele todos os dias: quem projeta, quem compra, quem mede, quem acompanha a concretagem, quem responde o cliente.

Durante muito tempo a gestão de obra foi resolvida com planilha espalhada, grupo de mensagem e memória de quem está há mais tempo na empresa. Isso funciona até a obra crescer. Aí aparecem os sintomas: retrabalho por uma decisão que ninguém registrou, prazo estourado que só virou problema na última semana, custo real que ninguém sabia ao certo, e uma equipe que chega no limite sem que ninguém tenha visto chegar.

A gente acredita que esses últimos são sintomas de gestão, não de pessoa.

E notou outra coisa: quase nenhuma ferramenta de produtividade pergunta "como você está chegando hoje?" antes de perguntar "o que você entregou?". Ela mede o avanço da obra e ignora o avanço do cansaço. Quando o desgaste vira erro, o erro vira culpa de alguém, e o problema real continua invisível.

O Rito Flow nasceu dessa falta. Uma plataforma que organiza a tarefa da construção civil — etapa, prazo, responsável, dependência, checklist, orçamento — e que trata o ritmo de quem executa como parte do plano, não como um detalhe humano que aparece depois da entrega.

Cada obra tem um rito: abrir o dia sabendo o que importa, entrar em foco sem ser interrompido, pedir ajuda quando está travado, fechar o dia reconhecendo o que pesou e o que deu orgulho. Cuidar desse rito é o que faz o cronograma ser realista.

**Aqui a gente mede entrega — e protege gente.**

## No que a gente acredita

1. **Toda tarefa tem dono, prazo e propósito.** Sem isso, cobrança vira ruído.
2. **Ritmo sustentável vence herói de última hora.** WIP limitado, foco protegido, pausa respeitada.
3. **Privacidade por padrão.** Bem-estar é individual; liderança vê só tendências agregadas, e só com amostra mínima (5 pessoas).
4. **Fricção precisa ser visível.** Índice de fricção com fórmula aberta na tela, não número mágico.
5. **Prevenção antes da crise.** NR-1 não é documento para arquivar: é relato, triagem, plano de ação e acompanhamento.
6. **A ferramenta faz com a pessoa, não só cobra.** Microcopy calmo, sem punição e sem gamificação infantil.

## O que isso muda na prática

| Sem o Rito Flow | Com o Rito Flow |
|---|---|
| Cronogramas confusos em planilhas dispersas | Timeline e Kanban visuais por obra |
| Custo real das obras descontrolado | Medições e margem acompanhadas em tempo real |
| Equipes sem visibilidade do que priorizar | Cada colaborador sabe o foco do dia |
| Retrabalho por falhas de comunicação | Decisões registradas dentro de cada tarefa |
| Horas desperdiçadas sem rastreio | Timesheet integrado por obra e atividade |
| Desgaste da equipe invisível até a crise | Check-in emocional e alertas de bem-estar |

## O que a plataforma faz

| Rota | Página | Acesso |
|---|---|---|
| `/` | Landing pública | Todos |
| `/auth` | Login / cadastro | Todos |
| `/onboarding` | Onboarding por papel | Autenticado |
| `/meu-dia` | Check-in, prioridades, Flow, check-out | Autenticado |
| `/tarefas` | Kanban, Lista, Timeline | Autenticado (escopo por hierarquia) |
| `/obras` | Empreendimentos, pipeline, EAP, equipe, orçamento | Autenticado (escopo por vínculo) |
| `/dashboards` | Produtividade por Squad / Colaborador, Gargalos | Líderes |
| `/ritmo` | Analytics pessoal e de time | Autenticado |
| `/nr1` | Relatos e planos de ação NR-1 | Somente Diretor |
| `/financeiro` | Financeiro | Somente Diretor |
| `/timesheet` | Apontamento de horas | Somente Diretor |
| `/configuracoes` | Usuários, equipes, templates | Autenticado |

Módulos centrais:

- **Rito do dia** — abrir/fechar o dia em menos de 60 segundos, sessões de Flow ligadas à tarefa em "Fazendo", detecção de inatividade (30 min) com saída gentil e pedido de ajuda.
- **Tarefas** — Kanban com prazo, responsável e colaboradores no card; checklist com atribuição individual; dependências que bloqueiam sozinhas; marcação N/A.
- **Obras** — pipeline de 9 etapas, EAP (1 = Etapa, 1.1 = Tarefa, 1.1.1 = Checklist) com progresso em cascata, Gantt, compatibilidade de prazos, orçamento previsto x realizado, equipe.
- **Templates e IA** — template padrão Labutare 2, templates de obra e de EAP, extração de EAP por IA a partir de imagens.
- **Dashboards** — produtividade por squad e por colaborador, gargalos, índice de fricção, drill-down até a tarefa.
- **NR-1** — relatos anônimos ou identificados, triagem, plano de ação com evidência e dashboards agregados.

## Ferramentas que usamos

**Interface**

| Ferramenta | Para quê |
|---|---|
| React 18 + TypeScript 5 | Base da aplicação, código em inglês / UI em PT-BR |
| Vite 5 | Build e dev server rápidos |
| Tailwind CSS 3 + shadcn/ui (Radix UI) | Design system calmo, acessível e consistente |
| lucide-react | Ícones |
| Recharts | Gráficos de produtividade, avanço e tendências |
| @hello-pangea/dnd | Arrastar e soltar no Kanban |
| react-hook-form + zod | Formulários e validação (ex.: prazo obrigatório) |
| date-fns | Datas, prazos e cálculos de período |
| TanStack Query 5 | Busca e cache de dados do backend |
| React Router 6 | Navegação e rotas protegidas por papel |
| sonner, vaul, cmdk | Avisos, drawers e paleta de comandos |

**Backend e dados**

| Ferramenta | Para quê |
|---|---|
| Lovable Cloud (Postgres) | Banco de dados com RLS, autenticação, storage e functions |
| Row Level Security | Quem vê o quê, resolvido no banco — não só na tela |
| Edge Functions | `manage-users`, `extract-wbs`, `sync-prevision` |
| Gemini 2.5 Flash | Extração de EAP a partir de imagens de cronograma |
| Prevision API | Sincronização de cronogramas de obra |

**Qualidade e entrega**

| Ferramenta | Para quê |
|---|---|
| Vitest + Testing Library | Testes |
| ESLint 9 + TypeScript | Padrão de código |
| Lovable + GitHub | Editor com sincronização contínua do repositório |

## Quem vê o quê

Hierarquia: **Diretor > Gerente > Squads > Coordenador > Colaborador** (com RH/SST para NR-1).

- **Diretor** — super-usuário: CRUD completo, gestão de usuários e senhas.
- **Gerente** — gerencia squads e obras do seu escopo.
- **Coordenador** — cria obras e usa templates; gerencia apenas subordinados diretos e squads dos quais participa; vê só obras/tarefas às quais está vinculado.
- **Colaborador** — vê e gerencia apenas suas tarefas.
- Perfis Diretor/Gerente são protegidos contra edição por níveis inferiores, na interface e no banco.
- Dados de bem-estar são privados; líderes veem só agregados com no mínimo 5 pessoas.

## Documentação

- [PROJETO.md](PROJETO.md) — visão técnica: stack, rotas, tabelas, functions e estrutura de pastas.
- [docs/especificacao-rito-flow.md](docs/especificacao-rito-flow.md) — especificação original do produto (módulos, métricas, microcopy).

## Rodando localmente

Você precisa de Node.js e npm — [instale com nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <url-do-repositorio>
cd <pasta>
npm i
npm run dev
```

---

Este projeto foi construído com [Lovable](https://lovable.dev): cada alteração no editor é commitada neste repositório, e o código é seu — dá para trabalhar localmente e sincronizar de volta.
