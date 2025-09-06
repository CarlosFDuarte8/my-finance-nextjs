'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatCurrency } from '@/utils/formatters';

interface ChartDataItem {
  name: string;
  receitas?: number;
  despesas?: number;
  saldo?: number;
  [key: string]: string | number | undefined;
}

interface BarChartProps {
  data: ChartDataItem[];
  height?: number;
  showLegend?: boolean;
  colors?: {
    receitas?: string;
    despesas?: string;
    saldo?: string;
  };
}

interface PayloadEntry {
  dataKey: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: PayloadEntry[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg p-3">
        <p className="font-medium text-card-foreground mb-2">{label}</p>
        {payload.map((entry: PayloadEntry, index: number) => {
          const getColorClass = (color: string) => {
            if (color === '#22c55e') return 'bg-green-500';
            if (color === '#ef4444') return 'bg-red-500';
            if (color === '#3b82f6') return 'bg-blue-500';
            return 'bg-primary';
          };

          return (
            <div key={index} className="flex items-center text-sm text-foreground mb-1">
              <div className={`w-3 h-3 rounded-full mr-2 ${getColorClass(entry.color)}`} />
              <span>
                {`${entry.dataKey === 'receitas' ? 'Receitas' : 
                   entry.dataKey === 'despesas' ? 'Despesas' : 
                   entry.dataKey === 'saldo' ? 'Saldo' : entry.dataKey}: ${formatCurrency(entry.value)}`}
              </span>
            </div>
          );
        })}
      </div>
    );
  }
  return null;
};

export function BarChart({ 
  data, 
  height = 300, 
  showLegend = true,
  colors = {
    receitas: '#22c55e',
    despesas: '#ef4444',
    saldo: '#3b82f6'
  }
}: BarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
        <XAxis 
          dataKey="name" 
          className="text-xs text-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <YAxis 
          className="text-xs text-muted-foreground"
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => formatCurrency(value)}
        />
        <Tooltip content={<CustomTooltip />} />
        {showLegend && (
          <Legend 
            wrapperStyle={{ fontSize: '12px' }}
            formatter={(value) => 
              value === 'receitas' ? 'Receitas' : 
              value === 'despesas' ? 'Despesas' : 
              value === 'saldo' ? 'Saldo' : value
            }
          />
        )}
        
        {data[0]?.receitas !== undefined && (
          <Bar 
            dataKey="receitas" 
            fill={colors.receitas} 
            radius={[2, 2, 0, 0]}
            name="receitas"
          />
        )}
        
        {data[0]?.despesas !== undefined && (
          <Bar 
            dataKey="despesas" 
            fill={colors.despesas} 
            radius={[2, 2, 0, 0]}
            name="despesas"
          />
        )}
        
        {data[0]?.saldo !== undefined && (
          <Bar 
            dataKey="saldo" 
            fill={colors.saldo} 
            radius={[2, 2, 0, 0]}
            name="saldo"
          />
        )}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
}
