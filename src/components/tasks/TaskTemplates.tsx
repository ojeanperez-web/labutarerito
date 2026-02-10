import { FileText } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import type { TaskPriority } from '@/types';

export interface TaskTemplate {
  label: string;
  title: string;
  description: string;
  purpose: string;
  priority: TaskPriority;
  area?: string;
}

const generalTemplates: TaskTemplate[] = [
  {
    label: '🐛 Correção de Bug',
    title: 'Corrigir: ',
    description: 'Passos para reproduzir:\n1. \n\nComportamento esperado:\n\nComportamento atual:\n',
    purpose: 'Melhorar estabilidade do produto',
    priority: 'high',
  },
  {
    label: '✨ Nova Funcionalidade',
    title: 'Implementar: ',
    description: 'Requisitos:\n- \n\nCritérios de aceite:\n- \n',
    purpose: '',
    priority: 'medium',
  },
  {
    label: '🔧 Melhoria Técnica',
    title: 'Refatorar: ',
    description: 'O que melhorar:\n\nMotivação técnica:\n',
    purpose: 'Reduzir débito técnico e melhorar manutenibilidade',
    priority: 'low',
  },
  {
    label: '📋 Pesquisa / Discovery',
    title: 'Pesquisar: ',
    description: 'Perguntas a responder:\n1. \n\nEntregável esperado:\n',
    purpose: 'Embasar decisões com dados',
    priority: 'medium',
  },
  {
    label: '🚀 Deploy / Release',
    title: 'Deploy: ',
    description: 'Checklist de deploy:\n- [ ] Testes passando\n- [ ] Review aprovado\n- [ ] Variáveis de ambiente configuradas\n- [ ] Rollback plan definido\n',
    purpose: 'Entregar valor ao usuário final',
    priority: 'high',
  },
];

interface AreaGroup {
  area: string;
  templates: TaskTemplate[];
}

const areaGroups: AreaGroup[] = [
  {
    area: '📐 Arquitetura',
    templates: [
      { label: 'Revisão de projeto arquitetônico', title: 'Revisar: ', description: 'Checklist de revisão:\n- [ ] Cotas e dimensões\n- [ ] Acessibilidade (NBR 9050)\n- [ ] Compatibilização com estrutural\n- [ ] Atualização de pranchas\n', purpose: 'Garantir qualidade e conformidade do projeto', priority: 'high', area: 'Arquitetura' },
      { label: 'Compatibilização de disciplinas', title: 'Compatibilizar: ', description: 'Disciplinas envolvidas:\n- [ ] Estrutural\n- [ ] Hidráulico\n- [ ] Elétrico\n- [ ] HVAC\n\nConflitos identificados:\n\nAções corretivas:\n', purpose: 'Evitar retrabalho e interferências em obra', priority: 'high', area: 'Arquitetura' },
    ],
  },
  {
    area: '📊 Projetos',
    templates: [
      { label: 'Cronograma de obra', title: 'Atualizar cronograma: ', description: 'Etapa atual:\n\nMarcos revisados:\n- [ ] Fundação\n- [ ] Estrutura\n- [ ] Alvenaria\n- [ ] Acabamento\n\nDesvios identificados:\n', purpose: 'Manter visibilidade sobre prazos', priority: 'high', area: 'Projetos' },
      { label: 'Acompanhamento de marco contratual', title: 'Marco contratual: ', description: 'Contrato/Referência:\n\nMarco:\n\nData prevista:\n\nEvidências necessárias:\n- [ ] \n\nStatus:\n', purpose: 'Cumprir obrigações contratuais no prazo', priority: 'critical', area: 'Projetos' },
    ],
  },
  {
    area: '🏗️ Edificações',
    templates: [
      { label: 'Checklist de vistoria', title: 'Vistoria: ', description: 'Unidade/Área:\n\nItens verificados:\n- [ ] Acabamento de piso\n- [ ] Pintura\n- [ ] Esquadrias\n- [ ] Instalações elétricas\n- [ ] Instalações hidráulicas\n\nNão conformidades:\n', purpose: 'Garantir padrão de entrega', priority: 'high', area: 'Edificações' },
      { label: 'Controle de qualidade de etapa', title: 'Qualidade: ', description: 'Etapa construtiva:\n\nCritérios de aceite:\n- [ ] \n\nRegistros fotográficos:\n\nAprovação do responsável:\n', purpose: 'Assegurar qualidade em cada fase', priority: 'medium', area: 'Edificações' },
    ],
  },
  {
    area: '⚙️ Engenharia',
    templates: [
      { label: 'Análise de solo/fundação', title: 'Análise: ', description: 'Localização:\n\nTipo de ensaio:\n- [ ] SPT\n- [ ] CPT\n- [ ] Placa de carga\n\nResultados principais:\n\nRecomendação de fundação:\n', purpose: 'Embasar decisão de fundação com laudo técnico', priority: 'critical', area: 'Engenharia' },
      { label: 'Laudo técnico', title: 'Laudo: ', description: 'Objeto do laudo:\n\nNormas aplicáveis:\n\nConstatações:\n\nConclusão técnica:\n\nART/RRT:\n', purpose: 'Documentar parecer técnico com respaldo normativo', priority: 'high', area: 'Engenharia' },
    ],
  },
  {
    area: '🗂️ Administrativo',
    templates: [
      { label: 'Processo de contratação', title: 'Contratar: ', description: 'Cargo/Serviço:\n\nRequisitos:\n- [ ] \n\nEtapas:\n- [ ] Publicar vaga\n- [ ] Triagem\n- [ ] Entrevista\n- [ ] Documentação\n- [ ] Integração\n', purpose: 'Garantir contratação estruturada e ágil', priority: 'medium', area: 'Administrativo' },
      { label: 'Controle de documentos', title: 'Documentos: ', description: 'Tipo de documento:\n\nPrazo de validade:\n\nResponsável:\n\nChecklist:\n- [ ] Alvará\n- [ ] ART/RRT\n- [ ] Licenças ambientais\n- [ ] Seguros\n', purpose: 'Manter documentação atualizada e acessível', priority: 'medium', area: 'Administrativo' },
    ],
  },
  {
    area: '🛒 Compras',
    templates: [
      { label: 'Cotação de materiais', title: 'Cotar: ', description: 'Material:\n\nQuantidade:\n\nFornecedores consultados:\n1. \n2. \n3. \n\nMelhor proposta:\n\nPrazo de entrega:\n', purpose: 'Obter melhor custo-benefício', priority: 'medium', area: 'Compras' },
      { label: 'Acompanhamento de entrega', title: 'Entrega: ', description: 'Fornecedor:\n\nPedido/NF:\n\nData prevista:\n\nChecklist de recebimento:\n- [ ] Quantidade confere\n- [ ] Qualidade OK\n- [ ] Nota fiscal OK\n- [ ] Armazenamento adequado\n', purpose: 'Garantir recebimento correto e no prazo', priority: 'high', area: 'Compras' },
    ],
  },
  {
    area: '💰 Financeiro',
    templates: [
      { label: 'Medição de obra', title: 'Medição: ', description: 'Período:\n\nEtapas medidas:\n- [ ] \n\nValor da medição: R$ \n\nDocumentos anexos:\n- [ ] Boletim de medição\n- [ ] Fotos\n- [ ] ART\n', purpose: 'Faturar etapas concluídas corretamente', priority: 'critical', area: 'Financeiro' },
      { label: 'Conciliação de pagamentos', title: 'Conciliar: ', description: 'Fornecedor/Prestador:\n\nValor contratado: R$ \nValor pago: R$ \nSaldo: R$ \n\nPendências:\n- [ ] \n\nPróximo vencimento:\n', purpose: 'Manter controle financeiro preciso', priority: 'high', area: 'Financeiro' },
    ],
  },
  {
    area: '📢 Comunicação',
    templates: [
      { label: 'Comunicado de obra', title: 'Comunicado: ', description: 'Destinatários:\n\nAssunto:\n\nMensagem principal:\n\nCanais:\n- [ ] E-mail\n- [ ] Mural\n- [ ] WhatsApp\n\nData de envio:\n', purpose: 'Manter partes interessadas informadas', priority: 'medium', area: 'Comunicação' },
      { label: 'Relatório para stakeholders', title: 'Relatório: ', description: 'Período:\n\nDestaques:\n- \n\nIndicadores:\n- Avanço físico: %\n- Avanço financeiro: %\n\nRiscos:\n\nPróximos passos:\n', purpose: 'Dar visibilidade ao andamento do empreendimento', priority: 'medium', area: 'Comunicação' },
    ],
  },
];

interface Props {
  onSelect: (template: TaskTemplate) => void;
}

export function TaskTemplates({ onSelect }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1 text-xs">
          <FileText className="h-3 w-3" /> Templates
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 max-h-80 overflow-y-auto">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Geral</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {generalTemplates.map(t => (
          <DropdownMenuItem key={t.label} onClick={() => onSelect(t)} className="text-sm cursor-pointer">
            {t.label}
          </DropdownMenuItem>
        ))}
        {areaGroups.map(g => (
          <div key={g.area}>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">{g.area}</DropdownMenuLabel>
            {g.templates.map(t => (
              <DropdownMenuItem key={t.label} onClick={() => onSelect(t)} className="text-sm cursor-pointer">
                {t.label}
              </DropdownMenuItem>
            ))}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
