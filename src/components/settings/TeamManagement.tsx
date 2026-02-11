import { useState } from 'react';
import { Users, Plus, Trash2, UserPlus, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useSquads, useProfiles, useSquadMembers } from '@/hooks/use-supabase-data';
import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AppRole } from '@/types';

const ROLE_LABELS: Record<AppRole, string> = {
  DIRECTOR: 'Diretor',
  MANAGER: 'Gerente',
  COORDINATOR: 'Coordenador',
  COLLABORATOR: 'Colaborador',
  HR_SST: 'RH / SST',
};

export default function TeamManagement() {
  const { role, user } = useAuth();
  const { data: squads = [], isLoading: squadsLoading } = useSquads();
  const { data: profiles = [] } = useProfiles();
  const { data: squadMembers = [] } = useSquadMembers();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [newSquadOpen, setNewSquadOpen] = useState(false);
  const [squadName, setSquadName] = useState('');
  const [squadManagerId, setSquadManagerId] = useState('');
  const [squadDirectorId, setSquadDirectorId] = useState('');

  const [addMemberSquadId, setAddMemberSquadId] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState('');

  const [roleChangeUserId, setRoleChangeUserId] = useState<string | null>(null);
  const [newRole, setNewRole] = useState<AppRole>('COLLABORATOR');

  const isDirector = role === 'DIRECTOR';

  // ─── Mutations ───
  const createSquad = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('squads').insert({
        name: squadName,
        manager_id: squadManagerId || null,
        director_id: squadDirectorId || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['squads'] });
      setNewSquadOpen(false);
      setSquadName('');
      setSquadManagerId('');
      setSquadDirectorId('');
      toast({ title: 'Squad criado com sucesso' });
    },
    onError: (e: any) => toast({ title: 'Erro', description: e.message, variant: 'destructive' }),
  });

  const addMember = useMutation({
    mutationFn: async ({ squadId, userId }: { squadId: string; userId: string }) => {
      const { error } = await supabase.from('squad_members').insert({ squad_id: squadId, user_id: userId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['squad-members'] });
      setAddMemberSquadId(null);
      setSelectedUserId('');
      toast({ title: 'Membro adicionado' });
    },
    onError: (e: any) => toast({ title: 'Erro', description: e.message, variant: 'destructive' }),
  });

  const removeMember = useMutation({
    mutationFn: async (memberId: string) => {
      const { error } = await supabase.from('squad_members').delete().eq('id', memberId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['squad-members'] });
      toast({ title: 'Membro removido' });
    },
  });

  const updateUserRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase
        .from('user_roles')
        .update({ role })
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      setRoleChangeUserId(null);
      toast({ title: 'Role atualizado' });
    },
    onError: (e: any) => toast({ title: 'Erro', description: e.message, variant: 'destructive' }),
  });

  const updateManagerId = useMutation({
    mutationFn: async ({ profileId, managerId }: { profileId: string; managerId: string | null }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ manager_id: managerId })
        .eq('id', profileId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      toast({ title: 'Gestor direto atualizado' });
    },
  });

  const getProfileName = (id: string | null) => profiles.find((p: any) => p.id === id)?.name ?? '—';
  const getProfileByUserId = (userId: string) => profiles.find((p: any) => p.user_id === userId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-display font-bold flex items-center gap-2">
            <Users className="h-5 w-5" /> Gestão de Equipes
          </h2>
          <p className="text-xs text-muted-foreground">Gerencie squads, membros e hierarquia.</p>
        </div>
        <Dialog open={newSquadOpen} onOpenChange={setNewSquadOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1"><Plus className="h-4 w-4" /> Novo Squad</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Criar Squad</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Nome</Label>
                <Input value={squadName} onChange={(e) => setSquadName(e.target.value)} placeholder="Ex: Engenharia Civil" />
              </div>
              <div>
                <Label>Diretor</Label>
                <Select value={squadDirectorId} onValueChange={setSquadDirectorId}>
                  <SelectTrigger><SelectValue placeholder="Selecionar" /></SelectTrigger>
                  <SelectContent>
                    {profiles.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Gerente</Label>
                <Select value={squadManagerId} onValueChange={setSquadManagerId}>
                  <SelectTrigger><SelectValue placeholder="Selecionar" /></SelectTrigger>
                  <SelectContent>
                    {profiles.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => createSquad.mutate()} disabled={!squadName || createSquad.isPending}>
                Criar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {squadsLoading ? (
        <p className="text-sm text-muted-foreground">Carregando...</p>
      ) : squads.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Nenhum squad criado ainda.</p>
          </CardContent>
        </Card>
      ) : (
        squads.map((squad: any) => {
          const members = squadMembers.filter((sm: any) => sm.squad_id === squad.id);
          return (
            <Card key={squad.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-display">{squad.name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Dialog open={addMemberSquadId === squad.id} onOpenChange={(o) => { setAddMemberSquadId(o ? squad.id : null); setSelectedUserId(''); }}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="gap-1 text-xs">
                          <UserPlus className="h-3 w-3" /> Adicionar
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Adicionar membro a {squad.name}</DialogTitle></DialogHeader>
                        <div className="space-y-4">
                          <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                            <SelectTrigger><SelectValue placeholder="Selecionar colaborador" /></SelectTrigger>
                            <SelectContent>
                              {profiles
                                .filter((p: any) => !members.some((m: any) => m.user_id === p.id))
                                .map((p: any) => (
                                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                          <Button
                            onClick={() => addMember.mutate({ squadId: squad.id, userId: selectedUserId })}
                            disabled={!selectedUserId || addMember.isPending}
                          >
                            Adicionar
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
                <div className="flex gap-3 text-xs text-muted-foreground">
                  <span>Diretor: {getProfileName(squad.director_id)}</span>
                  <span>Gerente: {getProfileName(squad.manager_id)}</span>
                </div>
              </CardHeader>
              <CardContent>
                {members.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Nenhum membro ainda.</p>
                ) : (
                  <div className="space-y-2">
                    {members.map((m: any) => {
                      const profile = profiles.find((p: any) => p.id === m.user_id);
                      if (!profile) return null;
                      return (
                        <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{profile.name}</span>
                            <span className="text-xs text-muted-foreground">{profile.email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {/* Manager assignment */}
                            <Select
                              value={profile.manager_id ?? 'none'}
                              onValueChange={(v) =>
                                updateManagerId.mutate({ profileId: profile.id, managerId: v === 'none' ? null : v })
                              }
                            >
                              <SelectTrigger className="h-7 w-[140px] text-[10px]">
                                <SelectValue placeholder="Gestor direto" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Sem gestor</SelectItem>
                                {profiles
                                  .filter((p: any) => p.id !== profile.id)
                                  .map((p: any) => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>

                            {isDirector && (
                              <Dialog open={roleChangeUserId === profile.user_id} onOpenChange={(o) => setRoleChangeUserId(o ? profile.user_id : null)}>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-7 gap-1 text-[10px]">
                                    <Shield className="h-3 w-3" /> Role
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader><DialogTitle>Alterar role — {profile.name}</DialogTitle></DialogHeader>
                                  <div className="space-y-4">
                                    <Select value={newRole} onValueChange={(v) => setNewRole(v as AppRole)}>
                                      <SelectTrigger><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                        {(Object.keys(ROLE_LABELS) as AppRole[]).map((r) => (
                                          <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    <Button
                                      onClick={() => updateUserRole.mutate({ userId: profile.user_id, role: newRole })}
                                      disabled={updateUserRole.isPending}
                                    >
                                      Salvar
                                    </Button>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            )}

                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => removeMember.mutate(m.id)}
                            >
                              <Trash2 className="h-3 w-3 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
