import React from 'react';
import { Badge } from '@/components/ui/badge';
import type { StatusReceita, StatusDespesa, StatusMeta } from '@/types/finance';

interface StatusBadgeProps {
  status: StatusReceita | StatusDespesa | StatusMeta;
  type?: 'receita' | 'despesa' | 'meta';
}

const STATUS_CONFIG = {
  // Status de receitas
  'recebido': {
    label: 'Recebido',
    variant: 'positive' as const,
  },
  'a-receber': {
    label: 'A Receber',
    variant: 'pending' as const,
  },
  'atrasado': {
    label: 'Atrasado',
    variant: 'negative' as const,
  },
  
  // Status de despesas
  'pago': {
    label: 'Pago',
    variant: 'positive' as const,
  },
  'a-vencer': {
    label: 'A Vencer',
    variant: 'pending' as const,
  },
  'vencido': {
    label: 'Vencido',
    variant: 'negative' as const,
  },
  'cancelado': {
    label: 'Cancelado',
    variant: 'neutral' as const,
  },
  
  // Status de metas
  'em-andamento': {
    label: 'Em Andamento',
    variant: 'pending' as const,
  },
  'concluida': {
    label: 'Concluída',
    variant: 'positive' as const,
  },
  'pausada': {
    label: 'Pausada',
    variant: 'neutral' as const,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  
  if (!config) {
    return (
      <Badge variant="neutral">
        {status}
      </Badge>
    );
  }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  );
}
