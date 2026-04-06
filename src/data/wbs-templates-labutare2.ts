import type { WBSNode } from './wbs-templates';

export interface WBSDependencyDef {
  from: string;
  to: string;
}

export const labutare2Template = {
  id: 'labutare-2',
  label: 'Labutare 2',
  emoji: '🏢',
  description: 'Template completo de incorporação imobiliária: documentação, regularização, parcelamento, projetos e documentos (675 itens, 7 demandas)',
  themes: [
      {
        code: '1', name: 'DOCUMENTAÇÃO PRELIMINAR', children: [
          { code: '1.1', name: 'MATRÍCULA_TRANSCRIÇÃO_ESCRITURA' },
          { code: '1.2', name: 'KMZ' },
          { code: '1.3', name: 'IPTU_INCRA' },
          { code: '1.4', name: 'CND' },
          { code: '1.5', name: 'CONTRATO COMPRA E VENDA' },
          { code: '1.6', name: 'PROCURAÇÃO' },
          {
            code: '1.7', name: 'EMPLASA_IGC', children: [
              { code: '1.7.1', name: 'EMPLASA_IGC - MAPA LOCAL' },
              { code: '1.7.2', name: 'EMPLASA_IGC - ESTUDO DATAGEO' },
              { code: '1.7.3', name: 'EMPLASA_IGC - CERTIDÃO LIMITE DE MUNICÍPIO' },
            ],
          },
        ],
      },
      {
        code: '2', name: 'LAVANTAMENTO PLANIALTIMÉTRICO', children: [
          {
            code: '2.1', name: 'PRIMITIVO', children: [
              { code: '2.1.1', name: 'ART_TRT' },
            ],
          },
          {
            code: '2.2', name: 'LEPAC', children: [
              { code: '2.2.1', name: 'HISTÓRICO DO PROJETO' },
              { code: '2.2.2', name: 'PROJETOS' },
              { code: '2.2.3', name: 'ART_TRT' },
            ],
          },
        ],
      },
      {
        code: '3', name: 'ESTUDO DE VIABILIDADE', children: [
          {
            code: '3.1', name: 'LEGISLAÇÃO', children: [
              { code: '3.1.1', name: 'LEIS' },
              {
                code: '3.1.2', name: 'DECRETOS', children: [
                  { code: '3.1.2.1', name: 'DESAPROPRIAÇÃO' },
                  { code: '3.1.2.2', name: 'DOAÇÃO' },
                  { code: '3.1.2.3', name: 'APROVAÇÃO DE LOTEAMENTO' },
                ],
              },
              { code: '3.1.3', name: 'EDITAIS' },
              { code: '3.1.4', name: 'PORTARIAS' },
            ],
          },
          {
            code: '3.2', name: 'ANTEPROJETO', children: [
              { code: '3.2.1', name: 'HISTÓRICO DO PROJETO' },
            ],
          },
          { code: '3.3', name: 'FICHA TÉCNICA PRELIMINAR' },
          {
            code: '3.4', name: 'DIRETRIZES', children: [
              { code: '3.4.1', name: 'ÁGUA E ESGOTO' },
              { code: '3.4.2', name: 'ENERGIA ELÉTRICA' },
              { code: '3.4.3', name: 'URBANÍSTICAS_CERTIDÃO USO DO SOLO' },
              { code: '3.4.4', name: 'GÁS' },
            ],
          },
          { code: '3.5', name: 'ANTIGOS' },
        ],
      },
      {
        code: '4', name: 'REGULARIZAÇÃO', children: [
          {
            code: '4.1', name: 'CADASTRAMENTO', children: [
              { code: '4.1.1', name: 'HISTÓRICO DO PROJETO' },
              { code: '4.1.2', name: 'REQUERIMENTO' },
              { code: '4.1.3', name: 'PROJETOS' },
              { code: '4.1.4', name: 'ARTs' },
              { code: '4.1.5', name: 'PROJETOS APROVADOS' },
            ],
          },
          {
            code: '4.2', name: 'RETIFICAÇÃO', children: [
              { code: '4.2.1', name: 'HITÓRICO DO PROJETO' },
              { code: '4.2.2', name: 'REQUERIMENTO' },
              { code: '4.2.3', name: 'PROJETOS' },
              { code: '4.2.4', name: 'MEMORIAL DESCRITIVO' },
              { code: '4.2.5', name: 'MATRÍCULAS DOS CONFRONTANTES' },
              { code: '4.2.6', name: 'ARTs' },
              { code: '4.2.7', name: 'DOCUMENTAÇÃO COMPLEMENTAR' },
              { code: '4.2.8', name: 'PROJETOS APROVADOS' },
            ],
          },
          {
            code: '4.3', name: 'DESAPROPRIAÇÃO', children: [
              { code: '4.3.1', name: 'HITÓRICO DO PROJETO' },
              { code: '4.3.2', name: 'REQUERIMENTO' },
              { code: '4.3.3', name: 'PROJETOS' },
              { code: '4.3.4', name: 'MEMORIAL DESCRITIVO' },
              { code: '4.3.5', name: 'ARTs' },
              { code: '4.3.6', name: 'DOCUMENTAÇÃO COMPLEMENTAR' },
              { code: '4.3.7', name: 'PROJETOS APROVADOS' },
            ],
          },
          {
            code: '4.4', name: 'DOAÇÃO', children: [
              { code: '4.4.1', name: 'HITÓRICO DO PROJETO' },
              { code: '4.4.2', name: 'REQUERIMENTO' },
              { code: '4.4.3', name: 'PROJETOS' },
              { code: '4.4.4', name: 'MEMORIAL DESCRITIVO' },
              { code: '4.4.5', name: 'ARTs' },
              { code: '4.4.6', name: 'PROJETOS APROVADOS' },
            ],
          },
          {
            code: '4.5', name: 'INSTITUIÇÃO DE FAIXA OU VIELA DE SERVIDÃO', children: [
              { code: '4.5.1', name: 'HISTÓRICO DO PROJETO' },
              { code: '4.5.2', name: 'PROJETOS' },
              { code: '4.5.3', name: 'MEMORIAL DESCRITIVO' },
              { code: '4.5.4', name: 'ARTs' },
              { code: '4.5.5', name: 'PROJETOS APROVADOS' },
            ],
          },
          { code: '4.6', name: 'ANTIGOS' },
        ],
      },
      {
        code: '5', name: 'PARCELAMENTO DO SOLO', children: [
          {
            code: '5.1', name: 'DESMEMBRAMENTO', children: [
              { code: '5.1.1', name: 'HISTÓRICO DO PROJETO' },
              { code: '5.1.2', name: 'REQUERIMENTO' },
              { code: '5.1.3', name: 'PROJETOS' },
              { code: '5.1.4', name: 'MEMORIAL DESCRITIVO' },
              { code: '5.1.5', name: 'ARTs' },
              { code: '5.1.6', name: 'PROJETOS APROVADOS' },
            ],
          },
          {
            code: '5.2', name: 'LOTEAMENTO', children: [
              { code: '5.2.1', name: 'HITÓRICO DO PROJETO' },
              { code: '5.2.2', name: 'PROJETO URBANÍSTICO' },
              { code: '5.2.3', name: 'MEMORIAL DESCRITIVO E JUSTIFICATIVO' },
              { code: '5.2.4', name: 'MEMORIAL DAS ÁREAS PÚBLICAS' },
              { code: '5.2.5', name: 'MEMORAIL DOS LOTES' },
              { code: '5.2.6', name: 'ARTs' },
              { code: '5.2.7', name: 'APROVADOS PREFEITURA' },
              { code: '5.2.8', name: 'APROVADOS GRAPROHAB' },
            ],
          },
          {
            code: '5.3', name: 'INFRAESTRUTURA', children: [
              {
                code: '5.3.1', name: 'TERRAPLENAGEM', children: [
                  { code: '5.3.1.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.3.1.2', name: 'PROJETOS' },
                  { code: '5.3.1.3', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.3.1.4', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.3.2', name: 'GALERIA DE ÁGUAS PLUVIAIS', children: [
                  { code: '5.3.2.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.3.2.2', name: 'PROJETOS' },
                  { code: '5.3.2.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.3.2.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.3.2.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.3.3', name: 'ÁGUA', children: [
                  { code: '5.3.3.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.3.3.2', name: 'PROJETOS' },
                  { code: '5.3.3.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.3.3.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.3.3.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.3.4', name: 'ESGOTO', children: [
                  { code: '5.3.4.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.3.4.2', name: 'PROJETOS' },
                  { code: '5.3.4.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.3.4.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.3.4.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.3.5', name: 'PAVIMENTAÇÃO', children: [
                  { code: '5.3.5.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.3.5.2', name: 'PROJETOS' },
                  { code: '5.3.5.3', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.3.5.4', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.3.6', name: 'ELÉTRICA', children: [
                  { code: '5.3.6.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.3.6.2', name: 'PROJETOS' },
                  { code: '5.3.6.3', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.3.7', name: 'SINALIZAÇÃO DE TRÂNSITO', children: [
                  { code: '5.3.7.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.3.7.2', name: 'PROJETOS' },
                  { code: '5.3.7.3', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.3.7.4', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.3.8', name: 'SISTEMA DE LAZER', children: [
                  { code: '5.3.8.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.3.8.2', name: 'PROJETOS' },
                  { code: '5.3.8.3', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.3.8.4', name: 'PROJETOS APROVADOS' },
                ],
              },
              { code: '5.3.9', name: 'ARTs' },
              {
                code: '5.3.10', name: 'ARQUIVOS DE REFERÊNCIA', children: [
                  { code: '5.3.10.1', name: 'INFRA-MODELO' },
                  { code: '5.3.10.2', name: 'ARQUIVOS BIND' },
                ],
              },
            ],
          },
          {
            code: '5.4', name: 'AMBIENTAL', children: [
              { code: '5.4.1', name: 'HISTÓRICO DO PROJETO' },
              { code: '5.4.2', name: 'EXAME E MANIFESTAÇÃO AMBIENTAL (SMA 022)' },
              { code: '5.4.3', name: 'PLANTA URBANÍSTICA AMBIENTAL' },
              { code: '5.4.4', name: 'LAUDO DE CARACTERIZAÇÃO' },
              { code: '5.4.5', name: 'PROJETO DE COMPENSAÇÃO AMBIENTAL' },
              { code: '5.4.6', name: 'PROJETO DE REVEGETAÇÃO DE ÁREAS VERDES' },
              { code: '5.4.7', name: 'PROJETO DE ARBORIZAÇÃO VIAS PÚBLICAS' },
              { code: '5.4.8', name: 'LAUDO DE FAUNA' },
              { code: '5.4.9', name: 'LAUDO DE FEBRE MACULOSA' },
              { code: '5.4.10', name: 'LAUDO DE DESCARACTERIZAÇÃO DA NASCENTE' },
              { code: '5.4.11', name: 'LAUDO HIDROGEOLÓGICO' },
              { code: '5.4.12', name: 'LAUDO DE CONTAMINAÇÃO' },
              { code: '5.4.13', name: 'LAUDO BATIMÉTRICO' },
              { code: '5.4.14', name: 'MEMORIAL DE CARACTERIZAÇÃO DO EMPREENDIMENTO (MCE)' },
              { code: '5.4.15', name: 'PROJETO DE RECUPERAÇÃO DE ÁREAS DEGRADADAS (PRAD)' },
              { code: '5.4.16', name: 'ARTs' },
            ],
          },
          {
            code: '5.5', name: 'INFRAESTRUTURA NÃO INCIDENTE', children: [
              {
                code: '5.5.1', name: 'ÁGUA', children: [
                  { code: '5.5.1.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.5.1.2', name: 'PROJETOS' },
                  { code: '5.5.1.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.5.1.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.5.1.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.5.2', name: 'ESGOTO', children: [
                  { code: '5.5.2.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.5.2.2', name: 'PROJETOS' },
                  { code: '5.5.2.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.5.2.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.5.2.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.5.3', name: 'GALERIA DE ÁGUAS PLUVIAIS', children: [
                  { code: '5.5.3.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.5.3.2', name: 'PROJETOS' },
                  { code: '5.5.3.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.5.3.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.5.3.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.5.4', name: 'TERRAPLENAGEM', children: [
                  { code: '5.5.4.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.5.4.2', name: 'PROJETOS' },
                  { code: '5.5.4.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.5.4.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.5.4.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.5.5', name: 'PAVIMENTAÇÃO', children: [
                  { code: '5.5.5.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.5.5.2', name: 'PROJETOS' },
                  { code: '5.5.5.3', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.5.5.4', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.5.6', name: 'ESTAÇÃO ELEVATÓRIA DE ESGOTO (EEE)', children: [
                  { code: '5.5.6.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.5.6.2', name: 'PROJETOS' },
                  { code: '5.5.6.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.5.6.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.5.6.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.5.7', name: 'ESTAÇÃO DE TRATAMENTO DE ESGOTO (ETE)', children: [
                  { code: '5.5.7.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.5.7.2', name: 'PROJETOS' },
                  { code: '5.5.7.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.5.7.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.5.7.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '5.5.8', name: 'CONTRAPARTIDAS', children: [
                  { code: '5.5.8.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '5.5.8.2', name: 'PROJETOS' },
                  { code: '5.5.8.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '5.5.8.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '5.5.8.5', name: 'PROJETOS APROVADOS' },
                ],
              },
              { code: '5.5.9', name: 'ARTs' },
              {
                code: '5.5.10', name: 'ARQUIVOS DE REFERÊNCIA', children: [
                  { code: '5.5.10.1', name: 'INFRA-MODELO' },
                  { code: '5.5.10.2', name: 'ARQUIVOS BIND' },
                ],
              },
            ],
          },
          {
            code: '5.6', name: 'IPHAN', children: [
              { code: '5.6.1', name: 'FICHA DE CARACTERIZAÇÃO DE ATIVIDADE (FCA)' },
              { code: '5.6.2', name: 'TERMO DE COMPROMISSO DO EMPREENDEDOR (TCE)' },
              { code: '5.6.3', name: 'TERMO DE COMPROMISSO DO ARQUEÓLOGO COORDENADOR (TCAC)' },
              { code: '5.6.4', name: 'ARTs' },
            ],
          },
          {
            code: '5.7', name: 'COMAER', children: [
              { code: '5.7.1', name: 'DECLARAÇÃO DE INEXIGIBILIDADE' },
              { code: '5.7.2', name: 'APROVAÇÃO DE OBJETOS PROJETADOS EM ESPAÇO AÉREO – OPEA' },
            ],
          },
          {
            code: '5.8', name: 'OUTORGAS DAEE', children: [
              { code: '5.8.1', name: 'DISPENSA DE OUTORGA' },
              {
                code: '5.8.2', name: 'OUTORGA', children: [
                  {
                    code: '5.8.2.1', name: 'LANÇAMENTO SUPERFICIAL', children: [
                      { code: '5.8.2.1.1', name: 'FLUXOGRAMA DO USO DA ÁGUA' },
                    ],
                  },
                  {
                    code: '5.8.2.2', name: 'TRAVESSIA', children: [
                      {
                        code: '5.8.2.2.1', name: 'AÉREA (EXISTENTE)', children: [
                          { code: '5.8.2.2.1.1', name: 'PONTE OU PASSARELA' },
                          { code: '5.8.2.2.1.2', name: 'BUEIRO OU GALERIA' },
                          { code: '5.8.2.2.1.3', name: 'DUTO' },
                        ],
                      },
                      { code: '5.8.2.2.2', name: 'AÉREA (CABOS E DUTOS EM PONTES OU ATERROS DE BUEIROS)' },
                      {
                        code: '5.8.2.2.3', name: 'SUBTERRÂNEA', children: [
                          { code: '5.8.2.2.3.1', name: 'DUTOS' },
                          { code: '5.8.2.2.3.2', name: 'TUNEIS' },
                        ],
                      },
                    ],
                  },
                ],
              },
              {
                code: '5.8.3', name: 'DVI', children: [
                  {
                    code: '5.8.3.1', name: 'LANÇAMENTO SUPERFICIAL', children: [
                      { code: '5.8.3.1.1', name: 'FLUXOGRAMA DE USO DA ÁGUA' },
                    ],
                  },
                  {
                    code: '5.8.3.2', name: 'TRAVESSIA', children: [
                      { code: '5.8.3.2.1', name: 'AÉREA (EXISTENTE)' },
                      { code: '5.8.3.2.2', name: 'AÉREA (CABOS E DUTOS EM PONTES OUATERROS DE BUEIROS)' },
                      {
                        code: '5.8.3.2.3', name: 'SUBTERRÂNEA', children: [
                          { code: '5.8.3.2.3.1', name: 'DUTOS' },
                          { code: '5.8.3.2.3.2', name: 'TUNEIS' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          { code: '5.9', name: 'ANTIGOS' },
        ],
      },
      {
        code: '6', name: 'PROJETOS', children: [
          {
            code: '6.1', name: 'PROJETOS LEGAIS', children: [
              {
                code: '6.1.1', name: 'ARQUITETURA', children: [
                  { code: '6.1.1.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.1.1.2', name: 'PROJETOS' },
                  { code: '6.1.1.3', name: 'PROJETOS APROVADOS PREFEITURA' },
                  { code: '6.1.1.4', name: 'PROJETOS APROVADOS GRAPROHAB' },
                  { code: '6.1.1.5', name: 'ARTs' },
                  { code: '6.1.1.6', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.1.2', name: 'INFRAESTRUTURA', children: [
                  {
                    code: '6.1.2.1', name: 'TERRAPLENAGEM', children: [
                      { code: '6.1.2.1.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.1.2.1.2', name: 'PROJETOS' },
                      { code: '6.1.2.1.3', name: 'MEMORIAL DESCRITIVO' },
                      { code: '6.1.2.1.4', name: 'PROJETOS APROVADOS' },
                    ],
                  },
                  {
                    code: '6.1.2.2', name: 'GALERIA DE ÁGUAS PLUVIAIS', children: [
                      { code: '6.1.2.2.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.1.2.2.2', name: 'PROJETOS' },
                      { code: '6.1.2.2.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.1.2.2.4', name: 'MEMORIAL DESCRITIVO' },
                      { code: '6.1.2.2.5', name: 'PROJETOS APROVADOS' },
                    ],
                  },
                  {
                    code: '6.1.2.3', name: 'ÁGUA', children: [
                      { code: '6.1.2.3.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.1.2.3.2', name: 'PROJETOS' },
                      { code: '6.1.2.3.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.1.2.3.4', name: 'MEMORIAL DESCRITIVO' },
                      { code: '6.1.2.3.5', name: 'PROJETOS APROVADOS' },
                    ],
                  },
                  {
                    code: '6.1.2.4', name: 'ESGOTO', children: [
                      { code: '6.1.2.4.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.1.2.4.2', name: 'PROJETOS' },
                      { code: '6.1.2.4.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.1.2.4.4', name: 'MEMORIAL DESCRITIVO' },
                      { code: '6.1.2.4.5', name: 'PROJETOS APROVADOS' },
                    ],
                  },
                  {
                    code: '6.1.2.5', name: 'PAISAGISMO', children: [
                      { code: '6.1.2.5.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.1.2.5.2', name: 'PROJETOS' },
                      { code: '6.1.2.5.3', name: 'MEMORIAL DESCRITIVO' },
                      { code: '6.1.2.5.4', name: 'PROJETOS APROVADOS' },
                    ],
                  },
                  {
                    code: '6.1.2.6', name: 'ARQUIVOS DE REFERÊNCIA', children: [
                      { code: '6.1.2.6.1', name: 'INFRA-MODELO' },
                      { code: '6.1.2.6.2', name: 'ARQUIVOS BINDs' },
                    ],
                  },
                  { code: '6.1.2.7', name: 'ARTs' },
                  { code: '6.1.2.8', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.1.3', name: 'BOMBEIROS', children: [
                  { code: '6.1.3.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.1.3.2', name: 'PROJETOS' },
                  { code: '6.1.3.3', name: 'MEMORIAIS DE CÁLCULO' },
                  { code: '6.1.3.4', name: 'MEMORIAL DESCRITIVO' },
                  {
                    code: '6.1.3.5', name: 'FORMULÁRIOS', children: [
                      { code: '6.1.3.5.1', name: 'FORMULÁRIO DE SEGURANÇA CONTRA INCÊNDIO' },
                      { code: '6.1.3.5.2', name: 'FORMULÁRIO DE ENVIO DE PLANTAS' },
                      { code: '6.1.3.5.3', name: 'FORMULÁRIO DE ATENDIMENTO TÉCNICO (FAT)' },
                    ],
                  },
                  { code: '6.1.3.6', name: 'PROJETOS APROVADOS' },
                ],
              },
              {
                code: '6.1.4', name: 'STAND DE VENDAS', children: [
                  { code: '6.1.4.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.1.4.2', name: 'PROJETOS' },
                  { code: '6.1.4.3', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.1.4.4', name: 'PROJETOS APROVADOS' },
                ],
              },
              { code: '6.1.5', name: 'ANTIGOS' },
            ],
          },
          {
            code: '6.2', name: 'PROJETOS BÁSICOS', children: [
              {
                code: '6.2.1', name: 'ARQUITETURA', children: [
                  { code: '6.2.1.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.2.1.2', name: 'PROJETOS' },
                  { code: '6.2.1.3', name: 'ARTs' },
                ],
              },
              {
                code: '6.2.2', name: 'INFRAESTRUTURA', children: [
                  {
                    code: '6.2.2.1', name: 'TERRAPLENAGEM', children: [
                      { code: '6.2.2.1.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.2.2.1.2', name: 'PROJETOS' },
                    ],
                  },
                  {
                    code: '6.2.2.2', name: 'GALERIA DE ÁGUAS PLUVIAIS', children: [
                      { code: '6.2.2.2.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.2.2.2.2', name: 'PROJETOS' },
                      { code: '6.2.2.2.3', name: 'MEMORIAL DE CÁLCULO' },
                    ],
                  },
                  {
                    code: '6.2.2.3', name: 'ÁGUA', children: [
                      { code: '6.2.2.3.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.2.2.3.2', name: 'PROJETOS' },
                      { code: '6.2.2.3.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.2.2.3.1', name: 'HISTÓRICO DO PROJETO' },
                    ],
                  },
                  {
                    code: '6.2.2.4', name: 'ESGOTO', children: [
                      { code: '6.2.2.4.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.2.2.4.2', name: 'PROJETOS' },
                      { code: '6.2.2.4.3', name: 'MEMORIAL DE CÁLCULO' },
                    ],
                  },
                  {
                    code: '6.2.2.5', name: 'PAISAGISMO E PAVIMENTAÇÃO', children: [
                      { code: '6.2.2.5.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.2.2.5.2', name: 'PROJETOS' },
                    ],
                  },
                  {
                    code: '6.2.2.6', name: 'ELÉTRICA E LÓGICA', children: [
                      { code: '6.2.2.6.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.2.2.6.2', name: 'PROJETOS' },
                    ],
                  },
                  {
                    code: '6.2.2.7', name: 'GÁS', children: [
                      { code: '6.2.2.7.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.2.2.7.2', name: 'PROJETOS' },
                    ],
                  },
                  {
                    code: '6.2.2.8', name: 'ACESSIBILIDADE', children: [
                      { code: '6.2.2.8.2', name: 'PROJETOS DA ROTA ACESSÍVEL' },
                      { code: '6.2.2.8.3', name: 'LAYOUT DAS UNIDADES ADAPTADAS' },
                    ],
                  },
                  {
                    code: '6.2.2.9', name: 'ARQUIVOS DE REFERÊNCIA', children: [
                      { code: '6.2.2.9.1', name: 'INFRA-MODELO' },
                      { code: '6.2.2.9.2', name: 'ARQUIVOS BINDs' },
                    ],
                  },
                  { code: '6.2.2.10', name: 'ARTs' },
                  { code: '6.2.2.11', name: 'ANTIGOS' },
                ],
              },
            ],
          },
          {
            code: '6.3', name: 'PROJETO EXECUTIVO', children: [
              {
                code: '6.3.1', name: 'ARQUITETURA', children: [
                  { code: '6.3.1.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.3.1.2', name: 'PROJETOS' },
                  { code: '6.3.1.3', name: 'ARTs' },
                ],
              },
              {
                code: '6.3.2', name: 'FACHADA', children: [
                  { code: '6.3.2.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.3.2.2', name: 'PROJETOS' },
                  { code: '6.3.2.3', name: 'ARTs' },
                ],
              },
              {
                code: '6.3.3', name: 'INFRAESTRUTURA', children: [
                  {
                    code: '6.3.3.1', name: 'TERRAPLENAGEM', children: [
                      { code: '6.3.3.1.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.3.1.2', name: 'PROJETOS' },
                      { code: '6.3.3.1.3', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.3.2', name: 'GALERIA DE ÁGUAS PLUVIAIS', children: [
                      { code: '6.3.3.2.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.3.2.2', name: 'PROJETOS' },
                      { code: '6.3.3.2.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.3.2.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.3.3', name: 'ÁGUA', children: [
                      { code: '6.3.3.3.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.3.3.2', name: 'PROJETOS' },
                      { code: '6.3.3.3.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.3.3.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.3.4', name: 'ESGOTO', children: [
                      { code: '6.3.3.4.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.3.4.2', name: 'PROJETOS' },
                      { code: '6.3.3.4.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.3.4.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.3.5', name: 'PAISAGISMO', children: [
                      { code: '6.3.3.5.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.3.5.2', name: 'PROJETOS' },
                      { code: '6.3.3.5.3', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.3.6', name: 'PAVIMENTAÇÃO', children: [
                      { code: '6.3.3.6.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.3.6.2', name: 'PROJETOS' },
                      { code: '6.3.3.6.3', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.3.7', name: 'ELÉTRICA- TELEFONIA – INTERFONIA', children: [
                      { code: '6.3.3.7.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.3.7.2', name: 'PROJETOS' },
                      { code: '6.3.3.7.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.3.7.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.3.8', name: 'GÁS', children: [
                      { code: '6.3.3.8.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.3.8.2', name: 'PROJETOS' },
                      { code: '6.3.3.8.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.3.8.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.3.9', name: 'ACESSIBILIDADE', children: [
                      { code: '6.3.3.9.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.3.9.2', name: 'PROJETO ROTA ACESSÍVEL' },
                      { code: '6.3.3.9.3', name: 'LAYOUT DAS ROTAS ADAPTADAS' },
                      { code: '6.3.3.9.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                ],
              },
              {
                code: '6.3.4', name: 'INSTALAÇÕES', children: [
                  {
                    code: '6.3.4.1', name: 'HIDROSSANITÁRIO', children: [
                      { code: '6.3.4.1.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.4.1.2', name: 'PROJETOS' },
                      { code: '6.3.4.1.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.4.1.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.4.2', name: 'SITEMA DE AQUECIMENTO DE ÁGUA', children: [
                      { code: '6.3.4.2.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.4.2.2', name: 'PROJETOS' },
                      { code: '6.3.4.2.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.4.2.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.4.3', name: 'ELÉTRICA BAIXA TENSÃO', children: [
                      { code: '6.3.4.3.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.4.3.2', name: 'PROJETOS' },
                      { code: '6.3.4.3.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.4.3.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.4.4', name: 'DADOS_LÓGICA', children: [
                      { code: '6.3.4.4.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.4.4.2', name: 'PROJETOS' },
                      { code: '6.3.4.4.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.4.4.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.4.5', name: 'SPDA', children: [
                      { code: '6.3.4.5.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.4.5.2', name: 'PROJETOS' },
                      { code: '6.3.4.5.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.4.5.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.4.6', name: 'AR CONDICIONADO', children: [
                      { code: '6.3.4.6.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.4.6.2', name: 'PROJETOS' },
                      { code: '6.3.4.6.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.4.6.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.3.4.7', name: 'GÁS', children: [
                      { code: '6.3.4.7.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.3.4.7.2', name: 'PROJETOS' },
                      { code: '6.3.4.7.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.3.4.7.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  { code: '6.3.4.8', name: 'ARTs' },
                  { code: '6.3.4.9', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.3.5', name: 'BOMBEIRO', children: [
                  { code: '6.3.5.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.3.5.2', name: 'PROJETOS' },
                  { code: '6.3.5.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '6.3.5.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.3.5.5', name: 'ARTs' },
                  { code: '6.3.5.6', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.3.6', name: 'ESTRUTURAL', children: [
                  { code: '6.3.6.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.3.6.2', name: 'PROJETOS' },
                  { code: '6.3.6.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '6.3.6.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.3.6.5', name: 'ARTs' },
                  { code: '6.3.6.6', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.3.7', name: 'TELHADO', children: [
                  { code: '6.3.7.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.3.7.2', name: 'PROJETOS' },
                  { code: '6.3.7.3', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.3.7.4', name: 'ARTs' },
                  { code: '6.3.7.5', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.3.8', name: 'FUNDAÇÃO', children: [
                  { code: '6.3.8.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.3.8.2', name: 'PROJETOS' },
                  { code: '6.3.8.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '6.3.8.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.3.8.5', name: 'ARTs' },
                  { code: '6.3.8.6', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.3.9', name: 'STAND DE VENDAS', children: [
                  { code: '6.3.9.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.3.9.2', name: 'PROJETOS' },
                  { code: '6.3.9.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '6.3.9.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.3.9.5', name: 'ARTs' },
                  { code: '6.3.9.6', name: 'ANTIGOS' },
                ],
              },
            ],
          },
          {
            code: '6.4', name: 'PROJETO AS BUILT', children: [
              {
                code: '6.4.1', name: 'ARQUITETURA', children: [
                  { code: '6.4.1.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.4.1.2', name: 'PROJETOS' },
                  { code: '6.4.1.3', name: 'ARTs' },
                ],
              },
              {
                code: '6.4.2', name: 'FACHADA', children: [
                  { code: '6.4.2.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.4.2.2', name: 'PROJETOS' },
                  { code: '6.4.2.3', name: 'ARTs' },
                ],
              },
              {
                code: '6.4.3', name: 'INFRAESTRUTURA', children: [
                  {
                    code: '6.4.3.1', name: 'TERRAPLENAGEM', children: [
                      { code: '6.4.3.1.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.3.1.2', name: 'PROJETOS' },
                      { code: '6.4.3.1.3', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.3.2', name: 'GALERIA DE ÁGUAS PLUVIAIS', children: [
                      { code: '6.4.3.2.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.3.2.2', name: 'PROJETOS' },
                      { code: '6.4.3.2.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.3.2.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.3.3', name: 'ÁGUA', children: [
                      { code: '6.4.3.3.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.3.3.2', name: 'PROJETOS' },
                      { code: '6.4.3.3.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.3.3.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.3.4', name: 'ESGOTO', children: [
                      { code: '6.4.3.4.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.3.4.2', name: 'PROJETOS' },
                      { code: '6.4.3.4.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.3.4.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.3.5', name: 'PAISAGISMO', children: [
                      { code: '6.4.3.5.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.3.5.2', name: 'PROJETOS' },
                      { code: '6.4.3.5.3', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.3.6', name: 'PAVIMENTAÇÃO', children: [
                      { code: '6.4.3.6.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.3.6.2', name: 'PROJETOS' },
                      { code: '6.4.3.6.3', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.3.7', name: 'ELÉTRICA- TELEFONIA – INTERFONIA', children: [
                      { code: '6.4.3.7.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.3.7.2', name: 'PROJETOS' },
                      { code: '6.4.3.7.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.3.7.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.3.8', name: 'GÁS', children: [
                      { code: '6.4.3.8.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.3.8.2', name: 'PROJETOS' },
                      { code: '6.4.3.8.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.3.8.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.3.9', name: 'ACESSIBILIDADE', children: [
                      { code: '6.4.3.9.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.3.9.2', name: 'PROJETO ROTA ACESSÍVEL' },
                      { code: '6.4.3.9.3', name: 'LAYOUT DAS ROTAS ADAPTADAS' },
                      { code: '6.4.3.9.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                ],
              },
              {
                code: '6.4.4', name: 'INSTALAÇÕES', children: [
                  {
                    code: '6.4.4.1', name: 'HIDROSSANITÁRIO', children: [
                      { code: '6.4.4.1.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.4.1.2', name: 'PROJETOS' },
                      { code: '6.4.4.1.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.4.1.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.4.2', name: 'SITEMA DE AQUECIMENTO DE ÁGUA', children: [
                      { code: '6.4.4.2.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.4.2.2', name: 'PROJETOS' },
                      { code: '6.4.4.2.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.4.2.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.4.3', name: 'ELÉTRICA BAIXA TENSÃO', children: [
                      { code: '6.4.4.3.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.4.3.2', name: 'PROJETOS' },
                      { code: '6.4.4.3.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.4.3.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.4.4', name: 'DADOS_LÓGICA', children: [
                      { code: '6.4.4.4.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.4.4.2', name: 'PROJETOS' },
                      { code: '6.4.4.4.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.4.4.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.4.5', name: 'SPDA', children: [
                      { code: '6.4.4.5.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.4.5.2', name: 'PROJETOS' },
                      { code: '6.4.4.5.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.4.5.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.4.6', name: 'AR CONDICIONADO', children: [
                      { code: '6.4.4.6.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.4.6.2', name: 'PROJETOS' },
                      { code: '6.4.4.6.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.4.6.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  {
                    code: '6.4.4.7', name: 'GÁS', children: [
                      { code: '6.4.4.7.1', name: 'HISTÓRICO DO PROJETO' },
                      { code: '6.4.4.7.2', name: 'PROJETOS' },
                      { code: '6.4.4.7.3', name: 'MEMORIAL DE CÁLCULO' },
                      { code: '6.4.4.7.4', name: 'MEMORIAL DESCRITIVO' },
                    ],
                  },
                  { code: '6.4.4.8', name: 'ARTs' },
                  { code: '6.4.4.9', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.4.5', name: 'BOMBEIRO', children: [
                  { code: '6.4.5.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.4.5.2', name: 'PROJETOS' },
                  { code: '6.4.5.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '6.4.5.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.4.5.5', name: 'ARTs' },
                  { code: '6.4.5.6', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.4.6', name: 'ESTRUTURAL', children: [
                  { code: '6.4.6.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.4.6.2', name: 'PROJETOS' },
                  { code: '6.4.6.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '6.4.6.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.4.6.5', name: 'ARTs' },
                  { code: '6.4.6.6', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.4.7', name: 'TELHADO', children: [
                  { code: '6.4.7.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.4.7.2', name: 'PROJETOS' },
                  { code: '6.4.7.3', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.4.7.4', name: 'ARTs' },
                  { code: '6.4.7.5', name: 'ANTIGOS' },
                ],
              },
              {
                code: '6.4.8', name: 'FUNDAÇÃO', children: [
                  { code: '6.4.8.1', name: 'HISTÓRICO DO PROJETO' },
                  { code: '6.4.8.2', name: 'PROJETOS' },
                  { code: '6.4.8.3', name: 'MEMORIAL DE CÁLCULO' },
                  { code: '6.4.8.4', name: 'MEMORIAL DESCRITIVO' },
                  { code: '6.4.8.5', name: 'ARTs' },
                  { code: '6.4.8.6', name: 'ANTIGOS' },
                ],
              },
              { code: '6.4.9', name: 'STAND DE VENDAS' },
            ],
          },
          { code: '6.5', name: 'MAQUETES ELETRÔNICAS' },
        ],
      },
      {
        code: '7', name: 'DOCUMENTOS PROJETOS', children: [
          {
            code: '7.1', name: 'CERTIDÕES EXTERNAS', children: [
              { code: '7.1.1', name: 'CERTIDÃO DE CONFORMIDADE' },
              { code: '7.1.2', name: 'CERTIDÃO DE LOGRADOURO' },
              { code: '7.1.3', name: 'CERTIDÃO DE CONFRONTAÇÃO' },
              { code: '7.1.4', name: 'CERTIDÃO PERÍMETRO URBANO' },
              { code: '7.1.5', name: 'CERTIDÃO GRAPROHAB' },
              { code: '7.1.6', name: 'CERTIDÃO DE OFICIALIZAÇÃO DO VIÁRIO' },
              { code: '7.1.7', name: 'CERTIDÃO GRÁFICA' },
              { code: '7.1.8', name: 'CERTIDÃO DE INFRAESTRUTURA' },
              { code: '7.1.9', name: 'CERTIDÃO DE LOCALIZAÇÃO' },
              { code: '7.1.10', name: 'CERTIDÃO COLETA DE LIXO' },
              { code: '7.1.11', name: 'CERTIDÕES INCRA' },
            ],
          },
          {
            code: '7.2', name: 'DECLARAÇÕES EXTERNAS', children: [
              { code: '7.2.1', name: 'REGULARIDADE DO BOTA FORA' },
              { code: '7.2.2', name: 'GUARDA, OPERAÇÃO E MUTENÇÃO DE EQUIPAMENTOS PÚBLICOS' },
              { code: '7.2.3', name: 'ATENDIMENTO DE TRANSPORTE PÚBLICO (FAIXA 1)' },
              { code: '7.2.4', name: 'DIC - CAMPINAS' },
              { code: '7.2.5', name: 'DAC - CAMPINAS' },
              { code: '7.2.6', name: 'CARTA DE ENQUADRAMENTO CEF' },
              { code: '7.2.7', name: 'DECLARAÇÕES HIS' },
            ],
          },
          {
            code: '7.3', name: 'LAUDOS', children: [
              { code: '7.3.1', name: 'SONDAGEM' },
              { code: '7.3.2', name: 'PGRCC' },
              {
                code: '7.3.3', name: 'NORMA DESEMPENHO', children: [
                  { code: '7.3.3.1', name: 'DESEMPENHO TÉRMICO' },
                  { code: '7.3.3.2', name: 'DESEMPENHO LUMÍNICO' },
                  { code: '7.3.3.3', name: 'DESEMPENHO ACÚSTICO' },
                ],
              },
              { code: '7.3.4', name: 'GEÓLOGO' },
              { code: '7.3.5', name: 'HIDROLÓGICO' },
              { code: '7.3.6', name: 'LEVANTAMENTO BÁSICO DE CONTAMINAÇÃO' },
              { code: '7.3.7', name: 'ARTs' },
              { code: '7.3.8', name: 'ANTIGOS' },
            ],
          },
          {
            code: '7.4', name: 'LICENÇAS', children: [
              {
                code: '7.4.1', name: 'AMBIENTAIS', children: [
                  { code: '7.4.1.1', name: 'AUTORIZAÇÃO DE CORTE OU SUPRESSÃO' },
                  { code: '7.4.1.2', name: 'AUTORIZAÇÃO DE MOVIMENTAÇÃO DE TERRA' },
                  { code: '7.4.1.3', name: 'PARECER TÉCNICO PARA ETE' },
                  { code: '7.4.1.4', name: 'TCA_TCRA' },
                  { code: '7.4.1.5', name: 'LICENÇA DE INSTALAÇÃO (LI)' },
                  { code: '7.4.1.6', name: 'LICENÇA DE OPERAÇÃO (LO)' },
                ],
              },
              {
                code: '7.4.2', name: 'ALVARÁS', children: [
                  { code: '7.4.2.1', name: 'ALVARÁ DE DESMEMBRAMENTO' },
                  { code: '7.4.2.2', name: 'ALVARÁ DE APROVAÇÃO' },
                  { code: '7.4.2.3', name: 'ALVARÁ DE EXECUÇÃO' },
                  { code: '7.4.2.4', name: 'ALVARÁ DE DEMOLIÇÃO' },
                ],
              },
              {
                code: '7.4.3', name: 'GRAPROHAB', children: [
                  { code: '7.4.3.1', name: 'NÃO ENQUADRAMENTO' },
                  { code: '7.4.3.2', name: 'DISPENSA' },
                  { code: '7.4.3.3', name: 'CERTIFICADO' },
                  { code: '7.4.3.4', name: 'TERMO DE COMPROMISSO' },
                ],
              },
              {
                code: '7.4.4', name: 'BOMBEIROS', children: [
                  { code: '7.4.4.1', name: 'AVCB' },
                  { code: '7.4.4.2', name: 'FAT' },
                ],
              },
              { code: '7.4.5', name: 'HABITE-SE OU CCO' },
              { code: '7.4.6', name: 'RECEBIMENTO DAS INFRAS (TVO_PGT_EEE_ETE)' },
            ],
          },
          {
            code: '7.5', name: 'ANUÊNCIAS', children: [
              {
                code: '7.5.1', name: 'ANUÊNCIAS MUNICIPAIS', children: [
                  {
                    code: '7.5.1.1', name: 'CONCESSIONÁRIA DE ENERGIA', children: [
                      { code: '7.5.1.1.1', name: 'UTILIZAÇÃO DA FAIXA C' },
                      { code: '7.5.1.1.2', name: 'TRAVESSIA NA LINHA DE ALTA TENSÃO' },
                    ],
                  },
                  {
                    code: '7.5.1.2', name: 'PREFEITURA', children: [
                      { code: '7.5.1.2.1', name: 'UTILIZAÇÃO DE FAIXA NÃO EDIFICANTE' },
                    ],
                  },
                ],
              },
              {
                code: '7.5.2', name: 'ANUÊNCIAS ESTADUAIS', children: [
                  { code: '7.5.2.1', name: 'DER' },
                ],
              },
              {
                code: '7.5.3', name: 'ANUÊNCIAS FEDERAIS', children: [
                  { code: '7.5.3.1', name: 'PETROBRAS' },
                ],
              },
            ],
          },
          { code: '7.6', name: 'PBE – ENCE BOMBA D’ÁGUA' },
          {
            code: '7.7', name: 'INCORPORAÇÃO', children: [
              { code: '7.7.1', name: 'VINCULAÇÃO DAS VAGAS' },
              { code: '7.7.2', name: 'QUADROS NBR 12.721' },
              { code: '7.7.3', name: 'REQUERIMENTO' },
              { code: '7.7.4', name: 'DECLARAÇÕES' },
              { code: '7.7.5', name: 'MEMORIAL DE INCORPORAÇÃO' },
              { code: '7.7.6', name: 'INSTITUIÇÃO DE CONDOMÍNIO' },
              { code: '7.7.7', name: 'CONVENÇÃO DE CONDOMÍNIO' },
              { code: '7.7.8', name: 'ARTs' },
              { code: '7.7.9', name: 'ANTIGOS' },
            ],
          },
          {
            code: '7.8', name: 'ANÁLISE DEFINITIVA CEF', children: [
              { code: '7.8.1', name: 'CARTA PROPOSTA' },
              {
                code: '7.8.2', name: 'PEÇAS TÉCNICAS', children: [
                  { code: '7.8.2.1', name: 'FRE, ORÇAMENTOS E CRONOGRAMAS' },
                  { code: '7.8.2.2', name: 'MEMORIAIS DESCRITIVOS' },
                  { code: '7.8.2.3', name: 'CONTRATO CEF' },
                  { code: '7.8.2.4', name: 'PLANILHA DE LEVANTAMENTO DE SERVIÇOS (PLS)' },
                ],
              },
            ],
          },
          {
            code: '7.9', name: 'MANUAIS', children: [
              { code: '7.9.1', name: 'MANUAL DO PROPRIETÁRIO' },
              { code: '7.9.2', name: 'MANUAL DO SÍNDICO' },
            ],
          },
          {
            code: '7.10', name: 'DOCUMENTAÇÃO EXTERNA', children: [
              { code: '7.10.1', name: 'REQUERIMENTOS' },
              {
                code: '7.10.2', name: 'PROTOCOLOS', children: [
                  { code: '7.10.2.1', name: 'MONITORAMENTO DOS PROTOCOLOS' },
                ],
              },
              { code: '7.10.3', name: 'COMUNIQUE-SE' },
              { code: '7.10.4', name: 'DECLARAÇÕES INTERNAS' },
              { code: '7.10.5', name: 'NOTIFICAÇÕES_MULTAS' },
            ],
          },
        ],
      },
  ] as WBSNode[],
};

export const labutare2Dependencies: WBSDependencyDef[] = [
  { from: '2.1', to: '2.2.2' },
  { from: '2.2.2', to: '2.2.3' },
  { from: '4.3', to: '3.1.2.1' },
  { from: '4.4', to: '3.1.2.2' },
  { from: '5.2', to: '3.1.2.3' },
  { from: '2.2.2', to: '3.2' },
  { from: '3.2', to: '3.3' },
  { from: '3.2', to: '3.4' },
  { from: '2.2.2', to: '4.1' },
  { from: '2.2.2', to: '4.1.3' },
  { from: '4.1.3', to: '4.1.4' },
  { from: '2.2.2', to: '4.2.3' },
  { from: '4.2.3', to: '4.2.4' },
  { from: '4.2.3', to: '4.2.6' },
  { from: '2.2', to: '4.3.3' },
  { from: '3.4.3', to: '4.3.3' },
  { from: '4.3.3', to: '4.3.4' },
  { from: '4.3.3', to: '4.3.5' },
  { from: '2.2', to: '4.4.3' },
  { from: '3.4.3', to: '4.4.3' },
  { from: '4.4.3', to: '4.4.4' },
  { from: '4.4.3', to: '4.4.5' },
  { from: '5.3', to: '4.5' },
  { from: '5.5', to: '4.5' },
  { from: '6.1.2', to: '4.5' },
  { from: '4.5.2', to: '4.5.2' },
  { from: '4.5.2', to: '4.5.3' },
  { from: '4.5.2', to: '4.5.4' },
  { from: '4.5.3', to: '4.5.4' },
  { from: '3.3', to: '5.1.3' },
  { from: '5.1.3', to: '5.1.4' },
  { from: '5.1.3', to: '5.1.5' },
  { from: '3.3', to: '5.2.2' },
  { from: '5.2.2', to: '5.2.3' },
  { from: '5.2.2', to: '5.2.4' },
  { from: '5.2.2', to: '5.2.5' },
  { from: '5.2.2', to: '5.2.6' },
  { from: '5.3.10.1', to: '5.3.1.2' },
  { from: '5.3.1.2', to: '5.3.1.3' },
  { from: '5.3.1.2', to: '5.3.2.2' },
  { from: '5.3.2.2', to: '5.3.2.3' },
  { from: '5.3.2.2', to: '5.3.2.4' },
  { from: '5.3.1.2', to: '5.3.3.2' },
  { from: '5.3.3.2', to: '5.3.3.3' },
  { from: '5.3.3.2', to: '5.3.3.4' },
  { from: '5.3.1.2', to: '5.3.4.2' },
  { from: '5.3.4.2', to: '5.3.4.3' },
  { from: '5.3.4.2', to: '5.3.4.4' },
  { from: '5.3.10.1', to: '5.3.5.2' },
  { from: '5.3.5.2', to: '5.3.5.3' },
  { from: '5.3.1', to: '5.3.6' },
  { from: '5.3.10.1', to: '5.3.6.2' },
  { from: '5.3.10.1', to: '5.3.7.2' },
  { from: '5.3.7.2', to: '5.3.7.3' },
  { from: '5.3.10.1', to: '5.3.8.2' },
  { from: '5.3.8.2', to: '5.3.8.3' },
  { from: '5.2.2', to: '5.3.10' },
  { from: '5.2.2', to: '5.3.10.1' },
  { from: '5.3.1.2', to: '5.4' },
  { from: '5.3.2.2', to: '5.4' },
  { from: '5.3.3.2', to: '5.4' },
  { from: '5.3.4.2', to: '5.4' },
  { from: '5.5.1.2', to: '5.4' },
  { from: '5.5.2.2', to: '5.4' },
  { from: '5.5.3.2', to: '5.4' },
  { from: '5.5.4.2', to: '5.4' },
  { from: '5.5.5.2', to: '5.4' },
  { from: '5.5.7.2', to: '5.4' },
  { from: '5.5.7.2', to: '5.4' },
  { from: '5.5.8.2', to: '5.4' },
  { from: '6.1.1.2', to: '5.4' },
  { from: '6.2.2.1.2', to: '5.4' },
  { from: '6.2.2.2.2', to: '5.4' },
  { from: '6.2.2.3.2', to: '5.4' },
  { from: '6.2.2.4.2', to: '5.4' },
  { from: '5.5.4.2', to: '5.5.1.2' },
  { from: '5.5.1.2', to: '5.5.1.3' },
  { from: '5.5.1.2', to: '5.5.1.4' },
  { from: '5.5.4.2', to: '5.5.2.2' },
  { from: '5.5.2.2', to: '5.5.2.3' },
  { from: '5.5.2.2', to: '5.5.2.4' },
  { from: '5.5.4.2', to: '5.5.3.2' },
  { from: '5.5.3.2', to: '5.5.3.3' },
  { from: '5.5.3.2', to: '5.5.3.4' },
  { from: '5.5.10.1', to: '5.5.4.2' },
  { from: '5.5.4.2', to: '5.5.4.3' },
  { from: '5.5.4.2', to: '5.5.4.4' },
  { from: '5.5.10.1', to: '5.5.5.2' },
  { from: '5.5.5.2', to: '5.5.5.3' },
  { from: '5.5.5.2', to: '5.5.5.4' },
  { from: '2.2.2', to: '5.5.6.2' },
  { from: '5.5.6.2', to: '5.5.6.3' },
  { from: '5.5.6.2', to: '5.5.6.4' },
  { from: '2.2.2', to: '5.5.7.2' },
  { from: '5.5.7.2', to: '5.5.7.3' },
  { from: '5.5.7.2', to: '5.5.7.4' },
  { from: '2.2.2', to: '5.5.8.2' },
  { from: '5.5.8.2', to: '5.5.8.3' },
  { from: '5.5.8.2', to: '5.5.8.4' },
  { from: '2.2.2', to: '5.5.10.1' },
  { from: '2.2.2', to: '5.6.1' },
  { from: '6.1.1.2', to: '5.7.1' },
  { from: '5.7.1', to: '5.7.2' },
  { from: '3.3', to: '6.1.1.2' },
  { from: '6.1.1.2', to: '6.1.1.3' },
  { from: '6.1.1.3', to: '6.1.1.4' },
  { from: '6.1.2.6.1', to: '6.1.2.1.2' },
  { from: '6.1.2.1.2', to: '6.1.2.1.3' },
  { from: '6.1.2.1.2', to: '6.1.2.2.2' },
  { from: '6.1.2.2.2', to: '6.1.2.2.3' },
  { from: '6.1.2.2.2', to: '6.1.2.2.4' },
  { from: '6.1.2.1.2', to: '6.1.2.3.2' },
  { from: '6.1.2.3.2', to: '6.1.2.3.3' },
  { from: '6.1.2.3.2', to: '6.1.2.3.4' },
  { from: '6.1.2.3.2', to: '6.1.2.4.2' },
  { from: '6.1.2.4.2', to: '6.1.2.4.3' },
  { from: '6.1.2.4.2', to: '6.1.2.4.4' },
  { from: '6.1.2.1.2', to: '6.1.2.5.2' },
  { from: '6.1.2.5.2', to: '6.1.2.5.3' },
  { from: '6.1.2.5.2', to: '6.1.2.5.4' },
  { from: '6.1.1.2', to: '6.1.2.6.1' },
  { from: '6.1.1.2', to: '6.1.3.2' },
  { from: '6.1.3.2', to: '6.1.3.3' },
  { from: '6.1.3.2', to: '6.1.3.4' },
  { from: '6.1.3.3', to: '6.1.3.5.1' },
  { from: '6.1.3.4', to: '6.1.3.5.1' },
  { from: '6.1.3.3', to: '6.1.3.5.2' },
  { from: '6.1.3.4', to: '6.1.3.5.2' },
  { from: '6.1.1.2', to: '6.2.1.2' },
  { from: '6.2.2.9.1', to: '6.2.2.1.2' },
  { from: '6.2.2.1.2', to: '6.2.2.2.2' },
  { from: '6.2.2.2.2', to: '6.2.2.2.3' },
  { from: '6.2.2.1.2', to: '6.2.2.3.2' },
  { from: '6.2.2.3.2', to: '6.2.2.3.3' },
  { from: '6.2.2.1.2', to: '6.2.2.4.2' },
  { from: '6.2.2.4.2', to: '6.2.2.4.3' },
  { from: '6.2.2.9.1', to: '6.2.2.5.2' },
  { from: '6.2.2.9.1', to: '6.2.2.6.2' },
  { from: '6.2.2.9.1', to: '6.2.2.7.2' },
  { from: '6.2.2.9.1', to: '6.2.2.8.2' },
  { from: '6.2.1.2', to: '6.2.2.8.3' },
  { from: '6.2.1.2', to: '6.2.2.9.1' },
  { from: '6.2.1.2', to: '6.3.1.2' },
  { from: '6.3.1.2', to: '6.3.2.2' },
  { from: '6.2.2.1.2', to: '6.3.3.1.2' },
  { from: '6.3.3.1.2', to: '6.3.3.1.3' },
  { from: '6.2.2.2.2', to: '6.3.3.2.2' },
  { from: '6.3.3.2.2', to: '6.3.3.2.3' },
  { from: '6.3.3.2.2', to: '6.3.3.2.4' },
  { from: '6.2.2.3.2', to: '6.3.3.3.2' },
  { from: '6.3.3.3.2', to: '6.3.3.3.3' },
  { from: '6.3.3.3.2', to: '6.3.3.3.4' },
  { from: '6.2.2.4.2', to: '6.3.3.4.2' },
  { from: '6.3.3.4.2', to: '6.3.3.4.3' },
  { from: '6.3.3.4.2', to: '6.3.3.4.4' },
  { from: '6.2.2.5.2', to: '6.3.3.5.2' },
  { from: '6.3.3.5.2', to: '6.3.3.5.3' },
  { from: '6.2.2.5.2', to: '6.3.3.6.2' },
  { from: '6.3.3.6.2', to: '6.3.3.6.3' },
  { from: '6.2.2.6.2', to: '6.3.3.7.2' },
  { from: '6.3.3.7.2', to: '6.3.3.7.3' },
  { from: '6.3.3.7.2', to: '6.3.3.7.4' },
  { from: '6.2.2.7.2', to: '6.3.3.8.2' },
  { from: '6.3.3.8.2', to: '6.3.3.8.3' },
  { from: '6.3.3.8.2', to: '6.3.3.8.4' },
  { from: '6.2.2.8.2', to: '6.3.3.9.2' },
  { from: '6.3.1.2', to: '6.3.3.9.3' },
  { from: '6.3.3.9.2', to: '6.3.3.9.4' },
  { from: '6.3.1.2', to: '6.3.4.1.2' },
  { from: '6.3.4.1.2', to: '6.3.4.1.3' },
  { from: '6.3.4.1.2', to: '6.3.4.1.4' },
  { from: '6.3.1.2', to: '6.3.4.2.2' },
  { from: '6.3.4.2.2', to: '6.3.4.2.3' },
  { from: '6.3.4.2.2', to: '6.3.4.2.4' },
  { from: '6.3.1.2', to: '6.3.4.3.2' },
  { from: '6.3.4.3.2', to: '6.3.4.3.3' },
  { from: '6.3.4.3.2', to: '6.3.4.3.4' },
  { from: '6.3.1.2', to: '6.3.4.4.2' },
  { from: '6.3.4.4.2', to: '6.3.4.4.3' },
  { from: '6.3.4.4.2', to: '6.3.4.4.4' },
  { from: '6.3.1.2', to: '6.3.4.5.2' },
  { from: '6.3.4.5.2', to: '6.3.4.5.3' },
  { from: '6.3.4.5.2', to: '6.3.4.5.4' },
  { from: '6.3.1.2', to: '6.3.4.6.2' },
  { from: '6.3.4.6.2', to: '6.3.4.6.3' },
  { from: '6.3.4.6.2', to: '6.3.4.6.4' },
  { from: '6.3.1.2', to: '6.3.4.7.2' },
  { from: '6.3.4.7.2', to: '6.3.4.7.3' },
  { from: '6.3.4.7.2', to: '6.3.4.7.4' },
  { from: '6.3.1.2', to: '6.3.5.2' },
  { from: '6.3.5.2', to: '6.3.5.3' },
  { from: '6.3.5.2', to: '6.3.5.4' },
  { from: '6.3.1.2', to: '6.3.6.2' },
  { from: '6.3.6.2', to: '6.3.6.3' },
  { from: '6.3.6.2', to: '6.3.6.4' },
  { from: '6.3.1.2', to: '6.3.7.2' },
  { from: '6.3.7.2', to: '6.3.7.3' },
  { from: '7.3.1', to: '6.3.8.2' },
  { from: '6.3.1.2', to: '6.3.8.2' },
  { from: '6.3.8.2', to: '6.3.8.3' },
  { from: '6.3.8.2', to: '6.3.8.4' },
  { from: '6.3.1.2', to: '6.4.1.2' },
  { from: '6.3.2.2', to: '6.4.2.2' },
  { from: '6.3.3.1.2', to: '6.4.3.1.2' },
  { from: '6.3.3.1.3', to: '6.4.3.1.3' },
  { from: '6.3.3.2.2', to: '6.4.3.2.2' },
  { from: '6.3.3.2.3', to: '6.4.3.2.3' },
  { from: '6.3.3.2.4', to: '6.4.3.2.4' },
  { from: '6.3.3.3.2', to: '6.4.3.3.2' },
  { from: '6.3.3.3.3', to: '6.4.3.3.3' },
  { from: '6.3.3.3.4', to: '6.4.3.3.4' },
  { from: '6.3.3.4.2', to: '6.4.3.4.2' },
  { from: '6.3.3.4.3', to: '6.4.3.4.3' },
  { from: '6.3.3.4.4', to: '6.4.3.4.4' },
  { from: '6.3.3.5.2', to: '6.4.3.5.2' },
  { from: '6.3.3.5.3', to: '6.4.3.5.3' },
  { from: '6.3.3.6.2', to: '6.4.3.6.2' },
  { from: '6.3.3.6.3', to: '6.4.3.6.3' },
  { from: '6.3.3.7.2', to: '6.4.3.7.2' },
  { from: '6.3.3.7.3', to: '6.4.3.7.3' },
  { from: '6.3.3.7.4', to: '6.4.3.7.4' },
  { from: '6.3.3.8.2', to: '6.4.3.8.2' },
  { from: '6.3.3.8.3', to: '6.4.3.8.3' },
  { from: '6.3.3.8.4', to: '6.4.3.8.4' },
  { from: '6.3.3.9.2', to: '6.4.3.9.2' },
  { from: '6.3.3.9.3', to: '6.4.3.9.3' },
  { from: '6.3.3.9.4', to: '6.4.3.9.4' },
  { from: '6.3.4.1.2', to: '6.4.4.1.2' },
  { from: '6.3.4.1.3', to: '6.4.4.1.3' },
  { from: '6.3.4.1.4', to: '6.4.4.1.4' },
  { from: '6.3.4.2.2', to: '6.4.4.2.2' },
  { from: '6.3.4.2.3', to: '6.4.4.2.3' },
  { from: '6.3.4.2.4', to: '6.4.4.2.4' },
  { from: '6.3.4.3.2', to: '6.4.4.3.2' },
  { from: '6.3.4.3.3', to: '6.4.4.3.3' },
  { from: '6.3.4.3.4', to: '6.4.4.3.4' },
  { from: '6.3.4.4.2', to: '6.4.4.4.2' },
  { from: '6.3.4.4.3', to: '6.4.4.4.3' },
  { from: '6.3.4.4.4', to: '6.4.4.4.4' },
  { from: '6.3.4.5.2', to: '6.4.4.5.2' },
  { from: '6.3.4.5.3', to: '6.4.4.5.3' },
  { from: '6.3.4.5.4', to: '6.4.4.5.4' },
  { from: '6.3.4.6.2', to: '6.4.4.6.2' },
  { from: '6.3.4.6.3', to: '6.4.4.6.3' },
  { from: '6.3.4.6.4', to: '6.4.4.6.4' },
  { from: '6.3.4.7.2', to: '6.4.4.7.2' },
  { from: '6.3.4.7.3', to: '6.4.4.7.3' },
  { from: '6.3.4.7.4', to: '6.4.4.7.4' },
  { from: '6.3.5.2', to: '6.4.5.2' },
  { from: '6.3.5.3', to: '6.4.5.3' },
  { from: '6.3.5.4', to: '6.4.5.4' },
  { from: '6.3.6.2', to: '6.4.6.2' },
  { from: '6.3.6.3', to: '6.4.6.3' },
  { from: '6.3.6.4', to: '6.4.6.4' },
  { from: '6.3.7.2', to: '6.4.7.2' },
  { from: '6.3.7.3', to: '6.4.7.3' },
  { from: '6.3.8.2', to: '6.4.8.2' },
  { from: '6.3.8.3', to: '6.4.8.3' },
  { from: '6.3.8.4', to: '6.4.8.4' },
  { from: '6.3.9', to: '6.4.9' },
  { from: '6.1.1.2', to: '7.3.1' },
  { from: '6.3.1.2', to: '7.3.2' },
  { from: '6.3.1.2', to: '7.3.3.1' },
  { from: '6.3.1.2', to: '7.3.3.2' },
  { from: '6.3.1.2', to: '7.3.3.3' },
  { from: '2.2.2', to: '7.3.4' },
  { from: '2.2.2', to: '7.3.5' },
  { from: '2.2.2', to: '7.3.6' },
  { from: '5.4', to: '7.4.1.1' },
  { from: '6.2.2.1.2', to: '7.4.1.2' },
  { from: '5.5.7', to: '7.4.1.3' },
  { from: '5.4', to: '7.4.1.4' },
  { from: '7.4.1.1', to: '7.4.1.5' },
  { from: '7.4.1.2', to: '7.4.1.5' },
  { from: '5.4', to: '7.4.1.5' },
  { from: '5.5.7', to: '7.4.1.5' },
  { from: '7.4.1.5', to: '7.4.1.6' },
  { from: '5.1.6', to: '7.4.2.1' },
  { from: '6.1.1.3', to: '7.4.2.2' },
  { from: '6.1.1.4', to: '7.4.2.2' },
  { from: '7.4.2.2', to: '7.4.2.3' }
];
