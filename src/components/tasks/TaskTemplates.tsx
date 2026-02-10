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
      { label: 'Análise de viabilidade', title: 'Viabilidade: ', description: 'Localização:\n\nÍndices urbanísticos:\n- [ ] Taxa de ocupação\n- [ ] Coeficiente de aproveitamento\n- [ ] Recuos\n- [ ] Gabarito\n\nPotencial construtivo:\n\nParecer:\n', purpose: 'Avaliar potencial do terreno antes do investimento', priority: 'high', area: 'Arquitetura' },
      { label: 'Aprovação em prefeitura', title: 'Aprovação: ', description: 'Órgão:\n\nProtocolo:\n\nDocumentos entregues:\n- [ ] Projeto arquitetônico\n- [ ] Memorial descritivo\n- [ ] ART/RRT\n- [ ] Taxa recolhida\n\nPrazo esperado:\n\nStatus:\n', purpose: 'Obter alvará de construção', priority: 'critical', area: 'Arquitetura' },
      { label: 'Projeto de interiores', title: 'Interiores: ', description: 'Ambiente:\n\nEscopo:\n- [ ] Layout\n- [ ] Especificação de materiais\n- [ ] Detalhamento de marcenaria\n- [ ] Iluminação\n\nPrazo de entrega:\n', purpose: 'Definir acabamentos e ambientação', priority: 'medium', area: 'Arquitetura' },
    ],
  },
  {
    area: '📊 Projetos',
    templates: [
      { label: 'Cronograma de obra', title: 'Atualizar cronograma: ', description: 'Etapa atual:\n\nMarcos revisados:\n- [ ] Fundação\n- [ ] Estrutura\n- [ ] Alvenaria\n- [ ] Acabamento\n\nDesvios identificados:\n', purpose: 'Manter visibilidade sobre prazos', priority: 'high', area: 'Projetos' },
      { label: 'Acompanhamento de marco contratual', title: 'Marco contratual: ', description: 'Contrato/Referência:\n\nMarco:\n\nData prevista:\n\nEvidências necessárias:\n- [ ] \n\nStatus:\n', purpose: 'Cumprir obrigações contratuais no prazo', priority: 'critical', area: 'Projetos' },
      { label: 'Plano de ataque', title: 'Plano de ataque: ', description: 'Obra:\n\nSequência executiva:\n1. \n2. \n3. \n\nRecursos necessários:\n- [ ] Equipe\n- [ ] Equipamentos\n- [ ] Materiais\n\nPrazo da etapa:\n', purpose: 'Definir sequência executiva otimizada', priority: 'high', area: 'Projetos' },
      { label: 'Reunião de kick-off', title: 'Kick-off: ', description: 'Projeto:\n\nParticipantes:\n- [ ] \n\nPauta:\n- [ ] Escopo e premissas\n- [ ] Cronograma macro\n- [ ] Responsabilidades\n- [ ] Canais de comunicação\n- [ ] Próximos passos\n\nAta:\n', purpose: 'Alinhar equipe no início do projeto', priority: 'medium', area: 'Projetos' },
    ],
  },
  {
    area: '🏗️ Edificações',
    templates: [
      { label: 'Checklist de vistoria', title: 'Vistoria: ', description: 'Unidade/Área:\n\nItens verificados:\n- [ ] Acabamento de piso\n- [ ] Pintura\n- [ ] Esquadrias\n- [ ] Instalações elétricas\n- [ ] Instalações hidráulicas\n\nNão conformidades:\n', purpose: 'Garantir padrão de entrega', priority: 'high', area: 'Edificações' },
      { label: 'Controle de qualidade de etapa', title: 'Qualidade: ', description: 'Etapa construtiva:\n\nCritérios de aceite:\n- [ ] \n\nRegistros fotográficos:\n\nAprovação do responsável:\n', purpose: 'Assegurar qualidade em cada fase', priority: 'medium', area: 'Edificações' },
      { label: 'Diário de obra', title: 'Diário: ', description: 'Data:\n\nCondições climáticas:\n\nEfetivo em campo:\n- Pedreiros: \n- Serventes: \n- Eletricistas: \n- Encanadores: \n\nAtividades realizadas:\n\nOcorrências:\n\nFotos do dia:\n', purpose: 'Registrar evolução diária da obra', priority: 'medium', area: 'Edificações' },
      { label: 'Comissionamento de sistemas', title: 'Comissionamento: ', description: 'Sistema:\n- [ ] Elétrico\n- [ ] Hidráulico\n- [ ] HVAC\n- [ ] Incêndio\n- [ ] Elevadores\n\nTestes realizados:\n\nResultados:\n\nPendências:\n\nLaudo de aceite:\n', purpose: 'Garantir funcionamento dos sistemas antes da entrega', priority: 'critical', area: 'Edificações' },
    ],
  },
  {
    area: '⚙️ Engenharia',
    templates: [
      { label: 'Análise de solo/fundação', title: 'Análise: ', description: 'Localização:\n\nTipo de ensaio:\n- [ ] SPT\n- [ ] CPT\n- [ ] Placa de carga\n\nResultados principais:\n\nRecomendação de fundação:\n', purpose: 'Embasar decisão de fundação com laudo técnico', priority: 'critical', area: 'Engenharia' },
      { label: 'Laudo técnico', title: 'Laudo: ', description: 'Objeto do laudo:\n\nNormas aplicáveis:\n\nConstatações:\n\nConclusão técnica:\n\nART/RRT:\n', purpose: 'Documentar parecer técnico com respaldo normativo', priority: 'high', area: 'Engenharia' },
      { label: 'Dimensionamento estrutural', title: 'Dimensionar: ', description: 'Elemento:\n- [ ] Viga\n- [ ] Pilar\n- [ ] Laje\n- [ ] Fundação\n\nCargas consideradas:\n\nNorma: NBR 6118\n\nMemorial de cálculo:\n\nResultado:\n', purpose: 'Garantir segurança estrutural conforme norma', priority: 'critical', area: 'Engenharia' },
      { label: 'Memorial de cálculo', title: 'Memorial: ', description: 'Disciplina:\n\nPremissas:\n\nCálculos principais:\n\nConclusões:\n\nAnexos:\n- [ ] Planilhas\n- [ ] Plantas\n- [ ] ART\n', purpose: 'Documentar premissas e cálculos técnicos', priority: 'high', area: 'Engenharia' },
      { label: 'Acompanhamento de concretagem', title: 'Concretagem: ', description: 'Elemento:\n\nVolume previsto: m³\n\nFornecedor do concreto:\n\nFck:\n\nChecklist:\n- [ ] Formas conferidas\n- [ ] Armadura conferida\n- [ ] Espaçadores posicionados\n- [ ] Slump test OK\n- [ ] Corpo de prova coletado\n- [ ] Vibrado adequadamente\n- [ ] Cura iniciada\n\nObservações:\n', purpose: 'Garantir qualidade da concretagem', priority: 'critical', area: 'Engenharia' },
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
      { label: 'Mapa comparativo de preços', title: 'Mapa comparativo: ', description: 'Item:\n\nFornecedor A:\n- Preço: R$\n- Prazo: dias\n- Condição: \n\nFornecedor B:\n- Preço: R$\n- Prazo: dias\n- Condição: \n\nFornecedor C:\n- Preço: R$\n- Prazo: dias\n- Condição: \n\nRecomendação:\n', purpose: 'Comparar propostas de forma estruturada', priority: 'medium', area: 'Compras' },
      { label: 'Qualificação de fornecedor', title: 'Qualificar fornecedor: ', description: 'Fornecedor:\n\nCNPJ:\n\nCritérios avaliados:\n- [ ] Certidões negativas\n- [ ] Capacidade técnica\n- [ ] Referências de obras\n- [ ] Condições comerciais\n- [ ] Prazo de entrega\n\nParecer:\n', purpose: 'Garantir fornecedores qualificados', priority: 'medium', area: 'Compras' },
    ],
  },
  {
    area: '💰 Financeiro',
    templates: [
      { label: 'Medição de obra', title: 'Medição: ', description: 'Período:\n\nEtapas medidas:\n- [ ] \n\nValor da medição: R$ \n\nDocumentos anexos:\n- [ ] Boletim de medição\n- [ ] Fotos\n- [ ] ART\n', purpose: 'Faturar etapas concluídas corretamente', priority: 'critical', area: 'Financeiro' },
      { label: 'Conciliação de pagamentos', title: 'Conciliar: ', description: 'Fornecedor/Prestador:\n\nValor contratado: R$ \nValor pago: R$ \nSaldo: R$ \n\nPendências:\n- [ ] \n\nPróximo vencimento:\n', purpose: 'Manter controle financeiro preciso', priority: 'high', area: 'Financeiro' },
      { label: 'Fluxo de caixa da obra', title: 'Fluxo de caixa: ', description: 'Obra:\n\nPeríodo:\n\nEntradas previstas: R$\nSaídas previstas: R$\nSaldo projetado: R$\n\nPontos de atenção:\n- [ ] \n\nAções necessárias:\n', purpose: 'Antecipar necessidade de caixa', priority: 'high', area: 'Financeiro' },
      { label: 'Reajuste contratual', title: 'Reajuste: ', description: 'Contrato:\n\nÍndice de reajuste: (INCC / IPCA / IGP-M)\n\nData-base:\n\nValor original: R$\nValor reajustado: R$\nDiferença: R$\n\nCálculo:\n\nAprovação:\n', purpose: 'Aplicar reajustes contratuais corretamente', priority: 'high', area: 'Financeiro' },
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
