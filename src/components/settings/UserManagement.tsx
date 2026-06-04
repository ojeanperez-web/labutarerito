import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { UserPlus, Trash2, Search, Shield, Pencil } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

const ROLE_LABELS: Record<AppRole, string> = {
  DIRECTOR: 'Diretor',
  MANAGER: 'Gerente',
  COORDINATOR: 'Coordenador',
  COLLABORATOR: 'Colaborador',
  HR_SST: 'RH/SST',
};

const ROLE_COLORS: Record<AppRole, string> = {
  DIRECTOR: 'bg-destructive/10 text-destructive',
  MANAGER: 'bg-primary/10 text-primary',
  COORDINATOR: 'bg-accent text-accent-foreground',
  COLLABORATOR: 'bg-muted text-muted-foreground',
  HR_SST: 'bg-secondary text-secondary-foreground',
};

export default function UserManagement() {
  const queryClient = useQueryClient();
  const { role: currentRole, profile: currentProfile } = useAuth();
  const isDirector = currentRole === 'DIRECTOR';
  const isCoordinator = currentRole === 'COORDINATOR';

  const [search, setSearch] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ userId: string; name: string } | null>(null);
  const [editTarget, setEditTarget] = useState<{ userId: string; name: string; email: string } | null>(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'COLLABORATOR' as AppRole });

  const { data: profiles = [], isLoading: loadingProfiles } = useQuery({
    queryKey: ['all-profiles'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, user_id, name, avatar_url, manager_id, squad_id, org_id, created_at, updated_at');
      return data || [];
    },
  });

  const { data: emails = [] } = useQuery({
    queryKey: ['profile-emails'],
    queryFn: async () => {
      const { data } = await supabase.rpc('get_profile_emails');
      return data || [];
    },
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['all-user-roles'],
    queryFn: async () => {
      const { data } = await supabase.from('user_roles').select('*');
      return data || [];
    },
  });

  const usersWithRoles = profiles.map((p) => {
    const userRole = roles.find((r) => r.user_id === p.user_id);
    const emailRow = emails.find((e: any) => e.user_id === p.user_id);
    return { ...p, email: emailRow?.email || '', role: (userRole?.role || 'COLLABORATOR') as AppRole };
  });

  // Coordinators only see their own subordinates (manager_id = their profile.id)
  const scopedUsers = isDirector
    ? usersWithRoles
    : isCoordinator
      ? usersWithRoles.filter((u) => u.manager_id === currentProfile?.id)
      : [];

  const filtered = scopedUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase
        .from('user_roles')
        .update({ role })
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-user-roles'] });
      toast.success('Cargo atualizado');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const createUserMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('manage-users', {
        body: { action: 'create', ...newUser },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-profiles'] });
      queryClient.invalidateQueries({ queryKey: ['all-user-roles'] });
      setShowCreateDialog(false);
      setNewUser({ name: '', email: '', password: '', role: 'COLLABORATOR' });
      toast.success('Usuário criado com sucesso');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      // Defense in depth: block on client even if button is shown by mistake
      if (!isDirector) {
        throw new Error('Apenas Diretores podem remover usuários');
      }
      const { data, error } = await supabase.functions.invoke('manage-users', {
        body: { action: 'delete', user_id: userId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-profiles'] });
      queryClient.invalidateQueries({ queryKey: ['all-user-roles'] });
      setDeleteTarget(null);
      toast.success('Usuário removido');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateProfileMutation = useMutation({
    mutationFn: async ({ userId, name, email }: { userId: string; name: string; email: string }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ name, email })
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-profiles'] });
      setEditTarget(null);
      toast.success('Perfil atualizado');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-display flex items-center gap-2">
          <Shield className="h-4 w-4" /> Gerenciamento de Usuários
        </CardTitle>
        <Button size="sm" onClick={() => setShowCreateDialog(true)}>
          <UserPlus className="h-4 w-4 mr-1" /> Novo Usuário
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead className="w-[100px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingProfiles ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Carregando...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Nenhum usuário encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{user.email}</TableCell>
                    <TableCell>
                      {isDirector ? (
                        <Select
                          value={user.role}
                          onValueChange={(v) =>
                            updateRoleMutation.mutate({ userId: user.user_id, role: v as AppRole })
                          }
                        >
                          <SelectTrigger className="w-[150px] h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(Object.keys(ROLE_LABELS) as AppRole[]).map((r) => (
                              <SelectItem key={r} value={r}>
                                {ROLE_LABELS[r]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="flex gap-1">
                      {(() => {
                        const isProtected = user.role === 'DIRECTOR' || user.role === 'MANAGER';
                        const isSelf = user.user_id === currentProfile?.user_id;
                        const canEdit = isDirector || isSelf || (isCoordinator && !isProtected);
                        return canEdit ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setEditTarget({ userId: user.user_id, name: user.name, email: user.email })}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        ) : null;
                      })()}
                      {isDirector && user.user_id !== currentProfile?.user_id && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget({ userId: user.user_id, name: user.name })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Usuário</DialogTitle>
            <DialogDescription>Preencha os dados para criar um novo usuário.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Senha</Label>
              <Input type="password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Cargo</Label>
              <Select value={newUser.role} onValueChange={(v) => setNewUser({ ...newUser, role: v as AppRole })} disabled={!isDirector}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(isDirector ? (Object.keys(ROLE_LABELS) as AppRole[]) : (['COLLABORATOR'] as AppRole[])).map((r) => (
                    <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!isDirector && (
                <p className="text-[10px] text-muted-foreground">Coordenadores só podem criar Colaboradores vinculados a si.</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancelar</Button>
            <Button
              onClick={() => createUserMutation.mutate()}
              disabled={!newUser.name || !newUser.email || !newUser.password || createUserMutation.isPending}
            >
              {createUserMutation.isPending ? 'Criando...' : 'Criar Usuário'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja remover <strong>{deleteTarget?.name}</strong>? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={() => deleteTarget && deleteUserMutation.mutate(deleteTarget.userId)}
              disabled={deleteUserMutation.isPending}
            >
              {deleteUserMutation.isPending ? 'Removendo...' : 'Remover'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editTarget} onOpenChange={() => setEditTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Usuário</DialogTitle>
            <DialogDescription>Atualize o nome e email do usuário.</DialogDescription>
          </DialogHeader>
          {editTarget && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input
                  value={editTarget.name}
                  onChange={(e) => setEditTarget({ ...editTarget, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={editTarget.email}
                  onChange={(e) => setEditTarget({ ...editTarget, email: e.target.value })}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTarget(null)}>Cancelar</Button>
            <Button
              onClick={() => editTarget && updateProfileMutation.mutate(editTarget)}
              disabled={!editTarget?.name || !editTarget?.email || updateProfileMutation.isPending}
            >
              {updateProfileMutation.isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
