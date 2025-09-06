'use client';

import React from 'react';
import {
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { formatCurrency } from '@/utils/formatters';

interface PieChartDataItem {
  name: string;
  value: number;
  color?: string;
}

interface PieChartProps {
  data: PieChartDataItem[];
  height?: number;
  showLegend?: boolean;
  colors?: string[];
  innerRadius?: number;
  outerRadius?: number;
}

interface PayloadEntry {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: PayloadEntry[];
}

const COLORS = [
  '#3b82f6', // blue
  '#22c55e', // green  
  '#ef4444', // red
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f97316', // orange
  '#6366f1', // indigo
];

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-card border border-border rounded-lg shadow-lg p-3">
        <div className="flex items-center text-sm text-foreground">
          <div className={`w-3 h-3 rounded-full mr-2 ${getColorClass(data.color)}`} />
          <div>
            <p className="font-medium">{data.name}</p>
            <p className="text-muted-foreground">{formatCurrency(data.value)}</p>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const getColorClass = (color: string) => {
  const colorMap: Record<string, string> = {
    '#3b82f6': 'bg-blue-500',
    '#22c55e': 'bg-green-500',
    '#ef4444': 'bg-red-500',
    '#f59e0b': 'bg-amber-500',
    '#8b5cf6': 'bg-violet-500',
    '#ec4899': 'bg-pink-500',
    '#06b6d4': 'bg-cyan-500',
    '#84cc16': 'bg-lime-500',
    '#f97316': 'bg-orange-500',
    '#6366f1': 'bg-indigo-500',
  };
  return colorMap[color] || 'bg-primary';
};

export function PieChart({ 
  data, 
  height = 300, 
  showLegend = true,
  colors = COLORS,
  innerRadius = 0,
  outerRadius = 120
}: PieChartProps) {
  // Prepare data with colors
  const dataWithColors = data.map((item, index) => ({
    ...item,
    color: item.color || colors[index % colors.length]
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsPieChart>
        <Pie
          data={dataWithColors}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          paddingAngle={2}
          dataKey="value"
        >
          {dataWithColors.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        {showLegend && (
          <Legend 
            wrapperStyle={{ fontSize: '12px' }}
            formatter={(value) => value}
          />
        )}
      </RechartsPieChart>
    </ResponsiveContainer>
  );
}
