'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatPercent } from '@/utils/formatters';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  AlertTriangle,
  DollarSign,
  Calendar,
  PieChart,
  BarChart3
} from 'lucide-react';
import type { ResumoCompetencia, Meta } from '@/types/finance';

interface KPICardProps {
  title: string;
  value: string;
  change?: {
    value: string;
    type: 'increase' | 'decrease' | 'neutral';
  };
  icon: React.ComponentType<{ className?: string }>;
  color: 'green' | 'red' | 'blue' | 'yellow' | 'purple';
  subtitle?: string;
  trend?: number[];
}

interface KPIDashboardProps {
  resumo: ResumoCompetencia;
  metas: Meta[];
  periodoAnterior?: ResumoCompetencia;
  evolucaoMensal?: Array<{
    mes: string;
    receitas: number;
    despesas: number;
    saldo: number;
  }>;
}

const colorClasses = {
  green: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    icon: 'text-green-600 dark:text-green-400',
    border: 'border-green-200 dark:border-green-800',
    accent: 'bg-green-100 dark:bg-green-800/30'
  },
  red: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    icon: 'text-red-600 dark:text-red-400',
    border: 'border-red-200 dark:border-red-800',
    accent: 'bg-red-100 dark:bg-red-800/30'
  },
  blue: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    icon: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800',
    accent: 'bg-blue-100 dark:bg-blue-800/30'
  },
  yellow: {
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    icon: 'text-yellow-600 dark:text-yellow-400',
    border: 'border-yellow-200 dark:border-yellow-800',
    accent: 'bg-yellow-100 dark:bg-yellow-800/30'
  },
  purple: {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    icon: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-200 dark:border-purple-800',
    accent: 'bg-purple-100 dark:bg-purple-800/30'
  }
};

function KPICard({ title, value, change, icon: Icon, color, subtitle, trend }: KPICardProps) {
  const classes = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={`${classes.bg} ${classes.border} border-2 hover:shadow-lg transition-all duration-300`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${classes.accent}`}>
              <Icon className={`h-6 w-6 ${classes.icon}`} />
            </div>
            {change && (
              <div className={`flex items-center space-x-1 text-sm font-medium ${
                change.type === 'increase' ? 'text-green-600' : 
                change.type === 'decrease' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {change.type === 'increase' ? (
                  <TrendingUp className="h-4 w-4" />
                ) : change.type === 'decrease' ? (
                  <TrendingDown className="h-4 w-4" />
                ) : null}
                <span>{change.value}</span>
              </div>
            )}
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">{title}</h3>
            <p className="text-2xl font-bold text-foreground mb-1">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>

          {trend && trend.length > 0 && (
            <div className="mt-4">
              <div className="flex items-end space-x-1 h-8">
                {trend.map((value, index) => {
                  const maxValue = Math.max(...trend);
                  const height = maxValue > 0 ? (value / maxValue) * 100 : 0;
                  const heightClass = height < 25 ? 'h-2' : height < 50 ? 'h-4' : height < 75 ? 'h-6' : 'h-8';
                  return (
                    <div
                      key={index}
                      className={`flex-1 ${classes.accent} rounded-sm ${heightClass}`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function KPIDashboard({ resumo, metas, periodoAnterior, evolucaoMensal }: KPIDashboardProps) {
  // Calcular variações em relação ao período anterior
  const calcularVariacao = (valorAtual: number, valorAnterior?: number) => {
    if (!valorAnterior || valorAnterior === 0) return undefined;
    const variacao = ((valorAtual - valorAnterior) / valorAnterior) * 100;
    return {
      value: formatPercent(Math.abs(variacao)),
      type: variacao > 0 ? 'increase' as const : variacao < 0 ? 'decrease' as const : 'neutral' as const
    };
  };

  // Taxa de execução de receitas
  const taxaExecucaoReceitas = resumo.totalReceitas > 0 
    ? (resumo.receitasRecebidas / (resumo.receitasRecebidas + resumo.pendenciasReceitas)) * 100 
    : 0;

  // Taxa de execução de despesas  
  const taxaExecucaoDespesas = resumo.totalDespesas > 0 
    ? (resumo.despesasPagas / (resumo.despesasPagas + resumo.pendenciasDespesas)) * 100 
    : 0;

  // Progresso médio das metas
  const progressoMedioMetas = metas.length > 0 
    ? metas.reduce((acc, meta) => acc + (meta.acumulado / meta.valorAlvo), 0) / metas.length * 100
    : 0;

  // Burn rate (taxa de queima mensal)
  const burnRate = resumo.totalDespesas;

  // Runway (quantos meses consegue manter com o saldo atual)
  const runway = burnRate > 0 ? Math.floor(resumo.saldoMes / burnRate) : 0;

  // Tendência dos últimos meses (se disponível)
  const tendenciaReceitas = evolucaoMensal?.map(m => m.receitas) || [];
  const tendenciaDespesas = evolucaoMensal?.map(m => m.despesas) || [];
  const tendenciaSaldo = evolucaoMensal?.map(m => m.saldo) || [];

  const kpis: KPICardProps[] = [
    {
      title: 'Saldo Atual',
      value: formatCurrency(resumo.saldoMes),
      change: calcularVariacao(resumo.saldoMes, periodoAnterior?.saldoMes),
      icon: DollarSign,
      color: resumo.saldoMes >= 0 ? 'green' : 'red',
      subtitle: resumo.saldoMes >= 0 ? 'Saldo positivo' : 'Saldo negativo',
      trend: tendenciaSaldo
    },
    {
      title: 'Taxa de Execução - Receitas',
      value: formatPercent(taxaExecucaoReceitas),
      icon: TrendingUp,
      color: taxaExecucaoReceitas >= 80 ? 'green' : taxaExecucaoReceitas >= 60 ? 'yellow' : 'red',
      subtitle: `${formatCurrency(resumo.totalReceitas - resumo.pendenciasReceitas)} de ${formatCurrency(resumo.totalReceitas)} recebidas`,
      trend: tendenciaReceitas
    },
    {
      title: 'Taxa de Execução - Despesas',
      value: formatPercent(taxaExecucaoDespesas),
      icon: TrendingDown,
      color: taxaExecucaoDespesas >= 80 ? 'green' : taxaExecucaoDespesas >= 60 ? 'yellow' : 'red',
      subtitle: `${formatCurrency(resumo.totalDespesas - resumo.pendenciasDespesas)} de ${formatCurrency(resumo.totalDespesas)} pagas`,
      trend: tendenciaDespesas
    },
    {
      title: 'Progresso das Metas',
      value: formatPercent(progressoMedioMetas),
      icon: Target,
      color: progressoMedioMetas >= 75 ? 'green' : progressoMedioMetas >= 50 ? 'yellow' : 'red',
      subtitle: `${metas.length} meta${metas.length !== 1 ? 's' : ''} ativa${metas.length !== 1 ? 's' : ''}`
    },
    {
      title: 'Burn Rate Mensal',
      value: formatCurrency(burnRate),
      change: calcularVariacao(burnRate, periodoAnterior?.totalDespesas),
      icon: BarChart3,
      color: 'purple',
      subtitle: 'Taxa de queima mensal'
    },
    {
      title: 'Runway',
      value: `${Math.round(runway)} ${Math.round(runway) === 1 ? 'mês' : 'meses'}`,
      icon: Calendar,
      color: Math.round(runway) >= 6 ? 'green' : Math.round(runway) >= 3 ? 'yellow' : 'red',
      subtitle: runway > 0 ? 'Autonomia financeira' : 'Revisar gastos'
    },
    {
      title: 'Pendências Totais',
      value: resumo.totalPendencias.toString(),
      icon: AlertTriangle,
      color: resumo.totalPendencias === 0 ? 'green' : resumo.totalPendencias <= 5 ? 'yellow' : 'red',
      subtitle: 'Itens que precisam de atenção'
    },
    {
      title: 'Diversificação',
      value: formatPercent(50), // Placeholder - seria calculado com base na distribuição por categorias
      icon: PieChart,
      color: 'blue',
      subtitle: 'Distribuição por categorias'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Indicadores de Performance</h2>
        <p className="text-muted-foreground">
          Métricas principais para acompanhar sua saúde financeira
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, index) => (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <KPICard {...kpi} />
          </motion.div>
        ))}
      </div>

      {/* Alertas e Recomendações */}
      <div className="mt-8">
        <Card className="border-l-4 border-l-blue-500 bg-blue-50/50 dark:bg-blue-900/20">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-700 dark:text-blue-300">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Insights e Recomendações
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {resumo.totalPendencias > 0 && (
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">Pendências Detectadas</p>
                  <p className="text-xs text-muted-foreground">
                    Você tem {resumo.totalPendencias} item{resumo.totalPendencias > 1 ? 's' : ''} pendente{resumo.totalPendencias > 1 ? 's' : ''} que precisa{resumo.totalPendencias > 1 ? 'm' : ''} de atenção.
                  </p>
                </div>
              </div>
            )}
            
            {taxaExecucaoReceitas < 70 && (
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">Taxa de Recebimento Baixa</p>
                  <p className="text-xs text-muted-foreground">
                    Apenas {formatPercent(taxaExecucaoReceitas)} das receitas foram recebidas. Considere fazer o acompanhamento.
                  </p>
                </div>
              </div>
            )}
            
            {resumo.saldoMes < 0 && (
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">Saldo Negativo</p>
                  <p className="text-xs text-muted-foreground">
                    O saldo atual está negativo. Revise suas despesas ou busque aumentar as receitas.
                  </p>
                </div>
              </div>
            )}
            
            {runway < 3 && burnRate > 0 && (
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">Runway Crítico</p>
                  <p className="text-xs text-muted-foreground">
                    Com o burn rate atual, você tem autonomia para apenas {runway} mês{runway !== 1 ? 'es' : ''}. Considere reduzir gastos.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
