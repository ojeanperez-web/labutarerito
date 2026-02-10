import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Sun, CheckSquare, LayoutDashboard, Activity, Shield,
  Building2, Ruler, HardHat, Cog, ShoppingCart, DollarSign, Megaphone, FolderKanban,
  ArrowRight, Clock, Users, FileBarChart, TrendingUp, CalendarRange, AlertTriangle,
  CheckCircle2, XCircle, BarChart3, ClipboardList,
} from 'lucide-react';

const painPoints = [
  { without: 'Cronogramas confusos em planilhas dispersas', with: 'Timeline e Kanban visuais por obra', icon: CalendarRange },
  { without: 'Custo real das obras descontrolado', with: 'Medições e margem acompanhadas em tempo real', icon: DollarSign },
  { without: 'Equipes sem visibilidade do que priorizar', with: 'Cada colaborador sabe seu foco do dia', icon: Users },
  { without: 'Retrabalho por falhas de comunicação', with: 'Decisões registradas dentro de cada tarefa', icon: AlertTriangle },
  { without: 'Horas desperdiçadas sem rastreio', with: 'Timesheet integrado por obra e atividade', icon: Clock },
  { without: 'Desgaste da equipe invisível até a crise', with: 'Check-in emocional e alertas de bem-estar', icon: Shield },
];

const features = [
  { icon: CalendarRange, title: 'Cronogramas Visuais', desc: 'Kanban e timeline por obra. Acompanhe cada etapa construtiva com clareza total.' },
  { icon: Building2, title: 'Gestão de Obras', desc: 'Gerencie múltiplas obras simultaneamente com status, progresso e equipe em um só lugar.' },
  { icon: Clock, title: 'Controle de Horas', desc: 'Timesheet por equipe e frente de trabalho. Saiba onde o tempo está sendo investido.' },
  { icon: DollarSign, title: 'Medições e Financeiro', desc: 'Controle de medições, orçado vs. realizado e margem por obra.' },
  { icon: BarChart3, title: 'Dashboards de Obra', desc: 'Métricas de produtividade, avanço físico-financeiro e margem consolidada.' },
  { icon: ClipboardList, title: 'Templates por Área', desc: 'Modelos prontos para Engenharia, Arquitetura, Compras, Financeiro e mais.' },
  { icon: Sun, title: 'Bem-estar e Check-in', desc: 'Check-in emocional diário. Cuide de quem constrói antes de cobrar entregas.' },
  { icon: Shield, title: 'NR-1 e Conformidade', desc: 'Relatos de riscos psicossociais anônimos. Atenda à legislação sem burocracia.' },
  { icon: Users, title: 'Equipes em Campo', desc: 'Gestão de equipes distribuídas entre escritório e canteiro de obras.' },
  { icon: FileBarChart, title: 'Relatórios', desc: 'Relatórios de progresso para stakeholders, diretoria e clientes.' },
];

const areas = [
  { icon: Ruler, name: 'Arquitetura', examples: ['Análise de viabilidade', 'Aprovação em prefeitura', 'Compatibilização de disciplinas'] },
  { icon: FolderKanban, name: 'Projetos', examples: ['Cronograma de obra', 'Plano de ataque', 'Reunião de kick-off'] },
  { icon: Building2, name: 'Edificações', examples: ['Diário de obra', 'Checklist de vistoria', 'Comissionamento de sistemas'] },
  { icon: HardHat, name: 'Engenharia', examples: ['Dimensionamento estrutural', 'Memorial de cálculo', 'Acompanhamento de concretagem'] },
  { icon: Cog, name: 'Administrativo', examples: ['Processo de contratação', 'Controle de documentos', 'Gestão de alvarás'] },
  { icon: ShoppingCart, name: 'Compras', examples: ['Mapa comparativo de preços', 'Qualificação de fornecedor', 'Acompanhamento de entrega'] },
  { icon: DollarSign, name: 'Financeiro', examples: ['Medição de obra', 'Fluxo de caixa', 'Reajuste contratual'] },
  { icon: Megaphone, name: 'Comunicação', examples: ['Comunicado de obra', 'Relatório para stakeholders', 'Ata de reunião'] },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="text-sm font-bold text-primary-foreground">R</span>
            </div>
            <span className="font-display text-lg font-bold">Rito Flow</span>
          </div>
          <Button asChild size="sm">
            <Link to="/auth">Entrar</Link>
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 py-24 text-center md:py-32">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-4 py-1.5 text-xs text-muted-foreground">
          <HardHat className="h-3.5 w-3.5" />
          Feito para escritórios de engenharia e incorporadoras
        </div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl">
          Gestão inteligente
          <br />
          <span className="text-primary">para quem constrói.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Obras, cronogramas, equipes e bem-estar em um só lugar.
          O Rito Flow une produtividade e cuidado com as pessoas para construtoras e escritórios de engenharia que querem entregar melhor — sem desgastar quem faz acontecer.
        </p>
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button asChild size="lg" className="gap-2">
            <Link to="/auth">
              Comece agora <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href="#funcionalidades">Ver funcionalidades</a>
          </Button>
        </div>
      </section>

      {/* Dores: Sem vs Com */}
      <section className="border-t bg-muted/30 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-2xl font-bold md:text-3xl">
            O que muda com o Rito Flow
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            Problemas reais de quem gerencia obras — resolvidos com simplicidade.
          </p>
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {painPoints.map((p, i) => (
              <Card key={i} className="border bg-card">
                <CardContent className="flex flex-col gap-4 p-5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
                    <p.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                    <span className="text-sm text-muted-foreground">{p.without}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <span className="text-sm font-medium">{p.with}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Funcionalidades */}
      <section id="funcionalidades" className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-2xl font-bold md:text-3xl">
            Tudo o que seu escritório precisa
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            Da gestão de obras ao cuidado com as pessoas — módulos integrados que funcionam juntos.
          </p>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {features.map(f => (
              <Card key={f.title} className="border bg-card transition-shadow hover:shadow-md">
                <CardContent className="flex flex-col gap-3 p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-display text-sm font-semibold">{f.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Áreas atendidas */}
      <section className="border-t bg-muted/30 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-2xl font-bold md:text-3xl">Templates prontos por área</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            Comece a usar em minutos com modelos de tarefas pensados para cada departamento.
          </p>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {areas.map(a => (
              <Card key={a.name} className="border bg-card">
                <CardContent className="flex flex-col gap-3 p-5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
                    <a.icon className="h-4 w-4 text-primary" />
                  </div>
                  <h3 className="font-display text-sm font-semibold">{a.name}</h3>
                  <ul className="space-y-1">
                    {a.examples.map(ex => (
                      <li key={ex} className="text-xs text-muted-foreground">• {ex}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Manifesto */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="font-display text-2xl font-bold md:text-3xl">
            A ferramenta que entende quem constrói
          </h2>
          <div className="mx-auto mt-8 max-w-2xl space-y-4 text-muted-foreground leading-relaxed">
            <p>
              Engenheiros, arquitetos, mestres de obra, compradores, financeiro — cada pessoa que participa de uma obra carrega prazos apertados, decisões técnicas complexas e a pressão de entregar com qualidade.
            </p>
            <p>
              O Rito Flow nasceu para dar <strong className="text-foreground">clareza</strong> no que fazer,
              <strong className="text-foreground"> ritmo</strong> para executar sem sobrecarga e
              <strong className="text-foreground"> cuidado</strong> com quem faz tudo acontecer.
            </p>
            <p>
              Não gamifica. Não vigia. Não cobra. <strong className="text-foreground">Faz junto.</strong>
            </p>
            <p className="pt-2 text-sm italic">
              Porque entregar bem começa por estar bem.
            </p>
          </div>
          <div className="mt-10">
            <Button asChild size="lg" className="gap-2">
              <Link to="/auth">
                Experimente o Rito Flow <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary">
              <span className="text-[10px] font-bold text-primary-foreground">R</span>
            </div>
            <span className="text-sm font-semibold">Rito Flow</span>
          </div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Rito Flow. Gestão inteligente para quem constrói.</p>
          <Button asChild variant="outline" size="sm">
            <Link to="/auth">Começar</Link>
          </Button>
        </div>
      </footer>
    </div>
  );
}
