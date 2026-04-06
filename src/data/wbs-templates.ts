export interface WBSNode {
  code: string;
  name: string;
  children?: WBSNode[];
  _removed?: boolean;
}

export interface WBSTemplate {
  id: string;
  label: string;
  emoji: string;
  description: string;
  themes: WBSNode[];
}

import { labutare2Template, labutare2Dependencies } from './wbs-templates-labutare2';
export { labutare2Dependencies } from './wbs-templates-labutare2';

export const wbsTemplates: WBSTemplate[] = [
  {
    id: 'residencial-padrao',
    label: 'Residencial Padrão',
    emoji: '🏠',
    description: 'Casa ou edifício residencial com estrutura convencional',
    themes: [
      {
        code: '1', name: 'Serviços Preliminares', children: [
          { code: '1.1', name: 'Limpeza do terreno' },
          { code: '1.2', name: 'Locação da obra' },
          { code: '1.3', name: 'Canteiro de obras' },
          { code: '1.4', name: 'Tapume e proteção' },
          { code: '1.5', name: 'Ligações provisórias (água/energia)' },
        ],
      },
      {
        code: '2', name: 'Infraestrutura', children: [
          { code: '2.1', name: 'Escavação e movimentação de terra' },
          { code: '2.2', name: 'Fundação (estacas/sapatas)' },
          { code: '2.3', name: 'Baldrame / Blocos' },
          { code: '2.4', name: 'Impermeabilização de fundação' },
        ],
      },
      {
        code: '3', name: 'Supraestrutura', children: [
          { code: '3.1', name: 'Formas' },
          { code: '3.2', name: 'Armação / Ferragem' },
          { code: '3.3', name: 'Concretagem de pilares' },
          { code: '3.4', name: 'Concretagem de vigas' },
          { code: '3.5', name: 'Concretagem de lajes' },
          { code: '3.6', name: 'Escadas' },
        ],
      },
      {
        code: '4', name: 'Alvenaria e Vedação', children: [
          { code: '4.1', name: 'Alvenaria de vedação' },
          { code: '4.2', name: 'Vergas e contravergas' },
          { code: '4.3', name: 'Encunhamento' },
        ],
      },
      {
        code: '5', name: 'Instalações Hidrossanitárias', children: [
          { code: '5.1', name: 'Água fria' },
          { code: '5.2', name: 'Água quente' },
          { code: '5.3', name: 'Esgoto sanitário' },
          { code: '5.4', name: 'Águas pluviais' },
          { code: '5.5', name: 'Louças e metais' },
        ],
      },
      {
        code: '6', name: 'Instalações Elétricas', children: [
          { code: '6.1', name: 'Eletrodutos e fiação' },
          { code: '6.2', name: 'Quadro de distribuição' },
          { code: '6.3', name: 'Interruptores e tomadas' },
          { code: '6.4', name: 'Iluminação' },
          { code: '6.5', name: 'SPDA (para-raios)' },
        ],
      },
      {
        code: '7', name: 'Revestimentos', children: [
          { code: '7.1', name: 'Chapisco' },
          { code: '7.2', name: 'Emboço / Reboco' },
          { code: '7.3', name: 'Contrapiso' },
          { code: '7.4', name: 'Cerâmica / Porcelanato (piso)' },
          { code: '7.5', name: 'Cerâmica / Porcelanato (parede)' },
          { code: '7.6', name: 'Forro de gesso' },
        ],
      },
      {
        code: '8', name: 'Esquadrias', children: [
          { code: '8.1', name: 'Esquadrias de alumínio' },
          { code: '8.2', name: 'Portas de madeira' },
          { code: '8.3', name: 'Vidros' },
          { code: '8.4', name: 'Porta de entrada blindada' },
        ],
      },
      {
        code: '9', name: 'Cobertura', children: [
          { code: '9.1', name: 'Estrutura do telhado' },
          { code: '9.2', name: 'Telhas' },
          { code: '9.3', name: 'Calhas e rufos' },
          { code: '9.4', name: 'Impermeabilização de laje' },
        ],
      },
      {
        code: '10', name: 'Pintura e Acabamento', children: [
          { code: '10.1', name: 'Massa corrida / PVA' },
          { code: '10.2', name: 'Pintura interna' },
          { code: '10.3', name: 'Pintura externa' },
          { code: '10.4', name: 'Textura / Grafiato' },
          { code: '10.5', name: 'Rodapés e soleiras' },
        ],
      },
      {
        code: '11', name: 'Áreas Externas', children: [
          { code: '11.1', name: 'Muro e gradil' },
          { code: '11.2', name: 'Calçada e passeio' },
          { code: '11.3', name: 'Paisagismo' },
          { code: '11.4', name: 'Garagem / Estacionamento' },
        ],
      },
      {
        code: '12', name: 'Limpeza e Entrega', children: [
          { code: '12.1', name: 'Limpeza final' },
          { code: '12.2', name: 'Vistoria de entrega' },
          { code: '12.3', name: 'As-built e documentação' },
          { code: '12.4', name: 'Habite-se' },
        ],
      },
    ],
  },
  {
    id: 'comercial-loja',
    label: 'Comercial — Loja/Escritório',
    emoji: '🏢',
    description: 'Reforma ou construção de espaço comercial, loja ou escritório',
    themes: [
      {
        code: '1', name: 'Preliminares e Projetos', children: [
          { code: '1.1', name: 'Levantamento do existente' },
          { code: '1.2', name: 'Projeto arquitetônico' },
          { code: '1.3', name: 'Projeto de interiores' },
          { code: '1.4', name: 'Aprovação e licenças' },
          { code: '1.5', name: 'Canteiro e tapume' },
        ],
      },
      {
        code: '2', name: 'Demolição e Remoção', children: [
          { code: '2.1', name: 'Demolição de alvenarias' },
          { code: '2.2', name: 'Remoção de revestimentos' },
          { code: '2.3', name: 'Remoção de instalações' },
          { code: '2.4', name: 'Transporte de entulho' },
        ],
      },
      {
        code: '3', name: 'Estrutura e Vedação', children: [
          { code: '3.1', name: 'Reforço estrutural (se necessário)' },
          { code: '3.2', name: 'Alvenaria / Drywall' },
          { code: '3.3', name: 'Divisórias e painéis' },
        ],
      },
      {
        code: '4', name: 'Instalações', children: [
          {
            code: '4.1', name: 'Elétricas e dados', children: [
              { code: '4.1.1', name: 'Infraestrutura elétrica' },
              { code: '4.1.2', name: 'Cabeamento estruturado' },
              { code: '4.1.3', name: 'Quadros e disjuntores' },
              { code: '4.1.4', name: 'Iluminação comercial' },
            ],
          },
          {
            code: '4.2', name: 'Hidrossanitárias', children: [
              { code: '4.2.1', name: 'Pontos de água (copa/banheiros)' },
              { code: '4.2.2', name: 'Esgoto e ventilação' },
            ],
          },
          {
            code: '4.3', name: 'Ar-condicionado / HVAC', children: [
              { code: '4.3.1', name: 'Infraestrutura de dutos' },
              { code: '4.3.2', name: 'Instalação de equipamentos' },
            ],
          },
          {
            code: '4.4', name: 'Prevenção de incêndio', children: [
              { code: '4.4.1', name: 'Extintores e sinalização' },
              { code: '4.4.2', name: 'Iluminação de emergência' },
              { code: '4.4.3', name: 'AVCB / CLCB' },
            ],
          },
        ],
      },
      {
        code: '5', name: 'Revestimentos e Acabamentos', children: [
          { code: '5.1', name: 'Piso (porcelanato/vinílico/epóxi)' },
          { code: '5.2', name: 'Paredes (pintura/papel de parede)' },
          { code: '5.3', name: 'Forro (gesso/mineral)' },
          { code: '5.4', name: 'Esquadrias e vidros' },
          { code: '5.5', name: 'Fachada e comunicação visual' },
        ],
      },
      {
        code: '6', name: 'Mobiliário e Marcenaria', children: [
          { code: '6.1', name: 'Bancadas e balcões' },
          { code: '6.2', name: 'Armários e estantes' },
          { code: '6.3', name: 'Mesas e cadeiras' },
          { code: '6.4', name: 'Recepção e espera' },
        ],
      },
      {
        code: '7', name: 'Sistemas e Tecnologia', children: [
          { code: '7.1', name: 'Controle de acesso' },
          { code: '7.2', name: 'CFTV / Câmeras' },
          { code: '7.3', name: 'Automação (iluminação/AC)' },
          { code: '7.4', name: 'Sonorização' },
        ],
      },
      {
        code: '8', name: 'Limpeza e Entrega', children: [
          { code: '8.1', name: 'Limpeza final' },
          { code: '8.2', name: 'Vistoria e punch list' },
          { code: '8.3', name: 'Documentação e as-built' },
          { code: '8.4', name: 'Treinamento de operação' },
        ],
      },
    ],
  },
  {
    id: 'industrial-galpao',
    label: 'Industrial — Galpão',
    emoji: '🏭',
    description: 'Galpão industrial ou logístico com estrutura metálica/pré-moldada',
    themes: [
      {
        code: '1', name: 'Serviços Preliminares', children: [
          { code: '1.1', name: 'Sondagem e topografia' },
          { code: '1.2', name: 'Licenciamento ambiental' },
          { code: '1.3', name: 'Terraplanagem' },
          { code: '1.4', name: 'Canteiro de obras' },
          { code: '1.5', name: 'Drenagem do terreno' },
        ],
      },
      {
        code: '2', name: 'Fundação', children: [
          { code: '2.1', name: 'Estacas / Tubulões' },
          { code: '2.2', name: 'Blocos e cálices' },
          { code: '2.3', name: 'Vigas baldrame' },
          { code: '2.4', name: 'Piso industrial (concreto polido)' },
        ],
      },
      {
        code: '3', name: 'Estrutura', children: [
          { code: '3.1', name: 'Pilares (metálico/pré-moldado)' },
          { code: '3.2', name: 'Vigas e treliças' },
          { code: '3.3', name: 'Cobertura (telha metálica)' },
          { code: '3.4', name: 'Fechamento lateral (telhas/painéis)' },
          { code: '3.5', name: 'Calhas e rufos industriais' },
        ],
      },
      {
        code: '4', name: 'Instalações', children: [
          { code: '4.1', name: 'Elétrica industrial (força)' },
          { code: '4.2', name: 'Iluminação industrial (LED)' },
          { code: '4.3', name: 'Hidráulica e sanitário' },
          { code: '4.4', name: 'Prevenção de incêndio (hidrantes/sprinklers)' },
          { code: '4.5', name: 'Ar comprimido (se aplicável)' },
          { code: '4.6', name: 'Ventilação / Exaustão' },
        ],
      },
      {
        code: '5', name: 'Áreas Administrativas', children: [
          { code: '5.1', name: 'Alvenaria / Drywall (escritórios)' },
          { code: '5.2', name: 'Revestimentos e acabamentos' },
          { code: '5.3', name: 'Banheiros e vestiários' },
          { code: '5.4', name: 'Refeitório / Copa' },
          { code: '5.5', name: 'Ar-condicionado' },
        ],
      },
      {
        code: '6', name: 'Áreas Externas e Logística', children: [
          { code: '6.1', name: 'Pátio de manobras' },
          { code: '6.2', name: 'Docas de carga/descarga' },
          { code: '6.3', name: 'Portaria e guarita' },
          { code: '6.4', name: 'Cerca / Muro perimetral' },
          { code: '6.5', name: 'Estacionamento' },
          { code: '6.6', name: 'Paisagismo e sinalização' },
        ],
      },
      {
        code: '7', name: 'Comissionamento e Entrega', children: [
          { code: '7.1', name: 'Testes de sistemas' },
          { code: '7.2', name: 'AVCB' },
          { code: '7.3', name: 'Habite-se / Alvará de funcionamento' },
          { code: '7.4', name: 'As-built e manuais' },
          { code: '7.5', name: 'Limpeza final' },
        ],
      },
    ],
  },
  {
    id: 'residencial-multifamiliar',
    label: 'Residencial Multifamiliar',
    emoji: '🏬',
    description: 'Edifício de apartamentos com áreas comuns e lazer',
    themes: [
      {
        code: '1', name: 'Serviços Preliminares', children: [
          { code: '1.1', name: 'Sondagem SPT' },
          { code: '1.2', name: 'Topografia' },
          { code: '1.3', name: 'Projeto legal e aprovação' },
          { code: '1.4', name: 'Demolição (se existente)' },
          { code: '1.5', name: 'Canteiro e instalações provisórias' },
          { code: '1.6', name: 'Contenção / Escavação' },
        ],
      },
      {
        code: '2', name: 'Fundação e Subsolo', children: [
          { code: '2.1', name: 'Fundação profunda' },
          { code: '2.2', name: 'Cortina / Muro de arrimo' },
          { code: '2.3', name: 'Impermeabilização do subsolo' },
          { code: '2.4', name: 'Piso do estacionamento' },
          { code: '2.5', name: 'Rampas de acesso' },
        ],
      },
      {
        code: '3', name: 'Estrutura', children: [
          { code: '3.1', name: 'Pavimento tipo (formas+armação+concreto)' },
          { code: '3.2', name: 'Cobertura / Ático' },
          { code: '3.3', name: 'Reservatórios (inferior/superior)' },
          { code: '3.4', name: 'Casa de máquinas' },
        ],
      },
      {
        code: '4', name: 'Alvenaria', children: [
          { code: '4.1', name: 'Alvenaria de periferia' },
          { code: '4.2', name: 'Alvenaria interna (unidades)' },
          { code: '4.3', name: 'Alvenaria áreas comuns' },
          { code: '4.4', name: 'Vergas, contravergas e encunhamento' },
        ],
      },
      {
        code: '5', name: 'Instalações', children: [
          { code: '5.1', name: 'Elétrica (unidades + comum)' },
          { code: '5.2', name: 'Hidráulica' },
          { code: '5.3', name: 'Esgoto e ventilação' },
          { code: '5.4', name: 'Gás (se aplicável)' },
          { code: '5.5', name: 'Prevenção de incêndio' },
          { code: '5.6', name: 'Elevadores' },
          { code: '5.7', name: 'Interfone / CFTV' },
          { code: '5.8', name: 'SPDA' },
        ],
      },
      {
        code: '6', name: 'Revestimentos', children: [
          { code: '6.1', name: 'Chapisco e reboco (fachada)' },
          { code: '6.2', name: 'Reboco interno' },
          { code: '6.3', name: 'Contrapiso' },
          { code: '6.4', name: 'Cerâmica (unidades)' },
          { code: '6.5', name: 'Porcelanato (áreas comuns)' },
          { code: '6.6', name: 'Forro de gesso' },
        ],
      },
      {
        code: '7', name: 'Esquadrias e Vidros', children: [
          { code: '7.1', name: 'Esquadrias de alumínio' },
          { code: '7.2', name: 'Portas internas' },
          { code: '7.3', name: 'Porta corta-fogo' },
          { code: '7.4', name: 'Guarda-corpos' },
          { code: '7.5', name: 'Vidros e espelhos' },
        ],
      },
      {
        code: '8', name: 'Pintura', children: [
          { code: '8.1', name: 'Pintura interna (unidades)' },
          { code: '8.2', name: 'Pintura áreas comuns' },
          { code: '8.3', name: 'Pintura de fachada' },
          { code: '8.4', name: 'Textura / Detalhes' },
        ],
      },
      {
        code: '9', name: 'Áreas Comuns e Lazer', children: [
          { code: '9.1', name: 'Hall de entrada / Lobby' },
          { code: '9.2', name: 'Salão de festas' },
          { code: '9.3', name: 'Piscina e deck' },
          { code: '9.4', name: 'Playground' },
          { code: '9.5', name: 'Academia / Fitness' },
          { code: '9.6', name: 'Churrasqueira / Gourmet' },
        ],
      },
      {
        code: '10', name: 'Áreas Externas', children: [
          { code: '10.1', name: 'Muro e gradil perimetral' },
          { code: '10.2', name: 'Portaria e controle de acesso' },
          { code: '10.3', name: 'Paisagismo' },
          { code: '10.4', name: 'Pavimentação externa' },
          { code: '10.5', name: 'Iluminação externa' },
        ],
      },
      {
        code: '11', name: 'Limpeza e Entrega', children: [
          { code: '11.1', name: 'Limpeza fina' },
          { code: '11.2', name: 'Vistoria por unidade' },
          { code: '11.3', name: 'Individualização (água/energia)' },
          { code: '11.4', name: 'Habite-se e averbação' },
          { code: '11.5', name: 'Manual do proprietário' },
          { code: '11.6', name: 'Entrega de chaves' },
        ],
      },
    ],
  },
  {
    id: 'reforma-apt',
    label: 'Reforma de Apartamento',
    emoji: '🔨',
    description: 'Reforma residencial de apartamento existente',
    themes: [
      {
        code: '1', name: 'Planejamento', children: [
          { code: '1.1', name: 'Levantamento e medições' },
          { code: '1.2', name: 'Projeto de reforma' },
          { code: '1.3', name: 'Aprovação do condomínio' },
          { code: '1.4', name: 'Orçamento e contratações' },
        ],
      },
      {
        code: '2', name: 'Demolição e Remoção', children: [
          { code: '2.1', name: 'Demolição de alvenaria' },
          { code: '2.2', name: 'Remoção de pisos e revestimentos' },
          { code: '2.3', name: 'Remoção de louças e metais' },
          { code: '2.4', name: 'Transporte de entulho (caçamba)' },
        ],
      },
      {
        code: '3', name: 'Instalações', children: [
          { code: '3.1', name: 'Elétrica (novo circuito/quadro)' },
          { code: '3.2', name: 'Hidráulica (pontos novos)' },
          { code: '3.3', name: 'Gás' },
          { code: '3.4', name: 'Ar-condicionado (infraestrutura)' },
        ],
      },
      {
        code: '4', name: 'Vedação e Alvenaria', children: [
          { code: '4.1', name: 'Novas paredes (alvenaria/drywall)' },
          { code: '4.2', name: 'Aberturas (vãos de porta)' },
        ],
      },
      {
        code: '5', name: 'Revestimentos', children: [
          { code: '5.1', name: 'Contrapiso e nivelamento' },
          { code: '5.2', name: 'Piso (porcelanato/laminado/vinílico)' },
          { code: '5.3', name: 'Azulejo (cozinha/banheiro)' },
          { code: '5.4', name: 'Forro de gesso' },
          { code: '5.5', name: 'Rodapés e soleiras' },
        ],
      },
      {
        code: '6', name: 'Marcenaria', children: [
          { code: '6.1', name: 'Cozinha planejada' },
          { code: '6.2', name: 'Armários de quartos' },
          { code: '6.3', name: 'Banheiro (gabinete/espelho)' },
          { code: '6.4', name: 'Estante / Home office' },
          { code: '6.5', name: 'Lavanderia' },
        ],
      },
      {
        code: '7', name: 'Pintura e Acabamento', children: [
          { code: '7.1', name: 'Massa corrida' },
          { code: '7.2', name: 'Pintura de paredes' },
          { code: '7.3', name: 'Pintura de teto' },
          { code: '7.4', name: 'Instalação de louças e metais' },
          { code: '7.5', name: 'Instalação de interruptores/tomadas' },
        ],
      },
      {
        code: '8', name: 'Limpeza e Entrega', children: [
          { code: '8.1', name: 'Limpeza pós-obra' },
          { code: '8.2', name: 'Vistoria e ajustes' },
        ],
      },
    ],
  },
  {
    id: 'incorporacao-imobiliaria',
    label: 'Labutare 1',
    emoji: '🏗️',
    description: 'Ciclo completo de incorporação: documentação, regularização, projetos legais/básicos/executivos/as-built e documentação final',
    themes: [
      { code: '1', name: 'Documentação Preliminar' },
      { code: '2', name: 'Levantamento Planialtimétrico' },
      { code: '3', name: 'Estudo de Viabilidade' },
      {
        code: '4', name: 'Regularização', children: [
          { code: '4.1', name: 'Cadastramento' },
          { code: '4.2', name: 'Retificação' },
          { code: '4.3', name: 'Remembramento' },
          { code: '4.4', name: 'Desapropriação' },
          { code: '4.5', name: 'Doação' },
          { code: '4.6', name: 'Instituição de Faixa ou Servidão Sanitária' },
          { code: '4.7', name: 'Demolição' },
          { code: '4.8', name: 'Modificação' },
        ],
      },
      {
        code: '5', name: 'Parcelamento do Solo', children: [
          { code: '5.1', name: 'Desmembramento' },
          { code: '5.2', name: 'Loteamento' },
          { code: '5.3', name: 'Infraestrutura' },
          { code: '5.4', name: 'Ambiental' },
          { code: '5.6', name: 'IPHAN' },
          { code: '5.7', name: 'COMAER' },
          { code: '5.8', name: 'Outorga DAEE' },
        ],
      },
      {
        code: '6', name: 'Projetos', children: [
          {
            code: '6.1', name: 'Projetos Legais', children: [
              { code: '6.1.1', name: 'Arquitetura' },
              { code: '6.1.2', name: 'Infraestrutura' },
              { code: '6.1.3', name: 'Bombeiros' },
              { code: '6.1.4', name: 'Stand de Vendas' },
            ],
          },
          {
            code: '6.2', name: 'Projetos Básicos', children: [
              { code: '6.2.1', name: 'Arquitetura' },
              { code: '6.2.2', name: 'Infraestrutura' },
              { code: '6.2.3', name: 'Instalações' },
              { code: '6.2.4', name: 'Bombeiros' },
              { code: '6.2.5', name: 'Estrutural' },
              { code: '6.2.6', name: 'Telhado' },
              { code: '6.2.7', name: 'Fundação' },
              { code: '6.2.8', name: 'Stand de Vendas' },
            ],
          },
          {
            code: '6.3', name: 'Projetos Executivos', children: [
              { code: '6.3.1', name: 'Arquitetura' },
              { code: '6.3.2', name: 'Infraestrutura' },
              { code: '6.3.3', name: 'Instalações' },
              { code: '6.3.4', name: 'Bombeiros' },
              { code: '6.3.5', name: 'Estrutural' },
              { code: '6.3.6', name: 'Telhado' },
              { code: '6.3.7', name: 'Fundação' },
              { code: '6.3.8', name: 'Stand de Vendas' },
            ],
          },
          {
            code: '6.4', name: 'Projetos As Built', children: [
              { code: '6.4.1', name: 'Arquitetura' },
              { code: '6.4.2', name: 'Infraestrutura' },
              { code: '6.4.3', name: 'Instalações' },
              { code: '6.4.4', name: 'Bombeiros' },
              { code: '6.4.5', name: 'Estrutural' },
              { code: '6.4.6', name: 'Telhado' },
              { code: '6.4.7', name: 'Fundação' },
              { code: '6.4.8', name: 'Stand de Vendas' },
            ],
          },
          { code: '6.5', name: 'Maquetes Eletrônicas' },
        ],
      },
      {
        code: '7', name: 'Documentos Projetos', children: [
          { code: '7.1', name: 'Certidões Externas' },
          { code: '7.2', name: 'Declarações Externas' },
          { code: '7.3', name: 'Laudos' },
          { code: '7.4', name: 'Licenças' },
          { code: '7.5', name: 'Anuências' },
          { code: '7.6', name: 'PBE — ENCE Bomba d\'Água' },
          { code: '7.7', name: 'Incorporação' },
          { code: '7.8', name: 'Carta Proposta CEF' },
          { code: '7.9', name: 'Peças Técnicas CEF' },
          { code: '7.10', name: 'Manuais' },
          { code: '7.11', name: 'EIV / RIT' },
        ],
      },
    ],
  },
  labutare2Template,
];
