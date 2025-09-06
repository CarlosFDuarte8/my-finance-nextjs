'use client';

import React from 'react';
import { motion } from 'motion/react';
import { useFinanceStore } from '@/store/finance-store';
import { formatMesAnoAbrev, formatMesAno } from '@/utils/formatters';
import { ChevronDown, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CompetenciaSelector() {
  const { 
    competencias, 
    competenciaAtiva, 
    setCompetenciaAtiva,
    resumoAtivo 
  } = useFinanceStore();

  const [isOpen, setIsOpen] = React.useState(false);

  if (!competenciaAtiva || competencias.length === 0) {
    return null;
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="min-w-[120px] justify-between"
      >
        <div className="flex items-center space-x-2">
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
            className="absolute right-0 z-50 mt-2 w-64 bg-popover border rounded-md shadow-lg"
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
                        whileHover={{ backgroundColor: 'hsl(var(--accent))' }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setCompetenciaAtiva(competencia);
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
              
              <div className="border-t pt-2 mt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-xs"
                  onClick={() => {
                    // TODO: Implementar criação de nova competência
                    setIsOpen(false);
                  }}
                >
                  + Nova Competência
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}
