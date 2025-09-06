'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Filter, Edit, Check, Calendar, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { StatusBadge } from '@/components/finance/StatusBadge'
import { Currency } from '@/components/finance/Currency'
import { ReceitaForm } from '@/components/forms/ReceitaForm'
import { formatDate } from '@/utils/formatters'
import { updateReceitaStatus } from '@/utils/business-rules'
import { useFinanceStore } from '@/store/finance-store'
import type { Receita, CreateReceitaData, StatusReceita } from '@/types/finance'

export default function ReceitasPage() {
  const { 
    receitas, 
    competenciaAtiva, 
    criarReceita, 
    atualizarReceita, 
    marcarReceitaComoRecebida,
    categorias 
  } = useFinanceStore()

  const [showForm, setShowForm] = useState(false)
  const [editingReceita, setEditingReceita] = useState<Receita | undefined>()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusReceita | 'all'>('all')

  // Filtrar receitas
  const receitasFiltradas = useMemo(() => {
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

    return filtered.sort((a, b) => 
      new Date(a.dataPrevistaRecebimento).getTime() - new Date(b.dataPrevistaRecebimento).getTime()
    )
  }, [receitas, competenciaAtiva?.id, searchTerm, statusFilter])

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

  const getStatusAtual = (receita: Receita) => {
    return updateReceitaStatus(receita)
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
              <TableHead>Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Data Prevista</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[120px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receitasFiltradas.length === 0 ? (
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
              receitasFiltradas.map((receita) => {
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
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        {statusAtual !== 'recebido' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMarcarRecebida(receita)}
                            className="h-8 w-8 p-0 text-positive hover:text-positive"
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
    </motion.div>
  )
}
