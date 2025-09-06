'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileDown, 
  FileSpreadsheet, 
  FileText, 
  Image,
  Download,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { ReportGenerator } from '@/utils/report-generator';
import type { 
  Competencia, 
  Receita, 
  Despesa, 
  Meta, 
  ResumoCompetencia,
  DashboardData 
} from '@/types/finance';

interface ReportExportProps {
  competencia: Competencia;
  resumo: ResumoCompetencia;
  receitas: Receita[];
  despesas: Despesa[];
  metas: Meta[];
  dashboardData?: DashboardData;
  graficosIds?: string[];
}

interface ExportStatus {
  type: 'success' | 'error' | 'loading' | null;
  message: string;
}

export function ReportExport({
  competencia,
  resumo,
  receitas,
  despesas,
  metas,
  dashboardData,
  graficosIds = []
}: ReportExportProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<ExportStatus>({ type: null, message: '' });

  const data = {
    competencia,
    resumo,
    receitas,
    despesas,
    metas,
    dashboardData
  };

  const handleExport = async (type: 'pdf' | 'excel' | 'csv-completo' | 'csv-receitas' | 'csv-despesas' | 'pdf-graficos') => {
    setStatus({ type: 'loading', message: 'Gerando relatório...' });
    
    try {
      switch (type) {
        case 'pdf':
          await ReportGenerator.gerarRelatorioPDF(data);
          setStatus({ type: 'success', message: 'Relatório PDF gerado com sucesso!' });
          break;
        case 'excel':
          ReportGenerator.gerarRelatorioExcel(data);
          setStatus({ type: 'success', message: 'Planilha Excel gerada com sucesso!' });
          break;
        case 'csv-completo':
          ReportGenerator.exportarCSV(data, 'completo');
          setStatus({ type: 'success', message: 'Arquivo CSV completo gerado!' });
          break;
        case 'csv-receitas':
          ReportGenerator.exportarCSV(data, 'receitas');
          setStatus({ type: 'success', message: 'Arquivo CSV de receitas gerado!' });
          break;
        case 'csv-despesas':
          ReportGenerator.exportarCSV(data, 'despesas');
          setStatus({ type: 'success', message: 'Arquivo CSV de despesas gerado!' });
          break;
        case 'pdf-graficos':
          await ReportGenerator.gerarRelatorioCompletoComGraficos(data, graficosIds);
          setStatus({ type: 'success', message: 'Relatório completo com gráficos gerado!' });
          break;
      }
      
      // Limpar status após 3 segundos
      setTimeout(() => {
        setStatus({ type: null, message: '' });
      }, 3000);
      
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      setStatus({ 
        type: 'error', 
        message: error instanceof Error ? error.message : 'Erro desconhecido' 
      });
      
      // Limpar status após 5 segundos em caso de erro
      setTimeout(() => {
        setStatus({ type: null, message: '' });
      }, 5000);
    }
  };

  const exportOptions = [
    {
      type: 'pdf' as const,
      label: 'Relatório PDF',
      description: 'Relatório completo em formato PDF',
      icon: FileText,
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-900/20'
    },
    {
      type: 'excel' as const,
      label: 'Planilha Excel',
      description: 'Dados organizados em planilhas Excel',
      icon: FileSpreadsheet,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      type: 'pdf-graficos' as const,
      label: 'PDF + Gráficos',
      description: 'Relatório completo com visualizações',
      icon: Image,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      type: 'csv-completo' as const,
      label: 'CSV Completo',
      description: 'Todos os dados em formato CSV',
      icon: FileDown,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      type: 'csv-receitas' as const,
      label: 'CSV Receitas',
      description: 'Apenas dados de receitas',
      icon: FileDown,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-900/20'
    },
    {
      type: 'csv-despesas' as const,
      label: 'CSV Despesas',
      description: 'Apenas dados de despesas',
      icon: FileDown,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20'
    }
  ];

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="hover:bg-primary/5"
        disabled={status.type === 'loading'}
      >
        {status.type === 'loading' ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <Download className="h-4 w-4 mr-2" />
        )}
        Relatórios
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 mt-2 w-80 z-50"
            >
              <Card className="shadow-xl border-2 bg-card">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-card-foreground mb-3">
                      Exportar Relatórios
                    </h3>
                    
                    {exportOptions.map((option) => (
                      <motion.button
                        key={option.type}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleExport(option.type)}
                        disabled={status.type === 'loading'}
                        className={`w-full p-3 rounded-lg border border-border hover:border-primary/50 transition-all duration-200 text-left ${option.bgColor} disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 mt-1">
                            <option.icon className={`h-5 w-5 ${option.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground">
                              {option.label}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {option.description}
                            </p>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Status Toast */}
      <AnimatePresence>
        {status.type && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.8 }}
            className="fixed bottom-4 right-4 z-50"
          >
            <Card className={`shadow-lg border-2 ${
              status.type === 'success' ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20' :
              status.type === 'error' ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20' :
              'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  {status.type === 'success' && (
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                  )}
                  {status.type === 'error' && (
                    <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  )}
                  {status.type === 'loading' && (
                    <Loader2 className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-spin" />
                  )}
                  <p className="text-sm font-medium text-foreground">
                    {status.message}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
