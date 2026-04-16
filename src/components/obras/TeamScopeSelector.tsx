import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useProfiles, useSquads, useSquadMembers } from '@/hooks/use-supabase-data';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, UserCircle2, Users } from 'lucide-react';

interface Props {
  selectedProfileIds: string[];
  selectedSquadIds: string[];
  onChangeProfiles: (ids: string[]) => void;
  onChangeSquads: (ids: string[]) => void;
}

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

export default function TeamScopeSelector({
  selectedProfileIds,
  selectedSquadIds,
  onChangeProfiles,
  onChangeSquads,
}: Props) {
  const { role, user, profile } = useAuth();
  const { data: profiles = [] } = useProfiles();
  const { data: squads = [] } = useSquads();
  const { data: squadMembers = [] } = useSquadMembers();
  const { data: userRoles = [] } = useAllUserRoles();

  const isCoordinatorOnly = role === 'COORDINATOR';

  const roleByUserId = useMemo(() => {
    const map = new Map<string, string>();
    (userRoles as any[]).forEach((r) => map.set(r.user_id, r.role));
    return map;
  }, [userRoles]);

  // Squads que o coordenador participa OU coordena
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

  // user_ids alcançáveis (membros desses squads + subordinados diretos)
  const reachableUserIds = useMemo(() => {
    if (!isCoordinatorOnly) return null;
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

  const eligibleProfiles = useMemo(() => {
    return (profiles as any[])
      .filter((p) => !selectedProfileIds.includes(p.id))
      .filter((p) => {
        const r = roleByUserId.get(p.user_id);
        return r === 'COORDINATOR' || r === 'MANAGER' || r === 'COLLABORATOR';
      })
      .filter((p) => {
        if (!reachableUserIds) return true;
        return reachableUserIds.has(p.user_id);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [profiles, selectedProfileIds, roleByUserId, reachableUserIds]);

  const eligibleSquads = useMemo(() => {
    return (squads as any[])
      .filter((s) => !selectedSquadIds.includes(s.id))
      .filter((s) => {
        if (!isCoordinatorOnly) return true;
        return coordinatorSquadIds.has(s.id);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [squads, selectedSquadIds, isCoordinatorOnly, coordinatorSquadIds]);

  const profileById = useMemo(() => {
    const m = new Map<string, any>();
    (profiles as any[]).forEach((p) => m.set(p.id, p));
    return m;
  }, [profiles]);

  const squadById = useMemo(() => {
    const m = new Map<string, any>();
    (squads as any[]).forEach((s) => m.set(s.id, s));
    return m;
  }, [squads]);

  return (
    <div className="space-y-4">
      {/* Pessoas */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1.5 text-xs">
          <UserCircle2 className="h-3.5 w-3.5 text-primary" />
          Coordenadores / Responsáveis
        </Label>
        <Select
          value=""
          onValueChange={(v) => v && onChangeProfiles([...selectedProfileIds, v])}
        >
          <SelectTrigger>
            <SelectValue placeholder="Adicionar pessoa..." />
          </SelectTrigger>
          <SelectContent className="bg-popover z-50">
            {eligibleProfiles.length === 0 ? (
              <div className="px-3 py-2 text-xs text-muted-foreground">
                {isCoordinatorOnly ? 'Nenhuma pessoa no seu escopo' : 'Nenhuma pessoa disponível'}
              </div>
            ) : (
              eligibleProfiles.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                  <span className="text-muted-foreground text-[10px] ml-1">
                    — {roleByUserId.get(p.user_id) || '—'}
                  </span>
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        {selectedProfileIds.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selectedProfileIds.map((pid) => {
              const p = profileById.get(pid);
              return (
                <Badge key={pid} variant="secondary" className="gap-1 pr-1">
                  {p?.name || '—'}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 p-0 hover:bg-transparent"
                    onClick={() => onChangeProfiles(selectedProfileIds.filter((id) => id !== pid))}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              );
            })}
          </div>
        )}
      </div>

      {/* Squads */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1.5 text-xs">
          <Users className="h-3.5 w-3.5 text-primary" />
          Squads vinculados
        </Label>
        <Select
          value=""
          onValueChange={(v) => v && onChangeSquads([...selectedSquadIds, v])}
        >
          <SelectTrigger>
            <SelectValue placeholder="Vincular squad..." />
          </SelectTrigger>
          <SelectContent className="bg-popover z-50">
            {eligibleSquads.length === 0 ? (
              <div className="px-3 py-2 text-xs text-muted-foreground">
                {isCoordinatorOnly ? 'Nenhum squad no seu escopo' : 'Nenhum squad disponível'}
              </div>
            ) : (
              eligibleSquads.map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        {selectedSquadIds.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selectedSquadIds.map((sid) => {
              const s = squadById.get(sid);
              return (
                <Badge key={sid} variant="outline" className="gap-1 pr-1">
                  {s?.name || '—'}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 p-0 hover:bg-transparent"
                    onClick={() => onChangeSquads(selectedSquadIds.filter((id) => id !== sid))}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
