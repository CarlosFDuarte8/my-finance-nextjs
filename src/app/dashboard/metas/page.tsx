'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Edit, Target, Calendar, TrendingUp, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StatusBadge } from '@/components/finance/StatusBadge'
import { Currency } from '@/components/finance/Currency'
import { ProgressBar } from '@/components/ui/progress-bar'
import { formatDate, formatPercent } from '@/utils/formatters'
import { useFinanceStore } from '@/store/finance-store'
import type { Meta } from '@/types/finance'

export default function MetasPage() {
  const { metas, isLoading } = useFinanceStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingMeta, setEditingMeta] = useState<Meta | undefined>()

  // Filtrar metas
  const metasFiltradas = useMemo(() => {
    let filtered = metas

    if (searchTerm) {
      filtered = filtered.filter(m => 
        m.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.descricao?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    return filtered.sort((a, b) => {
      // Priorizar metas em andamento
      if (a.status !== b.status) {
        if (a.status === 'em-andamento') return -1
        if (b.status === 'em-andamento') return 1
      }
      // Depois por progresso decrescente
      const progressoA = (a.acumulado / a.valorAlvo) * 100
      const progressoB = (b.acumulado / b.valorAlvo) * 100
      return progressoB - progressoA
    })
  }, [metas, searchTerm])

  // Estatísticas
  const estatisticas = useMemo(() => {
    const total = metas.length
    const ativas = metas.filter(m => m.status === 'em-andamento').length
    const concluidas = metas.filter(m => m.status === 'concluida').length
    const valorTotalAlvo = metas
      .filter(m => m.status === 'em-andamento')
      .reduce((acc, m) => acc + m.valorAlvo, 0)
    const valorAcumulado = metas
      .filter(m => m.status === 'em-andamento')
      .reduce((acc, m) => acc + m.acumulado, 0)

    return {
      total,
      ativas,
      concluidas,
      valorTotalAlvo,
      valorAcumulado,
      progressoGeral: valorTotalAlvo > 0 ? (valorAcumulado / valorTotalAlvo) * 100 : 0
    }
  }, [metas])

  const calcularProgresso = (meta: Meta) => {
    return (meta.acumulado / meta.valorAlvo) * 100
  }

  const getStatusPrazo = (meta: Meta) => {
    if (!meta.prazo) return null
    const hoje = new Date()
    const prazoDate = new Date(meta.prazo)
    const diffTime = prazoDate.getTime() - hoje.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return 'vencido'
    if (diffDays <= 30) return 'proximo'
    return 'ok'
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <Card className="p-6 text-center">
          <p className="text-muted-foreground">Carregando metas...</p>
        </Card>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Metas Financeiras</h1>
          <p className="text-muted-foreground">
            Acompanhe o progresso das suas metas de economia
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nova Meta
        </Button>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total de Metas</p>
              <p className="text-2xl font-bold">{estatisticas.total}</p>
            </div>
            <Target className="h-8 w-8 text-primary opacity-50" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Metas Ativas</p>
              <p className="text-2xl font-bold text-pending">{estatisticas.ativas}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-pending opacity-50" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Concluídas</p>
              <p className="text-2xl font-bold text-positive">{estatisticas.concluidas}</p>
            </div>
            <Calendar className="h-8 w-8 text-positive opacity-50" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Progresso Geral</p>
              <p className="text-2xl font-bold text-primary">
                {formatPercent(estatisticas.progressoGeral)}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-primary opacity-50" />
          </div>
        </Card>
      </div>

      {/* Valor Total e Acumulado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Valor Total das Metas Ativas</p>
            <Currency value={estatisticas.valorTotalAlvo} className="text-xl font-bold" />
          </div>
        </Card>

        <Card className="p-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Total Já Acumulado</p>
            <Currency value={estatisticas.valorAcumulado} className="text-xl font-bold text-positive" />
          </div>
        </Card>
      </div>

      {/* Filtros */}
      <Card className="p-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar por título ou descrição..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-input rounded-md bg-background"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Grid de Metas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {metasFiltradas.length === 0 ? (
          <div className="col-span-full">
            <Card className="p-6 text-center">
              <p className="text-muted-foreground">
                {searchTerm 
                  ? 'Nenhuma meta encontrada com os filtros aplicados'
                  : 'Nenhuma meta cadastrada ainda'
                }
              </p>
            </Card>
          </div>
        ) : (
          metasFiltradas.map((meta) => {
            const progresso = calcularProgresso(meta)
            const statusPrazo = getStatusPrazo(meta)

            return (
              <Card key={meta.id} className="p-6">
                <div className="space-y-4">
                  {/* Header da Meta */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{meta.titulo}</h3>
                      {meta.descricao && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {meta.descricao}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <StatusBadge status={meta.status} type="meta" />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingMeta(meta)
                          setShowForm(true)
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {/* Valores */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Acumulado</p>
                      <Currency value={meta.acumulado} className="font-semibold text-positive" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Meta</p>
                      <Currency value={meta.valorAlvo} className="font-semibold" />
                    </div>
                  </div>

                  {/* Barra de Progresso */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm text-muted-foreground">Progresso</p>
                      <p className="text-sm font-medium">
                        {formatPercent(progresso)}
                      </p>
                    </div>
                    <ProgressBar progress={progresso} />
                  </div>

                  {/* Prazo e Status */}
                  {meta.prazo && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Prazo:</span>
                      <div className="flex items-center gap-2">
                        <span>{formatDate(meta.prazo)}</span>
                        {statusPrazo === 'vencido' && (
                          <span className="px-2 py-1 text-xs rounded-full bg-destructive/20 text-destructive">
                            Vencido
                          </span>
                        )}
                        {statusPrazo === 'proximo' && (
                          <span className="px-2 py-1 text-xs rounded-full bg-yellow-500/20 text-yellow-600">
                            Próximo do prazo
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Botões de Ação */}
                  {meta.status === 'em-andamento' && (
                    <div className="pt-2 border-t">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full gap-2"
                        onClick={() => {
                          // TODO: Abrir modal de aporte
                          console.log('Adicionar aporte à meta:', meta.id)
                        }}
                      >
                        <Plus className="h-3 w-3" />
                        Adicionar Aporte
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            )
          })
        )}
      </div>

      {/* TODO: Modal de formulário de meta */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingMeta ? 'Editar Meta' : 'Nova Meta'}
            </h2>
            <p className="text-muted-foreground">
              Formulário de meta será implementado em breve...
            </p>
            <div className="flex gap-2 mt-4">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowForm(false)
                  setEditingMeta(undefined)
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button className="flex-1">
                Salvar
              </Button>
            </div>
          </Card>
        </div>
      )}
    </motion.div>
  )
}
