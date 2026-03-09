

# Dados Mockup para Testes Completos

## Objetivo
Popular o banco de dados com dados realistas de orcamento, diversificar os status dos projetos no pipeline, e garantir que etapas e tarefas estejam bem distribuidos para testar todas as funcionalidades.

## 1. Diversificar Status dos Projetos

Redistribuir os 9 projetos existentes para cobrir todas as fases do pipeline:

| Projeto | Status Atual | Novo Status |
|---|---|---|
| Teste Pipeline - Pesquisa de Mercado | MARKET_RESEARCH | MARKET_RESEARCH (manter) |
| Centro Empresarial Norte | PLANNING | FEASIBILITY_STUDY |
| Galpao Logistico GLP-7 | PLANNING | MUNICIPAL_APPROVAL |
| Residencial Monte Verde | ON_HOLD | STATE_APPROVAL |
| Edificio Solaris | IN_PROGRESS | INCORPORATION |
| Residencial Aurora | IN_PROGRESS | IN_PROGRESS (manter) |
| Parque das Aguas | IN_PROGRESS | PLANNING |
| Vila dos Ipes | IN_PROGRESS | IN_PROGRESS (manter) |
| Retrofit Ed. Patriarca | COMPLETED | COMPLETED (manter) |

Atualizar tambem o budget do "Teste Pipeline" de 0 para R$ 22.000.000 e preencher nome do cliente.

## 2. Itens de Orcamento (budget_items)

Inserir itens de orcamento para os projetos principais, com categorias tipicas de construcao civil:

**Categorias**: Terreno, Fundacao, Estrutura, Alvenaria, Instalacoes Eletricas, Instalacoes Hidraulicas, Acabamento, Paisagismo, Projetos/Aprovacoes, Mao de Obra

Para cada projeto em obra ou concluido (Aurora, Vila dos Ipes, Patriarca), inserir ~8 itens com valores planejados e reais (alguns acima, alguns abaixo do planejado para testar o semaforo).

Para projetos em fases anteriores (Solaris, Monte Verde, Centro Empresarial), inserir 3-4 itens com apenas valores planejados (actual = 0).

Total: ~40 itens de orcamento.

Exemplo para Residencial Aurora (budget R$ 45M):
- Terreno: planejado 8M, real 8.2M
- Fundacao: planejado 4.5M, real 5.1M (acima de 10% - amarelo)
- Estrutura: planejado 12M, real 10.8M
- Alvenaria: planejado 5M, real 4.6M
- Inst. Eletricas: planejado 3M, real 2.8M
- Inst. Hidraulicas: planejado 2.5M, real 2.3M
- Acabamento: planejado 6M, real 3.2M (em andamento)
- Mao de Obra: planejado 4M, real 4.9M (acima 20% - vermelho)

## 3. Etapas (project_phases)

Projetos que ja possuem etapas: Aurora (6), Solaris (6), Vila dos Ipes (5), Parque das Aguas (ja tem algumas).

Adicionar etapas para projetos que nao tem:
- Centro Empresarial Norte: Estudo de Solo, Projeto Arquitetonico, Aprovacoes
- Galpao Logistico: Terraplanagem, Estrutura Metalica, Cobertura, Piso Industrial
- Residencial Monte Verde: Fundacao, Estrutura, Alvenaria, Instalacoes, Acabamento
- Retrofit Patriarca: Demolicao, Reforco Estrutural, Instalacoes, Acabamento (todas 100%)

Atualizar progress_percent e datas das etapas existentes para refletir progresso realista.

## 4. Mais Tarefas

Adicionar ~10 novas tarefas distribuidas entre projetos em diferentes fases, com owners variados entre os profiles existentes.

## Detalhes Tecnicos

### Arquivos alterados
Nenhum arquivo de codigo sera alterado. Todas as mudancas sao via SQL (migracao no banco).

### SQL a executar

Uma unica migracao SQL contendo:

1. **UPDATE projects** - alterar status e dados de 5 projetos
2. **INSERT INTO budget_items** - ~40 registros com planned_value e actual_value
3. **INSERT INTO project_phases** - ~15 novas etapas com datas e progresso
4. **UPDATE project_phases** - atualizar progresso e datas das etapas existentes
5. **INSERT INTO tasks** - ~10 novas tarefas vinculadas a projetos

Todos os INSERTs usarao os IDs existentes de projetos e profiles para manter a integridade referencial.

