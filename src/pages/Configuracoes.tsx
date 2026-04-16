import { useState } from 'react';
import { Settings, Eye, Bell, Clock, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import TeamManagement from '@/components/settings/TeamManagement';
import UserManagement from '@/components/settings/UserManagement';

export default function Configuracoes() {
  const { role } = useAuth();
  const isAdmin = ['DIRECTOR', 'MANAGER', 'COORDINATOR'].includes(role || '');
  const isDirector = role === 'DIRECTOR';
  const canManageUsers = ['DIRECTOR', 'COORDINATOR'].includes(role || '');

  const [inactivityMinutes, setInactivityMinutes] = useState(30);
  const [privacyThreshold, setPrivacyThreshold] = useState(5);
  const [wipLimit, setWipLimit] = useState(3);
  const [anonymityEnabled, setAnonymityEnabled] = useState(true);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
  const [meetingMode, setMeetingMode] = useState(false);

  const settingsContent = (
    <>
      {/* Quem vê o quê? */}
      <Card className="border-primary/20 bg-primary/[0.02]">
        <CardHeader>
          <CardTitle className="text-base font-display flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" /> Quem vê o quê?
          </CardTitle>
          <CardDescription>Transparência sobre privacidade no Rito Flow.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <Badge variant="secondary" className="text-[10px] mt-0.5">Bem-estar</Badge>
            <p className="text-muted-foreground flex-1">
              Seus check-ins e check-outs são <strong className="text-foreground">100% privados</strong>. Lideranças veem apenas tendências agregadas quando o mínimo de respostas ({privacyThreshold}) é atingido.
            </p>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <Badge variant="secondary" className="text-[10px] mt-0.5">Produtividade</Badge>
            <p className="text-muted-foreground flex-1">
              Métricas como tarefas, tempo de foco e cycle time são visíveis para lideranças dentro do escopo hierárquico.
            </p>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <Badge variant="secondary" className="text-[10px] mt-0.5">NR-1</Badge>
            <p className="text-muted-foreground flex-1">
              Relatos podem ser anônimos (se habilitado pela organização). Apenas RH/SST acessa os relatos individuais.
            </p>
          </div>
        </CardContent>
      </Card>

      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-display flex items-center gap-2"><Shield className="h-4 w-4" /> Políticas da Organização</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label className="text-sm">Threshold de inatividade: {inactivityMinutes} min</Label>
              <Slider value={[inactivityMinutes]} onValueChange={([v]) => setInactivityMinutes(v)} min={15} max={60} step={5} className="w-full" />
              <p className="text-[10px] text-muted-foreground">Tempo sem interação antes de exibir o modal "Tudo certo por aí?"</p>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label className="text-sm">Threshold de privacidade: {privacyThreshold} respostas</Label>
              <Slider value={[privacyThreshold]} onValueChange={([v]) => setPrivacyThreshold(v)} min={3} max={20} step={1} className="w-full" />
              <p className="text-[10px] text-muted-foreground">Mínimo de respostas para exibir tendências agregadas de bem-estar.</p>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label className="text-sm">Limite WIP: {wipLimit} tarefas</Label>
              <Slider value={[wipLimit]} onValueChange={([v]) => setWipLimit(v)} min={1} max={10} step={1} className="w-full" />
              <p className="text-[10px] text-muted-foreground">Máximo de tarefas em "Fazendo" simultaneamente por colaborador.</p>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div><Label className="text-sm">Anonimato NR-1</Label><p className="text-[10px] text-muted-foreground">Permitir relatos anônimos</p></div>
              <Switch checked={anonymityEnabled} onCheckedChange={setAnonymityEnabled} />
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-display flex items-center gap-2"><Bell className="h-4 w-4" /> Preferências Pessoais</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div><Label className="text-sm">Lembretes de pausa</Label><p className="text-[10px] text-muted-foreground">Água, alongar, descansar olhos, etc.</p></div>
            <Switch checked={remindersEnabled} onCheckedChange={setRemindersEnabled} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div><Label className="text-sm">Quiet Hours</Label><p className="text-[10px] text-muted-foreground">Sem notificações fora do expediente</p></div>
            <Switch checked={quietHoursEnabled} onCheckedChange={setQuietHoursEnabled} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div><Label className="text-sm">Modo Reunião</Label><p className="text-[10px] text-muted-foreground">Pausar lembretes durante reuniões</p></div>
            <Switch checked={meetingMode} onCheckedChange={setMeetingMode} />
          </div>
        </CardContent>
      </Card>
    </>
  );

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-display font-bold flex items-center gap-2">
          <Settings className="h-6 w-6" /> Configurações
        </h1>
        <p className="text-sm text-muted-foreground">Personalize sua experiência no Rito Flow.</p>
      </div>

      {isAdmin ? (
        <Tabs defaultValue="geral">
          <TabsList>
            <TabsTrigger value="geral">Geral</TabsTrigger>
            <TabsTrigger value="equipes">Equipes</TabsTrigger>
            {canManageUsers && <TabsTrigger value="usuarios">Usuários</TabsTrigger>}
          </TabsList>
          <TabsContent value="geral" className="mt-4 space-y-6">
            {settingsContent}
          </TabsContent>
          <TabsContent value="equipes" className="mt-4">
            <TeamManagement />
          </TabsContent>
          {canManageUsers && (
            <TabsContent value="usuarios" className="mt-4">
              <UserManagement />
            </TabsContent>
          )}
        </Tabs>
      ) : (
        <div className="space-y-6">{settingsContent}</div>
      )}
    </div>
  );
}
