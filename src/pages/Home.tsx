import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Sun, CheckSquare, LayoutDashboard, Activity, Shield,
  Building2, Ruler, HardHat, Cog, ShoppingCart, DollarSign, Megaphone, FolderKanban,
  ArrowRight,
} from 'lucide-react';

const features = [
  { icon: Sun, title: 'Meu Dia', desc: 'Check-in emocional e foco diário. Comece o dia com clareza sobre como você está e o que vai priorizar.' },
  { icon: CheckSquare, title: 'Tarefas', desc: 'Kanban com subtarefas, bloqueios e templates prontos por área. Organize entregas sem perder o contexto.' },
  { icon: LayoutDashboard, title: 'Dashboards', desc: 'Métricas de entrega e bem-estar da equipe. Visão gerencial com dados que importam.' },
  { icon: Activity, title: 'Ritmo', desc: 'Acompanhamento de foco e sessões de trabalho. Entenda o ritmo real da equipe.' },
  { icon: Shield, title: 'NR-1', desc: 'Relatos de riscos psicossociais com conformidade legal. Cuide de quem constrói.' },
];

const areas = [
  { icon: Ruler, name: 'Arquitetura', examples: ['Revisão de projeto arquitetônico', 'Compatibilização de disciplinas'] },
  { icon: FolderKanban, name: 'Projetos', examples: ['Cronograma de obra', 'Acompanhamento de marco contratual'] },
  { icon: Building2, name: 'Edificações', examples: ['Checklist de vistoria', 'Controle de qualidade de etapa'] },
  { icon: HardHat, name: 'Engenharia', examples: ['Análise de solo/fundação', 'Laudo técnico'] },
  { icon: Cog, name: 'Administrativo', examples: ['Processo de contratação', 'Controle de documentos'] },
  { icon: ShoppingCart, name: 'Compras', examples: ['Cotação de materiais', 'Acompanhamento de entrega de fornecedor'] },
  { icon: DollarSign, name: 'Financeiro', examples: ['Medição de obra', 'Conciliação de pagamentos'] },
  { icon: Megaphone, name: 'Comunicação', examples: ['Comunicado de obra', 'Relatório para stakeholders'] },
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
        <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl">
          Clareza para entregar.
          <br />
          <span className="text-primary">Ritmo para viver.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          A ferramenta de gestão feita para quem constrói — literalmente. Tarefas, bem-estar e conformidade reunidos em um só lugar para construtoras e incorporadoras.
        </p>
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button asChild size="lg" className="gap-2">
            <Link to="/auth">
              Comece agora <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Funcionalidades */}
      <section className="border-t bg-muted/30 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-2xl font-bold md:text-3xl">Tudo o que sua equipe precisa</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            Módulos integrados para organizar entregas, cuidar das pessoas e manter a conformidade.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(f => (
              <Card key={f.title} className="border bg-card transition-shadow hover:shadow-md">
                <CardContent className="flex flex-col gap-3 p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Áreas atendidas */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-2xl font-bold md:text-3xl">Templates prontos por área</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            Comece a usar em minutos com modelos de tarefas pensados para cada departamento da sua construtora.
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
      <section className="border-t bg-muted/30 py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="font-display text-2xl font-bold md:text-3xl">Feito com quem constrói</h2>
          <div className="mx-auto mt-8 max-w-2xl space-y-4 text-muted-foreground leading-relaxed">
            <p>
              Quem ergue paredes, compatibiliza projetos e gerencia equipes em campo merece uma ferramenta que entenda seu ritmo.
            </p>
            <p>
              O Rito Flow não cobra produtividade — oferece <strong className="text-foreground">clareza</strong>. Não vigia — <strong className="text-foreground">cuida</strong>. Não gamifica — <strong className="text-foreground">respeita</strong>.
            </p>
            <p>
              Porque entregar bem começa por estar bem.
            </p>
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
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Rito Flow. Clareza para entregar. Ritmo para viver.</p>
          <Button asChild variant="outline" size="sm">
            <Link to="/auth">Começar</Link>
          </Button>
        </div>
      </footer>
    </div>
  );
}
