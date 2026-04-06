import { Link, Navigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Sun, CheckSquare, LayoutDashboard, Activity, Shield,
  Building2, Ruler, HardHat, Cog, ShoppingCart, DollarSign, Megaphone, FolderKanban,
  ArrowRight, Clock, Users, FileBarChart, TrendingUp, CalendarRange, AlertTriangle,
  CheckCircle2, XCircle, BarChart3, ClipboardList,
} from 'lucide-react';

// ---- Intersection Observer hook for scroll-triggered animations ----
function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('revealed');
          observer.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function RevealSection({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`reveal-section ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// ---- Data ----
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
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/meu-dia" replace />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-md shadow-primary/25">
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
      <section className="relative py-28 md:py-40 overflow-hidden">
        {/* Gradient orbs */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-primary/8 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-32 h-[400px] w-[400px] rounded-full bg-secondary/8 blur-3xl" />

        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <div className="animate-fade-in mb-8 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-4 py-1.5 text-xs text-muted-foreground shadow-sm">
            <HardHat className="h-3.5 w-3.5" />
            Feito para escritórios de engenharia e incorporadoras
          </div>
          <h1 className="animate-fade-in font-display text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl" style={{ animationDelay: '100ms' }}>
            Gestão inteligente
            <br />
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              para quem constrói.
            </span>
          </h1>
          <p className="animate-fade-in mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground" style={{ animationDelay: '200ms' }}>
            Obras, cronogramas, equipes e bem-estar em um só lugar.
            O Rito Flow une produtividade e cuidado com as pessoas para construtoras e escritórios de engenharia que querem entregar melhor — sem desgastar quem faz acontecer.
          </p>
          <div className="animate-fade-in mt-12 flex flex-col items-center gap-3 sm:flex-row sm:justify-center" style={{ animationDelay: '300ms' }}>
            <Button asChild size="lg" className="gap-2 shadow-lg shadow-primary/20">
              <Link to="/auth">
                Comece agora <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href="#funcionalidades">Ver funcionalidades</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Dores: Sem vs Com */}
      <section className="relative border-t py-24">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-muted/40 to-transparent" />
        <div className="relative mx-auto max-w-6xl px-4">
          <RevealSection>
            <h2 className="text-center font-display text-2xl font-bold md:text-3xl">
              O que muda com o Rito Flow
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
              Problemas reais de quem gerencia obras — resolvidos com simplicidade.
            </p>
          </RevealSection>
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {painPoints.map((p, i) => (
              <RevealSection key={i} delay={i * 80}>
                <Card className="group border bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/20">
                  <CardContent className="flex flex-col gap-4 p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-secondary/10 transition-transform duration-300 group-hover:scale-110">
                      <p.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex items-start gap-2.5">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive/70" />
                      <span className="text-sm text-muted-foreground leading-relaxed">{p.without}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                      <span className="text-sm font-medium leading-relaxed">{p.with}</span>
                    </div>
                  </CardContent>
                </Card>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Funcionalidades */}
      <section id="funcionalidades" className="relative py-24">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-muted/30 to-transparent" />
        <div className="relative mx-auto max-w-6xl px-4">
          <RevealSection>
            <h2 className="text-center font-display text-2xl font-bold md:text-3xl">
              Tudo o que seu escritório precisa
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
              Da gestão de obras ao cuidado com as pessoas — módulos integrados que funcionam juntos.
            </p>
          </RevealSection>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {features.map((f, i) => (
              <RevealSection key={f.title} delay={i * 60}>
                <Card className="group h-full border bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/20">
                  <CardContent className="flex flex-col gap-3 p-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-secondary/10 transition-transform duration-300 group-hover:scale-110">
                      <f.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="font-display text-sm font-semibold">{f.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Áreas atendidas */}
      <section className="relative border-t py-24">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-muted/40 to-transparent" />
        <div className="relative mx-auto max-w-6xl px-4">
          <RevealSection>
            <h2 className="text-center font-display text-2xl font-bold md:text-3xl">Templates prontos por área</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
              Comece a usar em minutos com modelos de tarefas pensados para cada departamento.
            </p>
          </RevealSection>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {areas.map((a, i) => (
              <RevealSection key={a.name} delay={i * 70}>
                <Card className="group h-full border bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/20">
                  <CardContent className="flex flex-col gap-3 p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-secondary/10 transition-transform duration-300 group-hover:scale-110">
                      <a.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="font-display text-sm font-semibold">{a.name}</h3>
                    <ul className="space-y-1.5">
                      {a.examples.map(ex => (
                        <li key={ex} className="flex items-start gap-1.5 text-xs text-muted-foreground leading-relaxed">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary/40" />
                          {ex}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Manifesto */}
      <section className="relative py-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <RevealSection className="relative mx-auto max-w-3xl px-4 text-center">
          <h2 className="font-display text-2xl font-bold md:text-3xl">
            A ferramenta que entende quem constrói
          </h2>
          <div className="mx-auto mt-10 max-w-2xl space-y-5 text-muted-foreground leading-relaxed text-base">
            <p>
              Engenheiros, arquitetos, mestres de obra, compradores, financeiro — cada pessoa que participa de uma obra carrega prazos apertados, decisões técnicas complexas e a pressão de entregar com qualidade.
            </p>
            <p>
              O Rito Flow nasceu para dar <strong className="text-foreground">clareza</strong> no que fazer,{' '}
              <strong className="text-foreground">ritmo</strong> para executar sem sobrecarga e{' '}
              <strong className="text-foreground">cuidado</strong> com quem faz tudo acontecer.
            </p>
            <p className="text-lg font-medium text-foreground">
              Não gamifica. Não vigia. Não cobra. <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-bold">Faz junto.</span>
            </p>
            <p className="pt-2 text-sm italic text-muted-foreground/70">
              Porque entregar bem começa por estar bem.
            </p>
          </div>
          <div className="mt-12">
            <Button asChild size="lg" className="gap-2 shadow-lg shadow-primary/20">
              <Link to="/auth">
                Experimente o Rito Flow <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </RevealSection>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/20 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary shadow-sm">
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
