'use client';

import React from 'react';
import { motion } from 'motion/react';
import SimpleLayout from '@/components/layout/SimpleLayout';
import { useFinanceStore } from '@/store/finance-store';
import { formatCurrency, formatPercent } from '@/utils/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertCircle,
  Target,
  Plus,
  Eye,
  Calendar
} from 'lucide-react';

export default function DashboardPage() {
  const { 
    competenciaAtiva, 
    resumoAtivo, 
    dashboardData,
    metas 
  } = useFinanceStore();

  if (!competenciaAtiva) {
    return (
      <SimpleLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Nenhuma competência encontrada</h3>
            <p className="text-muted-foreground mb-4">
              Crie sua primeira competência para começar a usar o WaveFin
            </p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nova Competência
            </Button>
          </div>
        </div>
      </SimpleLayout>
    );
  }

  const stats = [
    {
      name: 'Total Receitas',
      value: resumoAtivo?.totalReceitas || 0,
      formattedValue: formatCurrency(resumoAtivo?.totalReceitas || 0),
      icon: TrendingUp,
      color: 'text-status-positive',
      bgColor: 'bg-status-positive/10',
      description: `${resumoAtivo?.receitasRecebidas || 0} recebidas`,
    },
    {
      name: 'Total Despesas', 
      value: resumoAtivo?.totalDespesas || 0,
      formattedValue: formatCurrency(resumoAtivo?.totalDespesas || 0),
      icon: TrendingDown,
      color: 'text-status-negative',
      bgColor: 'bg-status-negative/10',
      description: `${resumoAtivo?.despesasPagas || 0} pagas`,
    },
    {
      name: 'Saldo do Mês',
      value: resumoAtivo?.saldoMes || 0,
      formattedValue: formatCurrency(resumoAtivo?.saldoMes || 0),
      icon: DollarSign,
      color: (resumoAtivo?.saldoMes || 0) >= 0 ? 'text-status-positive' : 'text-status-negative',
      bgColor: (resumoAtivo?.saldoMes || 0) >= 0 ? 'bg-status-positive/10' : 'bg-status-negative/10',
      description: 'Receitas - Despesas',
    },
    {
      name: 'Pendências',
      value: resumoAtivo?.totalPendencias || 0,
      formattedValue: (resumoAtivo?.totalPendencias || 0).toString(),
      icon: AlertCircle,
      color: (resumoAtivo?.totalPendencias || 0) > 0 ? 'text-status-pending' : 'text-status-neutral',
      bgColor: (resumoAtivo?.totalPendencias || 0) > 0 ? 'bg-status-pending/10' : 'bg-status-neutral/10',
      description: 'Itens a resolver',
    },
  ];

  return (
    <SimpleLayout>
      <div className="container-responsive py-6">
        <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Visão geral das suas finanças
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="card-hover">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        {stat.name}
                      </p>
                      <p className="text-2xl font-bold mt-1">
                        {stat.formattedValue}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stat.description}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                      <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Pending Items Alert */}
        {resumoAtivo && resumoAtivo.totalPendencias > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Card className="border-warning bg-warning/5">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-warning mr-3" />
                  <div className="flex-1">
                    <h3 className="font-medium">Atenção: Você tem pendências</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {resumoAtivo.pendenciasReceitas > 0 && 
                        `${resumoAtivo.pendenciasReceitas} receita(s) pendente(s)`
                      }
                      {resumoAtivo.pendenciasReceitas > 0 && resumoAtivo.pendenciasDespesas > 0 && ' • '}
                      {resumoAtivo.pendenciasDespesas > 0 && 
                        `${resumoAtivo.pendenciasDespesas} despesa(s) pendente(s)`
                      }
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Detalhes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Categories Overview */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Receitas por Categoria</CardTitle>
              </CardHeader>
              <CardContent>
                {dashboardData?.receitasPorCategoria.length ? (
                  <div className="space-y-3">
                    {dashboardData.receitasPorCategoria.slice(0, 5).map((item) => (
                      <div key={item.categoria} className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">{item.categoria}</span>
                        <span className="font-medium">{formatCurrency(item.valor)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhuma receita recebida este mês
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Expenses Overview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Despesas por Categoria</CardTitle>
              </CardHeader>
              <CardContent>
                {dashboardData?.despesasPorCategoria.length ? (
                  <div className="space-y-3">
                    {dashboardData.despesasPorCategoria.slice(0, 5).map((item) => (
                      <div key={item.categoria} className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">{item.categoria}</span>
                        <span className="font-medium">{formatCurrency(item.valor)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhuma despesa paga este mês
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Goals Section */}
        {metas.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Metas</CardTitle>
                  <Button variant="outline" size="sm">
                    <Target className="h-4 w-4 mr-2" />
                    Ver Todas
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metas.slice(0, 3).map((meta) => {
                    const progresso = (meta.acumulado / meta.valorAlvo) * 100;
                    
                    return (
                      <div key={meta.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{meta.titulo}</h4>
                          <span className="text-sm text-muted-foreground">
                            {formatPercent(progresso)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                          <span>{formatCurrency(meta.acumulado)}</span>
                          <span>de</span>
                          <span>{formatCurrency(meta.valorAlvo)}</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(progresso, 100)}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="bg-primary h-2 rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="outline" className="h-20 flex-col">
                  <TrendingUp className="h-5 w-5 mb-2" />
                  <span className="text-xs">Nova Receita</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <TrendingDown className="h-5 w-5 mb-2" />
                  <span className="text-xs">Nova Despesa</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Target className="h-5 w-5 mb-2" />
                  <span className="text-xs">Nova Meta</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Plus className="h-5 w-5 mb-2" />
                  <span className="text-xs">Categoria</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        </div>
      </div>
    </SimpleLayout>
  );
}
