import React from 'react';
import { formatCurrency } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface CurrencyProps {
  value: number;
  className?: string;
  showSign?: boolean;
  colorize?: boolean;
}

export function Currency({ value, className, showSign = false, colorize = false }: CurrencyProps) {
  const formatted = formatCurrency(value);
  const sign = value > 0 ? '+' : '';
  
  const colorClass = colorize
    ? value > 0 
      ? 'text-status-positive' 
      : value < 0 
        ? 'text-status-negative' 
        : 'text-status-neutral'
    : '';

  return (
    <span className={cn('font-mono', colorClass, className)}>
      {showSign && sign}{formatted}
    </span>
  );
}
