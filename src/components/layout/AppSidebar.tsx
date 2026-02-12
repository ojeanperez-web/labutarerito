import {
  Calendar, CheckSquare, LayoutDashboard, Activity, Shield, Settings, Sun, Moon, ChevronUp, LogOut,
  Building2, DollarSign, Clock, Flame,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useRito } from '@/contexts/RitoContext';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarSeparator,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { AppRole } from '@/types';

const navItems = [
  { label: 'Meu Dia', icon: Sun, path: '/meu-dia', roles: ['DIRECTOR', 'MANAGER', 'COORDINATOR', 'COLLABORATOR', 'HR_SST'] },
  { label: 'Tarefas', icon: CheckSquare, path: '/tarefas', roles: ['DIRECTOR', 'MANAGER', 'COORDINATOR', 'COLLABORATOR'] },
  { label: 'Dashboards', icon: LayoutDashboard, path: '/dashboards', roles: ['DIRECTOR', 'MANAGER', 'COORDINATOR', 'HR_SST'] },
  { label: 'Ritmo', icon: Activity, path: '/ritmo', roles: ['DIRECTOR', 'MANAGER', 'COORDINATOR', 'COLLABORATOR'] },
  { label: 'Obras', icon: Building2, path: '/obras', roles: ['DIRECTOR', 'MANAGER', 'COORDINATOR', 'COLLABORATOR'] },
  { label: 'Financeiro', icon: DollarSign, path: '/financeiro', roles: ['DIRECTOR', 'MANAGER', 'COORDINATOR'] },
  { label: 'Timesheet', icon: Clock, path: '/timesheet', roles: ['DIRECTOR', 'MANAGER', 'COORDINATOR', 'COLLABORATOR'] },
  { label: 'NR-1', icon: Shield, path: '/nr1', roles: ['DIRECTOR', 'MANAGER', 'HR_SST', 'COLLABORATOR'] },
  { label: 'Configurações', icon: Settings, path: '/configuracoes', roles: ['DIRECTOR', 'MANAGER', 'COORDINATOR', 'COLLABORATOR', 'HR_SST'] },
];

const roleLabels: Record<AppRole, string> = {
  DIRECTOR: 'Diretor(a)',
  MANAGER: 'Gerente',
  COORDINATOR: 'Coordenador(a)',
  COLLABORATOR: 'Colaborador(a)',
  HR_SST: 'RH / SST',
};

export default function AppSidebar() {
  const { profile, role, signOut } = useAuth();
  const { isRitoOpen } = useRito();
  const location = useLocation();
  const navigate = useNavigate();

  const userRole = role || 'COLLABORATOR';
  const userName = profile?.name || 'Usuário';

  const visibleItems = navItems.filter(item =>
    item.roles.includes(userRole)
  );

  const initials = userName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-sm font-bold text-primary-foreground">R</span>
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-display font-bold text-sidebar-foreground">Rito Flow</h2>
            <p className="text-[10px] text-muted-foreground leading-tight">Clareza para entregar.</p>
          </div>
          {isRitoOpen && (
            <button
              onClick={() => navigate('/meu-dia')}
              className="flex items-center gap-1 rounded-full bg-accent/20 px-2 py-0.5 animate-pulse hover:bg-accent/30 transition-colors cursor-pointer"
            >
              <Flame className="h-3.5 w-3.5 text-accent" />
              <span className="text-[10px] font-semibold text-accent">Rito</span>
            </button>
          )}
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map(item => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    isActive={location.pathname === item.path}
                    onClick={() => navigate(item.path)}
                    tooltip={item.label}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="w-full">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start flex-1 min-w-0">
                    <span className="text-sm font-medium truncate w-full">{userName}</span>
                    <span className="text-[10px] text-muted-foreground">{roleLabels[userRole]}</span>
                  </div>
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  {profile?.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive gap-2">
                  <LogOut className="h-3.5 w-3.5" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
