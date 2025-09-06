'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Filter, Edit, Check, X, Calendar, DollarSign, AlertCircle, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { StatusBadge } from '@/components/finance/StatusBadge'
import { Currency } from '@/components/finance/Currency'
import { DespesaForm } from '@/components/forms/DespesaForm'
import { StatusSelector } from '@/components/forms/StatusSelector'
import { formatDate } from '@/utils/formatters'
import { updateDespesaStatus } from '@/utils/business-rules'
import { useFinanceStore } from '@/store/finance-store'
import type { Despesa, CreateDespesaData, StatusDespesa, StatusReceita } from '@/types/finance'

export default function DespesasPage() {
  const { 
    despesas, 
    competenciaAtiva, 
    criarDespesa, 
    atualizarDespesa, 
    marcarDespesaComoPaga,
    cancelarDespesa,
    alterarStatusDespesa,
    categorias 
  } = useFinanceStore()

  const [showForm, setShowForm] = useState(false)
  const [editingDespesa, setEditingDespesa] = useState<Despesa | undefined>()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusDespesa | 'all'>('all')
  const [showStatusSelector, setShowStatusSelector] = useState(false)
  const [selectedDespesa, setSelectedDespesa] = useState<Despesa | undefined>()
  
  // Estados de paginação
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  
  // Estados de ordenação
  const [sortField, setSortField] = useState<'descricao' | 'valor' | 'vencimento' | 'categoria'>('vencimento')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')

  // Função para alternar ordenação
  const handleSort = (field: 'descricao' | 'valor' | 'vencimento' | 'categoria') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
    setCurrentPage(1) // Reset para primeira página ao ordenar
  }

  // Filtrar e ordenar despesas
  const despesasProcessadas = useMemo(() => {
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

    // Ordenação
    filtered.sort((a, b) => {
      let valueA: string | number, valueB: string | number

      switch (sortField) {
        case 'descricao':
          valueA = a.descricao.toLowerCase()
          valueB = b.descricao.toLowerCase()
          break
        case 'valor':
          valueA = a.valor
          valueB = b.valor
          break
        case 'vencimento':
          valueA = new Date(a.vencimento).getTime()
          valueB = new Date(b.vencimento).getTime()
          break
        case 'categoria':
          const categoriaA = categorias.find(c => c.id === a.categoriaId)
          const categoriaB = categorias.find(c => c.id === b.categoriaId)
          valueA = categoriaA?.nome.toLowerCase() || ''
          valueB = categoriaB?.nome.toLowerCase() || ''
          break
        default:
          valueA = new Date(a.vencimento).getTime()
          valueB = new Date(b.vencimento).getTime()
      }

      if (sortDirection === 'asc') {
        return valueA < valueB ? -1 : valueA > valueB ? 1 : 0
      } else {
        return valueA > valueB ? -1 : valueA < valueB ? 1 : 0
      }
    })

    return filtered
  }, [despesas, competenciaAtiva?.id, searchTerm, statusFilter, sortField, sortDirection, categorias])

  // Paginação
  const totalPages = Math.ceil(despesasProcessadas.length / itemsPerPage)
  const despesasPaginadas = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return despesasProcessadas.slice(startIndex, startIndex + itemsPerPage)
  }, [despesasProcessadas, currentPage, itemsPerPage])

  // Filtrar despesas para totais (sem paginação)
  const despesasFiltradas = despesasProcessadas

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

  const handleAlterarStatus = (despesa: Despesa) => {
    setSelectedDespesa(despesa)
    setShowStatusSelector(true)
  }

  const handleStatusChange = async (novoStatus: StatusReceita | StatusDespesa) => {
    if (!selectedDespesa) return
    await alterarStatusDespesa(selectedDespesa.id, novoStatus as StatusDespesa)
  }

  const handleCloseStatusSelector = () => {
    setShowStatusSelector(false)
    setSelectedDespesa(undefined)
  }

  const getStatusAtual = (despesa: Despesa) => {
    return updateDespesaStatus(despesa)
  }

  // Funções de paginação
  const goToPage = (page: number) => {
    setCurrentPage(page)
  }

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage)
    setCurrentPage(1)
  }

  // Componente para renderizar ícone de ordenação
  const SortIcon = ({ field }: { field: 'descricao' | 'valor' | 'vencimento' | 'categoria' }) => {
    if (sortField !== field) return null
    return sortDirection === 'asc' ? (
      <ChevronUp className="h-4 w-4 inline ml-1" />
    ) : (
      <ChevronDown className="h-4 w-4 inline ml-1" />
    )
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
              <TableHead 
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort('descricao')}
              >
                <div className="flex items-center">
                  Descrição
                  <SortIcon field="descricao" />
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort('categoria')}
              >
                <div className="flex items-center">
                  Categoria
                  <SortIcon field="categoria" />
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort('valor')}
              >
                <div className="flex items-center">
                  Valor
                  <SortIcon field="valor" />
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort('vencimento')}
              >
                <div className="flex items-center">
                  Vencimento
                  <SortIcon field="vencimento" />
                </div>
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[140px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {despesasPaginadas.length === 0 ? (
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
              despesasPaginadas.map((despesa) => {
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
                          title="Editar despesa"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAlterarStatus(despesa)}
                          className="h-8 w-8 p-0"
                          title="Alterar status"
                        >
                          <MoreVertical className="h-3 w-3" />
                        </Button>
                        {statusAtual !== 'pago' && statusAtual !== 'cancelado' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarcarPaga(despesa)}
                              className="h-8 w-8 p-0 text-positive hover:text-positive"
                              title="Marcar como paga"
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCancelar(despesa)}
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                              title="Cancelar despesa"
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

        {/* Controles de Paginação */}
        {despesasProcessadas.length > 0 && (
          <div className="px-6 py-4 border-t">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Itens por página:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                    title="Itens por página"
                    className="px-2 py-1 border border-input rounded bg-background text-sm"
                  >
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                    <option value={25}>25</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                <div className="text-sm text-muted-foreground">
                  Mostrando {Math.min((currentPage - 1) * itemsPerPage + 1, despesasProcessadas.length)} até {Math.min(currentPage * itemsPerPage, despesasProcessadas.length)} de {despesasProcessadas.length} {despesasProcessadas.length === 1 ? 'item' : 'itens'}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className="gap-1"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNumber: number
                    if (totalPages <= 5) {
                      pageNumber = i + 1
                    } else if (currentPage <= 3) {
                      pageNumber = i + 1
                    } else if (currentPage >= totalPages - 2) {
                      pageNumber = totalPages - 4 + i
                    } else {
                      pageNumber = currentPage - 2 + i
                    }

                    return (
                      <Button
                        key={pageNumber}
                        variant={currentPage === pageNumber ? "default" : "outline"}
                        size="sm"
                        onClick={() => goToPage(pageNumber)}
                        className="w-8 h-8 p-0"
                      >
                        {pageNumber}
                      </Button>
                    )
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className="gap-1"
                >
                  Próxima
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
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

      {/* Modal de Seleção de Status */}
      {showStatusSelector && selectedDespesa && (
        <StatusSelector
          type="despesa"
          currentStatus={getStatusAtual(selectedDespesa)}
          onStatusChange={handleStatusChange}
          onClose={handleCloseStatusSelector}
        />
      )}
    </motion.div>
  )
}
