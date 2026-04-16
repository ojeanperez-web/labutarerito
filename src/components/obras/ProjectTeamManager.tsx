import { useState, useMemo } from 'react';
import { Loader2, Plus, X, Users, UserCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProfiles, useSquads, useSquadMembers } from '@/hooks/use-supabase-data';
import {
  useProjectMembers, useAddProjectMember, useRemoveProjectMember,
  useProjectSquads, useAddProjectSquad, useRemoveProjectSquad,
} from '@/hooks/use-project-team';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface Props {
  projectId: string;
}

// Fetch user_roles to filter coordinators/managers/collaborators
function useAllUserRoles() {
  return useQuery({
    queryKey: ['all-user-roles'],
    queryFn: async () => {
      const { data, error } = await supabase.from('user_roles').select('user_id, role');
      if (error) throw error;
      return data;
    },
  });
}

export default function ProjectTeamManager({ projectId }: Props) {
  const { role, user, profile } = useAuth();
  const { toast } = useToast();

  const { data: profiles = [] } = useProfiles();
  const { data: squads = [] } = useSquads();
  const { data: squadMembers = [] } = useSquadMembers();
  const { data: userRoles = [] } = useAllUserRoles();

  const { data: members = [], isLoading: loadingMembers } = useProjectMembers(projectId);
  const { data: linkedSquads = [], isLoading: loadingSquads } = useProjectSquads(projectId);

  const addMember = useAddProjectMember();
  const removeMember = useRemoveProjectMember();
  const addSquad = useAddProjectSquad();
  const removeSquad = useRemoveProjectSquad();

  const [memberSelect, setMemberSelect] = useState<string>('');
  const [memberRole, setMemberRole] = useState<string>('COORDINATOR');
  const [squadSelect, setSquadSelect] = useState<string>('');

  const canManage = role === 'DIRECTOR' || role === 'MANAGER' || role === 'COORDINATOR';
  const isCoordinatorOnly = role === 'COORDINATOR';

  const profileById = useMemo(() => {
    const map = new Map<string, any>();
    (profiles as any[]).forEach((p) => map.set(p.id, p));
    return map;
  }, [profiles]);

  const roleByUserId = useMemo(() => {
    const map = new Map<string, string>();
    (userRoles as any[]).forEach((r) => map.set(r.user_id, r.role));
    return map;
  }, [userRoles]);

  const squadById = useMemo(() => {
    const map = new Map<string, any>();
    (squads as any[]).forEach((s) => map.set(s.id, s));
    return map;
  }, [squads]);

  // Squads que o coordenador atual participa OU coordena
  const coordinatorSquadIds = useMemo(() => {
    if (!isCoordinatorOnly || !user) return new Set<string>();
    const ids = new Set<string>();
    (squadMembers as any[])
      .filter((sm) => sm.user_id === user.id)
      .forEach((sm) => ids.add(sm.squad_id));
    if (profile) {
      (squads as any[])
        .filter((s) => s.manager_id === profile.id)
        .forEach((s) => ids.add(s.id));
    }
    return ids;
  }, [isCoordinatorOnly, user, profile, squadMembers, squads]);

  // user_ids alcançáveis (membros desses squads + subordinados diretos via profiles.manager_id)
  const reachableUserIds = useMemo(() => {
    if (!isCoordinatorOnly) return null; // null = sem restrição
    const ids = new Set<string>();
    (squadMembers as any[])
      .filter((sm) => coordinatorSquadIds.has(sm.squad_id))
      .forEach((sm) => ids.add(sm.user_id));
    if (profile) {
      (profiles as any[])
        .filter((p) => p.manager_id === profile.id)
        .forEach((p) => ids.add(p.user_id));
    }
    return ids;
  }, [isCoordinatorOnly, coordinatorSquadIds, squadMembers, profile, profiles]);

  // Eligible profiles
  const memberProfileIds = new Set((members as any[]).map((m) => m.profile_id));
  const eligibleProfiles = (profiles as any[])
    .filter((p) => !memberProfileIds.has(p.id))
    .filter((p) => {
      const r = roleByUserId.get(p.user_id);
      return r === 'COORDINATOR' || r === 'MANAGER' || r === 'COLLABORATOR';
    })
    .filter((p) => {
      if (!reachableUserIds) return true;
      return reachableUserIds.has(p.user_id);
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  // Eligible squads
  const linkedSquadIds = new Set((linkedSquads as any[]).map((s) => s.squad_id));
  const eligibleSquads = (squads as any[])
    .filter((s) => !linkedSquadIds.has(s.id))
    .filter((s) => {
      if (!isCoordinatorOnly) return true;
      return coordinatorSquadIds.has(s.id);
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const handleAddMember = async () => {
    if (!memberSelect) return;
    try {
      await addMember.mutateAsync({ project_id: projectId, profile_id: memberSelect, role: memberRole });
      toast({ title: 'Membro adicionado à obra' });
      setMemberSelect('');
    } catch (e: any) {
      toast({ title: 'Erro ao adicionar', description: e.message, variant: 'destructive' });
    }
  };

  const handleRemoveMember = async (id: string) => {
    try {
      await removeMember.mutateAsync({ id, project_id: projectId });
      toast({ title: 'Membro removido' });
    } catch (e: any) {
      toast({ title: 'Erro ao remover', description: e.message, variant: 'destructive' });
    }
  };

  const handleAddSquad = async () => {
    if (!squadSelect) return;
    try {
      await addSquad.mutateAsync({ project_id: projectId, squad_id: squadSelect });
      toast({ title: 'Squad vinculado à obra' });
      setSquadSelect('');
    } catch (e: any) {
      toast({ title: 'Erro ao vincular squad', description: e.message, variant: 'destructive' });
    }
  };

  const handleRemoveSquad = async (id: string) => {
    try {
      await removeSquad.mutateAsync({ id, project_id: projectId });
      toast({ title: 'Squad removido' });
    } catch (e: any) {
      toast({ title: 'Erro ao remover squad', description: e.message, variant: 'destructive' });
    }
  };

  if (loadingMembers || loadingSquads) {
    return <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  }

  const roleLabels: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
    COORDINATOR: { label: 'Coordenador', variant: 'default' },
    MANAGER: { label: 'Gerente', variant: 'secondary' },
    COLLABORATOR: { label: 'Colaborador', variant: 'outline' },
  };

  return (
    <div className="space-y-6">
      {/* Coordenadores / Gerentes / Colaboradores diretos */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <UserCircle2 className="h-4 w-4 text-primary" />
            Responsáveis diretos
          </h4>
          <span className="text-xs text-muted-foreground">{(members as any[]).length}</span>
        </div>

        {canManage && (
          <div className="flex gap-2">
            <Select value={memberSelect} onValueChange={setMemberSelect}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Adicionar pessoa..." />
              </SelectTrigger>
              <SelectContent className="bg-popover z-50">
                {eligibleProfiles.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-muted-foreground">Nenhuma pessoa disponível</div>
                ) : (
                  eligibleProfiles.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} <span className="text-muted-foreground ml-1">— {roleLabels[roleByUserId.get(p.user_id) || '']?.label || '—'}</span>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <Select value={memberRole} onValueChange={setMemberRole}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover z-50">
                <SelectItem value="COORDINATOR">Coordenador</SelectItem>
                <SelectItem value="MANAGER">Gerente</SelectItem>
                <SelectItem value="COLLABORATOR">Colaborador</SelectItem>
              </SelectContent>
            </Select>
            <Button
              size="sm"
              onClick={handleAddMember}
              disabled={!memberSelect || addMember.isPending}
              className="gap-1"
            >
              {addMember.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
              Adicionar
            </Button>
          </div>
        )}

        {(members as any[]).length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">Nenhum responsável vinculado.</p>
        ) : (
          <div className="space-y-2">
            {(members as any[]).map((m) => {
              const profile = profileById.get(m.profile_id);
              const roleInfo = roleLabels[m.role] || { label: m.role, variant: 'outline' as const };
              return (
                <div key={m.id} className="flex items-center gap-3 rounded-md border p-2.5">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary shrink-0">
                    {profile ? profile.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('') : '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{profile?.name || 'Desconhecido'}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{profile?.email || ''}</p>
                  </div>
                  <Badge variant={roleInfo.variant} className="text-[10px]">{roleInfo.label}</Badge>
                  {canManage && (
                    <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => handleRemoveMember(m.id)}>
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Squads vinculados */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <Users className="h-4 w-4 text-primary" />
            Squads vinculados
          </h4>
          <span className="text-xs text-muted-foreground">{(linkedSquads as any[]).length}</span>
        </div>

        {canManage && (
          <div className="flex gap-2">
            <Select value={squadSelect} onValueChange={setSquadSelect}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Adicionar squad..." />
              </SelectTrigger>
              <SelectContent className="bg-popover z-50">
                {eligibleSquads.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-muted-foreground">Nenhum squad disponível</div>
                ) : (
                  eligibleSquads.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <Button
              size="sm"
              onClick={handleAddSquad}
              disabled={!squadSelect || addSquad.isPending}
              className="gap-1"
            >
              {addSquad.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
              Vincular
            </Button>
          </div>
        )}

        {(linkedSquads as any[]).length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">Nenhum squad vinculado.</p>
        ) : (
          <div className="space-y-3">
            {(linkedSquads as any[]).map((ls) => {
              const squad = squadById.get(ls.squad_id);
              const sMembers = (squadMembers as any[]).filter((sm) => sm.squad_id === ls.squad_id);
              return (
                <div key={ls.id} className="rounded-md border p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Users className="h-4 w-4 text-primary shrink-0" />
                      <p className="text-sm font-medium truncate">{squad?.name || 'Squad desconhecido'}</p>
                      <Badge variant="outline" className="text-[10px]">{sMembers.length} membro{sMembers.length !== 1 ? 's' : ''}</Badge>
                    </div>
                    {canManage && (
                      <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => handleRemoveSquad(ls.id)}>
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                  {sMembers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pl-6">
                      {sMembers.map((sm) => {
                        const profile = (profiles as any[]).find((p) => p.user_id === sm.user_id);
                        return (
                          <span key={sm.id} className="text-[11px] text-muted-foreground bg-muted/50 rounded px-1.5 py-0.5">
                            {profile?.name || '—'}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
