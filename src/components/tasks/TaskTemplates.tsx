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
}

const templates: TaskTemplate[] = [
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
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Criar a partir de template</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {templates.map(t => (
          <DropdownMenuItem key={t.label} onClick={() => onSelect(t)} className="text-sm cursor-pointer">
            {t.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
