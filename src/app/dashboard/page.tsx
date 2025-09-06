'use client';

import React, { useCallback, useEffect } from 'react';
import { motion } from 'motion/react';
import { useFinanceStore } from '@/store/finance-store';
import { formatCurrency } from '@/utils/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  containerVariants,
  itemVariants,
  AnimatedContainer 
} from '@/components/motion/variants';
import { KPIDashboard } from '@/components/dashboard/KPIDashboard';
import { ReportExport } from '@/components/dashboard/ReportExport';
import { BarChart, PieChart, LineChart } from '@/components/charts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertCircle,
  Target,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  BarChart3,
  TrendingUp as LineChartIcon,
  RefreshCcw,
  Settings
} from 'lucide-react';

export default function DashboardPage() {
  const { 
    competenciaAtiva, 
    resumoAtivo, 
    dashboardData,
    metas,
    receitas,
    despesas,
    refreshDashboard,
    isLoading
  } = useFinanceStore();

  const handleRefresh = useCallback(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  // Carregar dados iniciais quando houver competência ativa mas não houver dados de dashboard
  useEffect(() => {
    if (competenciaAtiva && !dashboardData && !isLoading) {
      refreshDashboard();
    }
  }, [competenciaAtiva, dashboardData, isLoading, refreshDashboard]);

  // Estado de carregamento inicial - aguarda competência ativa ser carregada
  if (isLoading || !competenciaAtiva) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <AnimatedContainer variant="scale" className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">
            {!competenciaAtiva ? 'Carregando competências...' : 'Carregando dados do dashboard...'}
          </p>
        </AnimatedContainer>
      </div>
    );
  }

  if (!resumoAtivo || !dashboardData) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <AnimatedContainer variant="scale" className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando dados do dashboard...</p>
        </AnimatedContainer>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Receitas',
      value: resumoAtivo.totalReceitas || 0,
      formattedValue: formatCurrency(resumoAtivo.totalReceitas || 0),
      icon: TrendingUp,
      color: 'text-status-positive',
      bgColor: 'bg-status-positive/10',
      borderColor: 'border-status-positive/20',
      description: `${resumoAtivo.receitasRecebidas || 0} recebidas`,
      change: '+12.5%',
      trend: 'up' as const,
    },
    {
      name: 'Total Despesas', 
      value: resumoAtivo.totalDespesas || 0,
      formattedValue: formatCurrency(resumoAtivo.totalDespesas || 0),
      icon: TrendingDown,
      color: 'text-status-negative',
      bgColor: 'bg-status-negative/10',
      borderColor: 'border-status-negative/20',
      description: `${resumoAtivo.despesasPagas || 0} pagas`,
      change: '-5.2%',
      trend: 'down' as const,
    },
    {
      name: 'Saldo do Mês',
      value: resumoAtivo.saldoMes || 0,
      formattedValue: formatCurrency(resumoAtivo.saldoMes || 0),
      icon: DollarSign,
      color: (resumoAtivo.saldoMes || 0) >= 0 ? 'text-status-positive' : 'text-status-negative',
      bgColor: (resumoAtivo.saldoMes || 0) >= 0 ? 'bg-status-positive/10' : 'bg-status-negative/10',
      borderColor: (resumoAtivo.saldoMes || 0) >= 0 ? 'border-status-positive/20' : 'border-status-negative/20',
      description: 'Receitas - Despesas',
      change: '+8.1%',
      trend: 'up' as const,
    },
    {
      name: 'Pendências',
      value: resumoAtivo.totalPendencias || 0,
      formattedValue: (resumoAtivo.totalPendencias || 0).toString(),
      icon: AlertCircle,
      color: (resumoAtivo.totalPendencias || 0) > 0 ? 'text-status-pending' : 'text-status-neutral',
      bgColor: (resumoAtivo.totalPendencias || 0) > 0 ? 'bg-status-pending/10' : 'bg-status-neutral/10',
      borderColor: (resumoAtivo.totalPendencias || 0) > 0 ? 'border-status-pending/20' : 'border-status-neutral/20',
      description: 'Itens a resolver',
      change: '-2',
      trend: 'down' as const,
    },
  ];

  const quickActions = [
    { label: 'Nova Receita', icon: TrendingUp, color: 'text-status-positive', bgColor: 'bg-status-positive/10', href: '/dashboard/receitas' },
    { label: 'Nova Despesa', icon: TrendingDown, color: 'text-status-negative', bgColor: 'bg-status-negative/10', href: '/dashboard/despesas' },
    { label: 'Nova Meta', icon: Target, color: 'text-primary', bgColor: 'bg-primary/10', href: '/dashboard/metas' },
    { label: 'Configurações', icon: Settings, color: 'text-info', bgColor: 'bg-info/10', href: '/dashboard/profile' },
  ];

  // Preparar dados para gráficos
  const dadosEvolucao = dashboardData.evolucaoMensal.slice(-6).map(item => ({
    name: item.mes,
    receitas: item.receitas,
    despesas: item.despesas,
    saldo: item.saldo
  })); // Últimos 6 meses
  const dadosReceitasPorCategoria = dashboardData.receitasPorCategoria.map(item => ({
    name: item.categoria,
    value: item.valor
  }));
  const dadosDespesasPorCategoria = dashboardData.despesasPorCategoria.map(item => ({
    name: item.categoria,
    value: item.valor
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <AnimatedContainer>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard Financeiro</h1>
            <p className="text-muted-foreground mt-1">
              Visão completa das suas finanças - {competenciaAtiva.mes}/{competenciaAtiva.ano}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline" 
              onClick={handleRefresh}
              disabled={isLoading}
              className="hidden sm:flex"
            >
              <RefreshCcw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
            <ReportExport
              competencia={competenciaAtiva}
              resumo={resumoAtivo}
              receitas={receitas}
              despesas={despesas}
              metas={metas}
              dashboardData={dashboardData}
              graficosIds={['evolucao-chart', 'receitas-pie-chart', 'despesas-pie-chart']}
            />
          </div>
        </div>
      </AnimatedContainer>

      {/* KPI Dashboard */}
      <AnimatedContainer delay={0.1}>
        <KPIDashboard
          resumo={resumoAtivo}
          metas={metas}
          evolucaoMensal={dashboardData.evolucaoMensal}
        />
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

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Evolução Mensal */}
        <AnimatedContainer delay={0.3}>
          <Card className="shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center">
                <LineChartIcon className="h-5 w-5 mr-2 text-primary" />
                Evolução Mensal
              </CardTitle>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4 mr-2" />
                Detalhes
              </Button>
            </CardHeader>
            <CardContent>
              <div id="evolucao-chart">
                {dadosEvolucao.length > 0 ? (
                  <LineChart 
                    data={dadosEvolucao}
                    height={300}
                  />
                ) : (
                  <div className="flex items-center justify-center h-[300px]">
                    <p className="text-muted-foreground">Dados insuficientes para gerar gráfico</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </AnimatedContainer>

        {/* Comparativo Receitas vs Despesas */}
        <AnimatedContainer delay={0.4}>
          <Card className="shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-primary" />
                Receitas vs Despesas
              </CardTitle>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4 mr-2" />
                Análise
              </Button>
            </CardHeader>
            <CardContent>
              <BarChart 
                data={[{
                  name: 'Este Mês',
                  receitas: resumoAtivo.totalReceitas,
                  despesas: resumoAtivo.totalDespesas,
                  saldo: resumoAtivo.saldoMes
                }]}
                height={300}
              />
            </CardContent>
          </Card>
        </AnimatedContainer>
      </div>

      {/* Distribution Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Receitas por Categoria */}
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
              <div id="receitas-pie-chart">
                {dadosReceitasPorCategoria.length > 0 ? (
                  <PieChart 
                    data={dadosReceitasPorCategoria}
                    height={350}
                    colors={['#22c55e', '#16a34a', '#15803d', '#166534', '#14532d']}
                  />
                ) : (
                  <div className="text-center py-8">
                    <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Nenhuma receita recebida este mês
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </AnimatedContainer>

        {/* Despesas por Categoria */}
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
              <div id="despesas-pie-chart">
                {dadosDespesasPorCategoria.length > 0 ? (
                  <PieChart 
                    data={dadosDespesasPorCategoria}
                    height={350}
                    colors={['#ef4444', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d']}
                  />
                ) : (
                  <div className="text-center py-8">
                    <TrendingDown className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Nenhuma despesa paga este mês
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </AnimatedContainer>
      </div>

      {/* Quick Actions */}
      <AnimatedContainer delay={0.7}>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
            <p className="text-sm text-muted-foreground">
              Acesse rapidamente as principais funcionalidades
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action, index) => (
                <motion.div
                  key={action.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                >
                  <Button 
                    variant="outline" 
                    className={`h-24 flex-col space-y-2 w-full ${action.bgColor} border-0 hover:scale-105 transition-all duration-200`}
                    asChild
                  >
                    <a href={action.href}>
                      <action.icon className={`h-6 w-6 ${action.color}`} />
                      <span className="text-sm font-medium text-center">{action.label}</span>
                    </a>
                  </Button>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </AnimatedContainer>

      {/* Pending Items Alert */}
      {resumoAtivo && resumoAtivo.totalPendencias > 0 && (
        <AnimatedContainer delay={0.8}>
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
    </div>
  );
}
