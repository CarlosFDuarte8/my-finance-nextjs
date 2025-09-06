'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Filter, Edit, Check, Calendar, DollarSign, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { StatusBadge } from '@/components/finance/StatusBadge'
import { Currency } from '@/components/finance/Currency'
import { ReceitaForm } from '@/components/forms/ReceitaForm'
import { StatusSelector } from '@/components/forms/StatusSelector'
import { formatDate } from '@/utils/formatters'
import { updateReceitaStatus } from '@/utils/business-rules'
import { useFinanceStore } from '@/store/finance-store'
import type { Receita, CreateReceitaData, StatusReceita, StatusDespesa } from '@/types/finance'

export default function ReceitasPage() {
  const { 
    receitas, 
    competenciaAtiva, 
    criarReceita, 
    atualizarReceita, 
    marcarReceitaComoRecebida,
    alterarStatusReceita,
    categorias 
  } = useFinanceStore()

  const [showForm, setShowForm] = useState(false)
  const [editingReceita, setEditingReceita] = useState<Receita | undefined>()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusReceita | 'all'>('all')
  const [showStatusSelector, setShowStatusSelector] = useState(false)
  const [selectedReceita, setSelectedReceita] = useState<Receita | undefined>()
  
  // Estados de paginação
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  
  // Estados de ordenação
  const [sortField, setSortField] = useState<'descricao' | 'valor' | 'dataPrevistaRecebimento' | 'categoria'>('dataPrevistaRecebimento')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')

  // Função para alternar ordenação
  const handleSort = (field: 'descricao' | 'valor' | 'dataPrevistaRecebimento' | 'categoria') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
    setCurrentPage(1) // Reset para primeira página ao ordenar
  }

  // Filtrar e ordenar receitas
  const receitasProcessadas = useMemo(() => {
    let filtered = receitas.filter(r => r.competenciaId === competenciaAtiva?.id)

    if (searchTerm) {
      filtered = filtered.filter(r => 
        r.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.categoria?.nome.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter)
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
        case 'dataPrevistaRecebimento':
          valueA = new Date(a.dataPrevistaRecebimento).getTime()
          valueB = new Date(b.dataPrevistaRecebimento).getTime()
          break
        case 'categoria':
          const categoriaA = categorias.find(c => c.id === a.categoriaId)
          const categoriaB = categorias.find(c => c.id === b.categoriaId)
          valueA = categoriaA?.nome.toLowerCase() || ''
          valueB = categoriaB?.nome.toLowerCase() || ''
          break
        default:
          valueA = new Date(a.dataPrevistaRecebimento).getTime()
          valueB = new Date(b.dataPrevistaRecebimento).getTime()
      }

      if (sortDirection === 'asc') {
        return valueA < valueB ? -1 : valueA > valueB ? 1 : 0
      } else {
        return valueA > valueB ? -1 : valueA < valueB ? 1 : 0
      }
    })

    return filtered
  }, [receitas, competenciaAtiva?.id, searchTerm, statusFilter, sortField, sortDirection, categorias])

  // Paginação
  const totalPages = Math.ceil(receitasProcessadas.length / itemsPerPage)
  const receitasPaginadas = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return receitasProcessadas.slice(startIndex, startIndex + itemsPerPage)
  }, [receitasProcessadas, currentPage, itemsPerPage])

  // Filtrar receitas para totais (sem paginação)
  const receitasFiltradas = receitasProcessadas

  // Totais por status
  const totais = useMemo(() => {
    const total = receitasFiltradas.reduce((acc, r) => acc + r.valor, 0)
    const recebido = receitasFiltradas
      .filter(r => r.status === 'recebido')
      .reduce((acc, r) => acc + r.valor, 0)
    const pendente = receitasFiltradas
      .filter(r => r.status !== 'recebido')
      .reduce((acc, r) => acc + r.valor, 0)

    return { total, recebido, pendente }
  }, [receitasFiltradas])

  const handleSaveReceita = async (data: CreateReceitaData | Receita) => {
    try {
      if ('id' in data) {
        await atualizarReceita(data.id, data)
      } else {
        // Converter CreateReceitaData para o formato esperado por criarReceita
        const receitaCompleta = {
          ...data,
          status: 'a-receber' as const,
          anexos: [],
          dataRecebimento: null
        }
        await criarReceita(receitaCompleta)
      }
      setShowForm(false)
      setEditingReceita(undefined)
    } catch (error) {
      console.error('Erro ao salvar receita:', error)
    }
  }

  const handleEditReceita = (receita: Receita) => {
    setEditingReceita(receita)
    setShowForm(true)
  }

  const handleMarcarRecebida = async (receita: Receita) => {
    await marcarReceitaComoRecebida(receita.id, new Date().toISOString())
  }

  const handleAlterarStatus = (receita: Receita) => {
    setSelectedReceita(receita)
    setShowStatusSelector(true)
  }

  const handleStatusChange = async (novoStatus: StatusReceita | StatusDespesa) => {
    if (!selectedReceita) return
    await alterarStatusReceita(selectedReceita.id, novoStatus as StatusReceita)
  }

  const handleCloseStatusSelector = () => {
    setShowStatusSelector(false)
    setSelectedReceita(undefined)
  }

  const getStatusAtual = (receita: Receita) => {
    return updateReceitaStatus(receita)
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
  const SortIcon = ({ field }: { field: 'descricao' | 'valor' | 'dataPrevistaRecebimento' | 'categoria' }) => {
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
            Selecione uma competência para gerenciar receitas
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
          <h1 className="text-3xl font-bold">Receitas</h1>
          <p className="text-muted-foreground">
            Gerenciar entradas da competência {competenciaAtiva.mes}/{competenciaAtiva.ano}
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nova Receita
        </Button>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <p className="text-sm text-muted-foreground">Já Recebido</p>
              <Currency value={totais.recebido} className="text-2xl font-bold text-positive" />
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
              onChange={(e) => setStatusFilter(e.target.value as StatusReceita | 'all')}
              title="Filtrar por status"
              className="px-3 py-2 border border-input rounded-md bg-background"
            >
              <option value="all">Todos os Status</option>
              <option value="a-receber">A Receber</option>
              <option value="atrasado">Atrasado</option>
              <option value="recebido">Recebido</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Tabela de Receitas */}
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
                onClick={() => handleSort('dataPrevistaRecebimento')}
              >
                <div className="flex items-center">
                  Data Prevista
                  <SortIcon field="dataPrevistaRecebimento" />
                </div>
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[120px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receitasPaginadas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <p className="text-muted-foreground">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'Nenhuma receita encontrada com os filtros aplicados'
                      : 'Nenhuma receita cadastrada nesta competência'
                    }
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              receitasPaginadas.map((receita) => {
                const statusAtual = getStatusAtual(receita)
                const categoria = categorias.find(c => c.id === receita.categoriaId)

                return (
                  <TableRow key={receita.id}>
                    <TableCell className="font-medium">
                      {receita.descricao}
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 text-xs rounded-md bg-muted">
                        {categoria?.nome || 'Sem categoria'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Currency value={receita.valor} />
                    </TableCell>
                    <TableCell>
                      {formatDate(receita.dataPrevistaRecebimento)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={statusAtual} type="receita" />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditReceita(receita)}
                          className="h-8 w-8 p-0"
                          title="Editar receita"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAlterarStatus(receita)}
                          className="h-8 w-8 p-0"
                          title="Alterar status"
                        >
                          <MoreVertical className="h-3 w-3" />
                        </Button>
                        {statusAtual !== 'recebido' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMarcarRecebida(receita)}
                            className="h-8 w-8 p-0 text-positive hover:text-positive"
                            title="Marcar como recebida"
                          >
                            <Check className="h-3 w-3" />
                          </Button>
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
        {receitasProcessadas.length > 0 && (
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
                  Mostrando {Math.min((currentPage - 1) * itemsPerPage + 1, receitasProcessadas.length)} até {Math.min(currentPage * itemsPerPage, receitasProcessadas.length)} de {receitasProcessadas.length} {receitasProcessadas.length === 1 ? 'item' : 'itens'}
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
        <ReceitaForm
          receita={editingReceita}
          onClose={() => {
            setShowForm(false)
            setEditingReceita(undefined)
          }}
          onSave={handleSaveReceita}
        />
      )}

      {/* Modal de Seleção de Status */}
      {showStatusSelector && selectedReceita && (
        <StatusSelector
          type="receita"
          currentStatus={getStatusAtual(selectedReceita)}
          onStatusChange={handleStatusChange}
          onClose={handleCloseStatusSelector}
        />
      )}
    </motion.div>
  )
}
