
# Cores e Gradientes no Pipeline Dashboard

## Objetivo
Dar identidade visual unica a cada fase do pipeline com cores distintas, gradientes sutis e icones mais expressivos nos cards do dashboard.

## Mudancas

### 1. Expandir `statusConfig` com cores por fase
Adicionar um campo `color` (classe Tailwind) a cada status para usar como cor de fundo/gradiente no card do pipeline:

| Status | Cor | Gradiente |
|---|---|---|
| MARKET_RESEARCH | Indigo | from-indigo-500/10 to-indigo-500/5 |
| FEASIBILITY_STUDY | Violet | from-violet-500/10 to-violet-500/5 |
| MUNICIPAL_APPROVAL | Amber | from-amber-500/10 to-amber-500/5 |
| STATE_APPROVAL | Orange | from-orange-500/10 to-orange-500/5 |
| INCORPORATION | Cyan | from-cyan-500/10 to-cyan-500/5 |
| PLANNING | Blue | from-blue-500/10 to-blue-500/5 |
| IN_PROGRESS | Emerald | from-emerald-500/10 to-emerald-500/5 |
| ON_HOLD | Red | from-red-500/10 to-red-500/5 |
| COMPLETED | Green | from-green-500/10 to-green-500/5 |

### 2. Atualizar os cards do Pipeline Dashboard
Cada card recebe:
- **Fundo com gradiente sutil** usando `bg-gradient-to-br` com as cores da fase
- **Icone colorido** usando a cor especifica da fase (ex: `text-indigo-500`) em vez do generico `text-primary`
- **Barra superior colorida** — uma borda superior fina (`border-t-2`) com a cor da fase para reforcar a identidade
- **Hover mais expressivo** com aumento do gradiente e sombra colorida sutil
- **Card ativo** (filtrado) com ring na cor da fase em vez do generico `ring-primary`

### 3. Arquivo alterado
Apenas `src/pages/Obras.tsx`:
- Expandir o tipo de `statusConfig` para incluir `iconColor` (classe de cor do icone) e `gradientClass` (classes do gradiente)
- Atualizar o bloco de renderizacao dos cards do pipeline (linhas 151-170) para aplicar as novas classes
- Nenhum novo arquivo, nenhuma dependencia adicional

### Detalhes tecnicos

O `statusConfig` passara a ter este formato:
```typescript
const statusConfig = {
  MARKET_RESEARCH: {
    label: 'Pesquisa de Mercado',
    variant: 'outline',
    icon: TrendingUp,
    iconColor: 'text-indigo-500',
    gradient: 'from-indigo-500/10 to-indigo-500/5',
    borderColor: 'border-t-indigo-500',
    ringColor: 'ring-indigo-500',
  },
  // ... demais status
};
```

O card do pipeline sera renderizado assim:
```tsx
<Card
  className={`cursor-pointer transition-all hover:shadow-md bg-gradient-to-br ${cfg.gradient}
    ${isActive ? `ring-2 ${cfg.ringColor} shadow-md` : ''}
    border-t-2 ${cfg.borderColor}`}
>
  <CardContent className="flex flex-col items-center gap-1.5 p-3 text-center">
    <Icon className={`h-5 w-5 ${count > 0 ? cfg.iconColor : 'text-muted-foreground/50'}`} />
    <span className="text-2xl font-bold">{count}</span>
    <span className="text-[10px] leading-tight text-muted-foreground">{cfg.label}</span>
  </CardContent>
</Card>
```
