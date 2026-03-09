

## Extrator de EAP/WBS por Imagem com IA

### O que sera construido

Uma funcionalidade onde o usuario envia imagens de EAP/WBS (como a que foi compartilhada anteriormente) e a IA extrai automaticamente a estrutura hierarquica, permitindo importar as fases e tarefas diretamente para um projeto.

### Fluxo

```text
[Upload Imagem]  -->  [Edge Function + IA]  -->  [Preview da estrutura]  -->  [Importar para projeto]
   EAP/WBS            Analisa e extrai            Usuario revisa e           Cria phases + tasks
                       JSON estruturado            edita se necessario        no banco
```

### Implementacao

**1. Edge Function `extract-wbs` (novo)**
- Recebe: imagem em base64 + project_id (opcional)
- Usa Lovable AI (`google/gemini-2.5-flash` — multimodal, bom custo)
- Tool calling para retornar JSON estruturado:
  - `themes[]`: codigo, nome, children (subtemas/tarefas recursivos)
- Trata erros 429/402

**2. Componente `WBSImportModal.tsx` (novo)**
- Modal acessivel a partir da pagina Obras (botao "Importar EAP")
- Upload de 1+ imagens
- Botao "Analisar" que envia para a edge function
- Exibe arvore hierarquica extraida (com numeracao tipo 6.1.2.3)
- Permite editar/remover itens antes de confirmar
- Botao "Importar para Projeto" que:
  - Cria `project_phases` para os temas de nivel 1
  - Cria `tasks` para os itens folha, com titulo incluindo a numeracao

**3. Integracao em `Obras.tsx`**
- Adicionar botao "Importar EAP" ao lado de "Nova Obra"
- Ou dentro do detalhe de um projeto existente

### Arquivos

| Arquivo | Acao |
|---------|------|
| `supabase/functions/extract-wbs/index.ts` | Criar — edge function com vision AI |
| `src/components/obras/WBSImportModal.tsx` | Criar — modal de upload + preview + importacao |
| `src/pages/Obras.tsx` | Editar — adicionar botao de importacao |
| `supabase/config.toml` | Atualizar — registrar edge function |

### Detalhes tecnicos

- Modelo `google/gemini-2.5-flash` suporta imagens nativamente (multimodal)
- Imagem enviada como base64 no campo `image_url` do message content
- Tool calling garante resposta JSON valida com a hierarquia completa
- Sem necessidade de novas tabelas — usa `project_phases` e `tasks` existentes

