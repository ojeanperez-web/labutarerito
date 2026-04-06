

## Tela de Gerenciamento de Usuários (Master/Diretor)

### O que será construido

Nova aba **"Usuários"** na página Configurações, visível apenas para `DIRECTOR`. Permite:
- **Listar** todos os usuários com nome, email, role e squad
- **Criar** novos usuários (email + senha + role)
- **Editar role** de qualquer usuário
- **Deletar** usuários (remove profile, role e auth)

### Onde aparece

Nova aba no `Configuracoes.tsx` ao lado de "Geral" e "Equipes".

### Arquivos afetados

| Arquivo | Ação |
|---------|------|
| `src/components/settings/UserManagement.tsx` | Criar — componente completo de CRUD de usuários |
| `supabase/functions/manage-users/index.ts` | Criar — edge function para criar e deletar usuários via Admin API (requer service role key) |
| `src/pages/Configuracoes.tsx` | Editar — adicionar aba "Usuários" para DIRECTOR |

### Detalhes tecnicos

**Por que uma edge function?**
Criar e deletar usuários requer `supabase.auth.admin` (service role key), que nunca deve estar no client. A edge function `manage-users` expõe dois endpoints:
- `POST /manage-users` com `action: "create"` — cria usuário com `auth.admin.createUser` + insere role
- `POST /manage-users` com `action: "delete"` — deleta usuário com `auth.admin.deleteUserById`

A edge function valida que o chamador tem role `DIRECTOR` antes de executar.

**Componente UserManagement.tsx:**
- Tabela com todos os profiles + roles (join client-side com `useProfiles` e query de `user_roles`)
- Botão "Novo Usuário" abre dialog com campos: nome, email, senha, role
- Cada linha tem dropdown para alterar role (usa `updateUserRole` mutation existente no TeamManagement)
- Botão de deletar com confirmação (chama edge function)
- Busca/filtro por nome ou email

