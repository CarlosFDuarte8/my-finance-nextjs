'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Filter, Edit, Check, X, Calendar, DollarSign, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { StatusBadge } from '@/components/finance/StatusBadge'
import { Currency } from '@/components/finance/Currency'
import { DespesaForm } from '@/components/forms/DespesaForm'
import { formatDate } from '@/utils/formatters'
import { updateDespesaStatus } from '@/utils/business-rules'
import { useFinanceStore } from '@/store/finance-store'
import type { Despesa, CreateDespesaData, StatusDespesa } from '@/types/finance'

export default function DespesasPage() {
  const { 
    despesas, 
    competenciaAtiva, 
    criarDespesa, 
    atualizarDespesa, 
    marcarDespesaComoPaga,
    cancelarDespesa,
    categorias 
  } = useFinanceStore()

  const [showForm, setShowForm] = useState(false)
  const [editingDespesa, setEditingDespesa] = useState<Despesa | undefined>()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusDespesa | 'all'>('all')

  // Filtrar despesas
  const despesasFiltradas = useMemo(() => {
    let filtered = despesas.filter(d => d.competenciaId === competenciaAtiva?.id)

    if (searchTerm) {
      filtered = filtered.filter(d => 
        d.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.categoria?.nome.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(d => d.status === statusFilter)
    }

    return filtered.sort((a, b) => 
      new Date(a.vencimento).getTime() - new Date(b.vencimento).getTime()
    )
  }, [despesas, competenciaAtiva?.id, searchTerm, statusFilter])

  // Totais por status
  const totais = useMemo(() => {
    const total = despesasFiltradas.reduce((acc, d) => acc + d.valor, 0)
    const pago = despesasFiltradas
      .filter(d => d.status === 'pago')
      .reduce((acc, d) => acc + d.valor, 0)
    const pendente = despesasFiltradas
      .filter(d => d.status !== 'pago' && d.status !== 'cancelado')
      .reduce((acc, d) => acc + d.valor, 0)
    const vencido = despesasFiltradas
      .filter(d => d.status === 'vencido')
      .reduce((acc, d) => acc + d.valor, 0)

    return { total, pago, pendente, vencido }
  }, [despesasFiltradas])

  const handleSaveDespesa = async (data: CreateDespesaData | Despesa) => {
    try {
      if ('id' in data) {
        await atualizarDespesa(data.id, data)
      } else {
        // Converter CreateDespesaData para o formato esperado por criarDespesa
        const despesaCompleta = {
          ...data,
          status: 'a-vencer' as const,
          anexos: [],
          dataPagamento: null
        }
        await criarDespesa(despesaCompleta)
      }
      setShowForm(false)
      setEditingDespesa(undefined)
    } catch (error) {
      console.error('Erro ao salvar despesa:', error)
    }
  }

  const handleEditDespesa = (despesa: Despesa) => {
    setEditingDespesa(despesa)
    setShowForm(true)
  }

  const handleMarcarPaga = async (despesa: Despesa) => {
    await marcarDespesaComoPaga(despesa.id, new Date().toISOString())
  }

  const handleCancelar = async (despesa: Despesa) => {
    await cancelarDespesa(despesa.id)
  }

  const getStatusAtual = (despesa: Despesa) => {
    return updateDespesaStatus(despesa)
  }

  if (!competenciaAtiva) {
    return (
      <div className="p-6">
        <Card className="p-6 text-center">
          <p className="text-muted-foreground">
            Selecione uma competência para gerenciar despesas
          </p>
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
          <h1 className="text-3xl font-bold">Despesas</h1>
          <p className="text-muted-foreground">
            Gerenciar saídas da competência {competenciaAtiva.mes}/{competenciaAtiva.ano}
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nova Despesa
        </Button>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Previsto</p>
              <Currency value={totais.total} className="text-2xl font-bold" />
            </div>
            <DollarSign className="h-8 w-8 text-primary opacity-50" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Já Pago</p>
              <Currency value={totais.pago} className="text-2xl font-bold text-positive" />
            </div>
            <Check className="h-8 w-8 text-positive opacity-50" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pendente</p>
              <Currency value={totais.pendente} className="text-2xl font-bold text-pending" />
            </div>
            <Calendar className="h-8 w-8 text-pending opacity-50" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Vencido</p>
              <Currency value={totais.vencido} className="text-2xl font-bold text-negative" />
            </div>
            <AlertCircle className="h-8 w-8 text-negative opacity-50" />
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
                placeholder="Buscar por descrição ou categoria..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-input rounded-md bg-background"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusDespesa | 'all')}
              title="Filtrar por status"
              className="px-3 py-2 border border-input rounded-md bg-background"
            >
              <option value="all">Todos os Status</option>
              <option value="a-vencer">A Vencer</option>
              <option value="vencido">Vencido</option>
              <option value="pago">Pago</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Tabela de Despesas */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[140px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {despesasFiltradas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <p className="text-muted-foreground">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'Nenhuma despesa encontrada com os filtros aplicados'
                      : 'Nenhuma despesa cadastrada nesta competência'
                    }
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              despesasFiltradas.map((despesa) => {
                const statusAtual = getStatusAtual(despesa)
                const categoria = categorias.find(c => c.id === despesa.categoriaId)

                return (
                  <TableRow key={despesa.id}>
                    <TableCell className="font-medium">
                      {despesa.descricao}
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 text-xs rounded-md bg-muted">
                        {categoria?.nome || 'Sem categoria'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Currency value={despesa.valor} />
                    </TableCell>
                    <TableCell>
                      {formatDate(despesa.vencimento)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={statusAtual} type="despesa" />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditDespesa(despesa)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        {statusAtual !== 'pago' && statusAtual !== 'cancelado' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarcarPaga(despesa)}
                              className="h-8 w-8 p-0 text-positive hover:text-positive"
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCancelar(despesa)}
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Modal de Formulário */}
      {showForm && (
        <DespesaForm
          despesa={editingDespesa}
          onClose={() => {
            setShowForm(false)
            setEditingDespesa(undefined)
          }}
          onSave={handleSaveDespesa}
        />
      )}
    </motion.div>
  )
}
