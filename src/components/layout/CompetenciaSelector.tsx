'use client';

import React from 'react';
import { motion } from 'motion/react';
import { useFinanceStore } from '@/store/finance-store';
import { formatMesAnoAbrev, formatMesAno } from '@/utils/formatters';
import { ChevronDown, AlertCircle, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CompetenciaSelector() {
  const { 
    competencias, 
    competenciaAtiva, 
    setCompetenciaAtiva,
    criarCompetencia,
    resumoAtivo 
  } = useFinanceStore();

  const [isOpen, setIsOpen] = React.useState(false);
  const [isDark, setIsDark] = React.useState(false);

  // Detectar tema atual
  React.useEffect(() => {
    const checkTheme = () => {
      const htmlElement = document.documentElement;
      setIsDark(htmlElement.classList.contains('dark'));
    };

    checkTheme();

    // Observer para mudanças de tema
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => observer.disconnect();
  }, []);

  const navegarMes = async (direcao: 'prev' | 'next') => {
    if (!competenciaAtiva) return;

    const novoMes = direcao === 'next' 
      ? competenciaAtiva.mes === 12 ? 1 : competenciaAtiva.mes + 1
      : competenciaAtiva.mes === 1 ? 12 : competenciaAtiva.mes - 1;
    
    const novoAno = direcao === 'next' && competenciaAtiva.mes === 12
      ? competenciaAtiva.ano + 1
      : direcao === 'prev' && competenciaAtiva.mes === 1
      ? competenciaAtiva.ano - 1
      : competenciaAtiva.ano;

    // Verificar se a competência já existe
    const competenciaExistente = competencias.find(c => c.mes === novoMes && c.ano === novoAno);
    
    if (competenciaExistente) {
      await setCompetenciaAtiva(competenciaExistente);
    } else {
      // Criar nova competência
      try {
        const novaCompetencia = await criarCompetencia({
          mes: novoMes,
          ano: novoAno,
          statusFechamento: 'em-andamento'
        });
        if (novaCompetencia) {
          await setCompetenciaAtiva(novaCompetencia);
        }
      } catch (error) {
        console.error('Erro ao criar nova competência:', error);
      }
    }
  };

  const criarNovaCompetencia = async () => {
    const hoje = new Date();
    const mes = hoje.getMonth() + 1;
    const ano = hoje.getFullYear();
    
    // Verificar se já existe
    const competenciaExistente = competencias.find(c => c.mes === mes && c.ano === ano);
    
    if (competenciaExistente) {
      await setCompetenciaAtiva(competenciaExistente);
    } else {
      try {
        const novaCompetencia = await criarCompetencia({ 
          mes, 
          ano,
          statusFechamento: 'em-andamento'
        });
        if (novaCompetencia) {
          await setCompetenciaAtiva(novaCompetencia);
        }
      } catch (error) {
        console.error('Erro ao criar nova competência:', error);
      }
    }
    
    setIsOpen(false);
  };

  if (!competenciaAtiva || competencias.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center space-x-2">
      {/* Botão para mês anterior */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navegarMes('prev')}
        className="p-2 h-8 w-8"
        title="Mês anterior"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {/* Seletor principal */}
      <div className="relative">
        <Button
          variant="outline"
          onClick={() => setIsOpen(!isOpen)}
          className="min-w-[120px] justify-between"
        >
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>{formatMesAnoAbrev(competenciaAtiva.mes, competenciaAtiva.ano)}</span>
            {resumoAtivo && resumoAtivo.totalPendencias > 0 && (
              <AlertCircle className="h-3 w-3 text-warning" />
            )}
          </div>
          <ChevronDown className="h-4 w-4 ml-2" />
        </Button>

      {isOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-0 z-50 mt-2 w-64 border rounded-md shadow-lg backdrop-blur-sm"
            style={{
              backgroundColor: isDark ? '#1a1d24f8' : '#fffffff4',
              color: isDark ? '#e4e6eb' : '#111827',
              backdropFilter: 'blur(12px)'
            }}
          >
            <div className="p-2">
              <div className="text-xs font-medium text-muted-foreground mb-2 px-2">
                Selecionar Competência
              </div>
              
              <div className="max-h-60 overflow-y-auto">
                {competencias
                  .sort((a, b) => {
                    if (a.ano !== b.ano) return b.ano - a.ano;
                    return b.mes - a.mes;
                  })
                  .map((competencia) => {
                    const isActive = competencia.id === competenciaAtiva?.id;
                    const temPendencias = competencia.statusFechamento === 'pendente';
                    
                    return (
                      <motion.button
                        key={competencia.id}
                        whileTap={{ scale: 0.98 }}
                        onClick={async () => {
                          await setCompetenciaAtiva(competencia);
                          setIsOpen(false);
                        }}
                        className={`
                          w-full text-left px-2 py-2 rounded-sm transition-colors
                          ${isActive 
                            ? 'bg-primary text-primary-foreground' 
                            : 'hover:bg-accent hover:text-accent-foreground'
                          }
                        `}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">
                              {formatMesAno(competencia.mes, competencia.ano)}
                            </div>
                            <div className={`text-xs ${
                              isActive ? 'text-primary-foreground/70' : 'text-muted-foreground'
                            }`}>
                              {competencia.statusFechamento === 'fechado' && 'Fechado'}
                              {competencia.statusFechamento === 'em-andamento' && 'Em andamento'}
                              {competencia.statusFechamento === 'pendente' && 'Pendente'}
                            </div>
                          </div>
                          
                          {temPendencias && !isActive && (
                            <AlertCircle className="h-3 w-3 text-warning" />
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
              </div>
              
              <div className="border-t border-border pt-2 mt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-xs"
                  onClick={criarNovaCompetencia}
                >
                  + Nova Competência
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
      </div>

      {/* Botão para próximo mês */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navegarMes('next')}
        className="p-2 h-8 w-8"
        title="Próximo mês"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
