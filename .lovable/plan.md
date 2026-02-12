

# Plano: Controle Orcamentario Avancado por Obra

## Problema Atual
Hoje o sistema tem apenas um campo "budget" (orcamento global) por obra e medicoes simples. Nao existe quebra por categoria de custo, nem comparativo previsto vs. realizado por etapa, tornando impossivel identificar desvios antes que se tornem criticos.

## Solucao Proposta

Criar um sistema de **Itens Orcamentarios** (Budget Items) vinculados a cada obra/etapa, permitindo:
- Cadastrar o orcamento detalhado por categoria (materiais, mao de obra, equipamentos, etc.)
- Registrar custos reais conforme vao acontecendo
- Comparar previsto vs. realizado por categoria e por etapa
- Visualizar desvios com alertas visuais

### 1. Nova tabela no banco: `budget_items`

Cada item representa uma linha do orcamento de uma obra:

| Coluna | Tipo | Descricao |
|---|---|---|
| id | uuid | PK |
| project_id | uuid | FK para projects |
| phase_id | uuid (nullable) | FK para project_phases (opcional) |
| category | text | Ex: "material", "mao_de_obra", "equipamento", "servico", "outros" |
| description | text | Descricao do item |
| planned_value | numeric | Valor orcado/previsto |
| actual_value | numeric | Valor real gasto |
| org_id | text | Org |
| created_at / updated_at | timestamptz | Timestamps |

RLS: mesmas regras de projects (todos autenticados podem ver, Directors/Managers/Coordinators podem gerenciar).

### 2. Nova aba "Orcamento" no detalhe da obra

Dentro do dialog de detalhe da obra (`Obras.tsx`), adicionar uma aba **"Orcamento"** entre "Etapas" e "Tarefas" contendo:

- **Resumo**: Cards com Orcado Total, Realizado Total, Saldo, e % de desvio
- **Tabela de itens**: Lista todos os itens orcamentarios com colunas Categoria, Descricao, Etapa, Previsto, Realizado, Desvio (%), com cores indicativas (verde se dentro, amarelo se 10-20% acima, vermelho se >20%)
- **Grafico de barras**: Previsto vs. Realizado agrupado por categoria
- **Botao "Novo Item"**: Formulario para adicionar item orcamentario com categoria, descricao, etapa (opcional), valor previsto e valor realizado
- **Edicao inline**: Clicar no valor realizado para atualizar diretamente

### 3. Componente `ProjectBudgetManager`

Novo componente `src/components/obras/ProjectBudgetManager.tsx` que recebe `projectId` e renderiza toda a interface da aba de orcamento.

### 4. Hooks de dados

Adicionar em `use-supabase-data.ts`:
- `useBudgetItems(projectId)` - lista itens
- `useCreateBudgetItem()` - cria item
- `useUpdateBudgetItem()` - atualiza item (especialmente actual_value)
- `useDeleteBudgetItem()` - remove item

### 5. Card de desvio no card da obra

No card de cada obra na listagem, mostrar um indicador visual de "saude financeira":
- Circulo verde: realizado <= orcado
- Circulo amarelo: realizado entre 100-110% do orcado
- Circulo vermelho: realizado > 110% do orcado

---

## Detalhes Tecnicos

**Migracao SQL:**
```sql
CREATE TABLE public.budget_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  phase_id uuid REFERENCES public.project_phases(id) ON DELETE SET NULL,
  category text NOT NULL DEFAULT 'outros',
  description text NOT NULL DEFAULT '',
  planned_value numeric NOT NULL DEFAULT 0,
  actual_value numeric NOT NULL DEFAULT 0,
  org_id text NOT NULL DEFAULT 'org-1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.budget_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view budget items"
  ON public.budget_items FOR SELECT USING (true);

CREATE POLICY "Directors/Managers can manage budget items"
  ON public.budget_items FOR ALL
  USING (has_role(auth.uid(), 'DIRECTOR') OR has_role(auth.uid(), 'MANAGER') OR has_role(auth.uid(), 'COORDINATOR'));

CREATE INDEX idx_budget_items_project ON public.budget_items(project_id);
```

**Arquivos modificados/criados:**
- `supabase/migrations/` - Nova migracao
- `src/components/obras/ProjectBudgetManager.tsx` - Novo componente
- `src/hooks/use-supabase-data.ts` - Novos hooks para budget_items
- `src/pages/Obras.tsx` - Adicionar aba "Orcamento" no dialog de detalhe
- `src/pages/Financeiro.tsx` - Atualizar para usar dados reais de budget_items no grafico e resumo

**Categorias padrao:** Material, Mao de Obra, Equipamento, Servico Terceirizado, Outros

