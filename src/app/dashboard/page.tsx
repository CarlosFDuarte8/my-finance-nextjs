'use client';

import React from 'react';
import { motion } from 'motion/react';
import { useFinanceStore } from '@/store/finance-store';
import { formatCurrency, formatPercent } from '@/utils/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  containerVariants,
  itemVariants,
  AnimatedContainer 
} from '@/components/motion/variants';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertCircle,
  Target,
  Plus,
  Eye,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  PieChart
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
      <div className="min-h-[400px] flex items-center justify-center">
        <AnimatedContainer variant="scale" className="text-center max-w-md">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-20 h-20 mx-auto mb-6 bg-muted/50 rounded-2xl flex items-center justify-center"
          >
            <Calendar className="h-10 w-10 text-muted-foreground" />
          </motion.div>
          <h3 className="text-xl font-semibold mb-3">Nenhuma competência encontrada</h3>
          <p className="text-muted-foreground mb-6">
            Crie sua primeira competência para começar a usar o sistema
          </p>
          <Button size="lg" className="shadow-lg">
            <Plus className="h-4 w-4 mr-2" />
            Nova Competência
          </Button>
        </AnimatedContainer>
      </div>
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
      borderColor: 'border-status-positive/20',
      description: `${resumoAtivo?.receitasRecebidas || 0} recebidas`,
      change: '+12.5%',
      trend: 'up' as const,
    },
    {
      name: 'Total Despesas', 
      value: resumoAtivo?.totalDespesas || 0,
      formattedValue: formatCurrency(resumoAtivo?.totalDespesas || 0),
      icon: TrendingDown,
      color: 'text-status-negative',
      bgColor: 'bg-status-negative/10',
      borderColor: 'border-status-negative/20',
      description: `${resumoAtivo?.despesasPagas || 0} pagas`,
      change: '-5.2%',
      trend: 'down' as const,
    },
    {
      name: 'Saldo do Mês',
      value: resumoAtivo?.saldoMes || 0,
      formattedValue: formatCurrency(resumoAtivo?.saldoMes || 0),
      icon: DollarSign,
      color: (resumoAtivo?.saldoMes || 0) >= 0 ? 'text-status-positive' : 'text-status-negative',
      bgColor: (resumoAtivo?.saldoMes || 0) >= 0 ? 'bg-status-positive/10' : 'bg-status-negative/10',
      borderColor: (resumoAtivo?.saldoMes || 0) >= 0 ? 'border-status-positive/20' : 'border-status-negative/20',
      description: 'Receitas - Despesas',
      change: '+8.1%',
      trend: 'up' as const,
    },
    {
      name: 'Pendências',
      value: resumoAtivo?.totalPendencias || 0,
      formattedValue: (resumoAtivo?.totalPendencias || 0).toString(),
      icon: AlertCircle,
      color: (resumoAtivo?.totalPendencias || 0) > 0 ? 'text-status-pending' : 'text-status-neutral',
      bgColor: (resumoAtivo?.totalPendencias || 0) > 0 ? 'bg-status-pending/10' : 'bg-status-neutral/10',
      borderColor: (resumoAtivo?.totalPendencias || 0) > 0 ? 'border-status-pending/20' : 'border-status-neutral/20',
      description: 'Itens a resolver',
      change: '-2',
      trend: 'down' as const,
    },
  ];

  const quickActions = [
    { label: 'Nova Receita', icon: TrendingUp, color: 'text-status-positive', bgColor: 'bg-status-positive/10' },
    { label: 'Nova Despesa', icon: TrendingDown, color: 'text-status-negative', bgColor: 'bg-status-negative/10' },
    { label: 'Nova Meta', icon: Target, color: 'text-primary', bgColor: 'bg-primary/10' },
    { label: 'Relatórios', icon: PieChart, color: 'text-info', bgColor: 'bg-info/10' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <AnimatedContainer>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Visão geral das suas finanças
            </p>
          </div>
          <Button variant="outline" className="hidden sm:flex">
            <Eye className="h-4 w-4 mr-2" />
            Relatórios
          </Button>
        </div>
      </AnimatedContainer>

      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            variants={itemVariants}
            custom={index}
          >
            <Card 
              className={`${stat.borderColor} border-2 bg-gradient-to-br from-card via-card to-${stat.bgColor.replace('bg-', '').replace('/10', '/5')} hover:shadow-xl transition-all duration-300`}
              hover={true}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2.5 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div className="flex items-center space-x-1">
                    {stat.trend === 'up' ? (
                      <ArrowUpRight className="h-4 w-4 text-status-positive" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4 text-status-negative" />
                    )}
                    <span className={`text-sm font-medium ${
                      stat.trend === 'up' ? 'text-status-positive' : 'text-status-negative'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.name}
                  </p>
                  <p className="text-2xl font-bold">
                    {stat.formattedValue}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Pending Items Alert */}
      {resumoAtivo && resumoAtivo.totalPendencias > 0 && (
        <AnimatedContainer delay={0.4}>
          <Card className="border-warning/30 bg-warning/5 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <motion.div
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0] 
                    }}
                    transition={{ 
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut" 
                    }}
                    className="p-2 bg-warning/20 rounded-lg"
                  >
                    <AlertCircle className="h-5 w-5 text-warning" />
                  </motion.div>
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="font-semibold text-warning-foreground">
                    Atenção: Você tem pendências
                  </h3>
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
                <Button variant="outline" size="sm" className="ml-4">
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Detalhes
                </Button>
              </div>
            </CardContent>
          </Card>
        </AnimatedContainer>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Column - Charts */}
        <div className="xl:col-span-2 space-y-6">
          {/* Revenue by Category */}
          <AnimatedContainer delay={0.5}>
            <Card className="shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center">
                  <Wallet className="h-5 w-5 mr-2 text-status-positive" />
                  Receitas por Categoria
                </CardTitle>
                <Button variant="ghost" size="sm">
                  Ver todas
                </Button>
              </CardHeader>
              <CardContent>
                {dashboardData?.receitasPorCategoria.length ? (
                  <div className="space-y-4">
                    {dashboardData.receitasPorCategoria.slice(0, 5).map((item, index) => (
                      <motion.div
                        key={item.categoria}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 rounded-full bg-status-positive" />
                          <span className="font-medium">{item.categoria}</span>
                        </div>
                        <span className="font-bold text-status-positive">
                          {formatCurrency(item.valor)}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Nenhuma receita recebida este mês
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </AnimatedContainer>

          {/* Expenses by Category */}
          <AnimatedContainer delay={0.6}>
            <Card className="shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center">
                  <TrendingDown className="h-5 w-5 mr-2 text-status-negative" />
                  Despesas por Categoria
                </CardTitle>
                <Button variant="ghost" size="sm">
                  Ver todas
                </Button>
              </CardHeader>
              <CardContent>
                {dashboardData?.despesasPorCategoria.length ? (
                  <div className="space-y-4">
                    {dashboardData.despesasPorCategoria.slice(0, 5).map((item, index) => (
                      <motion.div
                        key={item.categoria}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + index * 0.1 }}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 rounded-full bg-status-negative" />
                          <span className="font-medium">{item.categoria}</span>
                        </div>
                        <span className="font-bold text-status-negative">
                          {formatCurrency(item.valor)}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <TrendingDown className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Nenhuma despesa paga este mês
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </AnimatedContainer>
        </div>

        {/* Right Column - Goals & Actions */}
        <div className="space-y-6">
          {/* Goals Section */}
          {metas.length > 0 && (
            <AnimatedContainer delay={0.7}>
              <Card className="shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Target className="h-5 w-5 mr-2 text-primary" />
                    Metas
                  </CardTitle>
                  <Button variant="ghost" size="sm">
                    Ver todas
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {metas.slice(0, 3).map((meta, index) => {
                      const progresso = (meta.acumulado / meta.valorAlvo) * 100;
                      
                      return (
                        <motion.div
                          key={meta.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8 + index * 0.1 }}
                          className="space-y-3 p-4 rounded-lg bg-muted/30"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold">{meta.titulo}</h4>
                            <span className="text-sm font-bold text-primary">
                              {formatPercent(progresso)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>{formatCurrency(meta.acumulado)}</span>
                            <span>de {formatCurrency(meta.valorAlvo)}</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(progresso, 100)}%` }}
                              transition={{ duration: 1, ease: "easeOut", delay: 0.9 + index * 0.1 }}
                              className="bg-gradient-to-r from-primary to-primary/80 h-full rounded-full"
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </AnimatedContainer>
          )}

          {/* Quick Actions */}
          <AnimatedContainer delay={0.9}>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Ações Rápidas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {quickActions.map((action, index) => (
                    <motion.div
                      key={action.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1 + index * 0.1 }}
                    >
                      <Button 
                        variant="outline" 
                        className={`h-20 flex-col space-y-2 w-full ${action.bgColor} border-0 hover:scale-105 transition-all duration-200`}
                      >
                        <action.icon className={`h-5 w-5 ${action.color}`} />
                        <span className="text-xs font-medium">{action.label}</span>
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </AnimatedContainer>
        </div>
      </div>
    </div>
  );
}
