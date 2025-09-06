'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFinanceStore } from '@/store/finance-store'
import { CategoriaForm } from '@/components/forms/CategoriaFormModal'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { Categoria } from '@/types/finance'
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Tag,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react'

export default function CategoriasPage() {
  const { categorias, loadCategorias, excluirCategoria, receitas, despesas } = useFinanceStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<'todos' | 'receita' | 'despesa'>('todos')
  const [showModal, setShowModal] = useState(false)
  const [editingCategoria, setEditingCategoria] = useState<Categoria | undefined>()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    loadCategorias()
  }, [loadCategorias])

  // Filtrar categorias
  const filteredCategorias = categorias.filter(categoria => {
    const matchesSearch = categoria.nome.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterType === 'todos' || categoria.tipo === filterType
    return matchesSearch && matchesFilter
  })

  // Verificar se categoria pode ser excluída
  const canDeleteCategoria = (categoriaId: string) => {
    const hasReceitas = receitas.some(receita => receita.categoriaId === categoriaId)
    const hasDespesas = despesas.some(despesa => despesa.categoriaId === categoriaId)
    return !hasReceitas && !hasDespesas
  }

  // Obter uso da categoria
  const getCategoriaUsage = (categoriaId: string) => {
    const receitasCount = receitas.filter(receita => receita.categoriaId === categoriaId).length
    const despesasCount = despesas.filter(despesa => despesa.categoriaId === categoriaId).length
    return { receitas: receitasCount, despesas: despesasCount, total: receitasCount + despesasCount }
  }

  const handleEdit = (categoria: Categoria) => {
    setEditingCategoria(categoria)
    setShowModal(true)
  }

  const handleDelete = async (categoriaId: string) => {
    try {
      await excluirCategoria(categoriaId)
      setShowDeleteConfirm(null)
    } catch (error) {
      console.error('Erro ao excluir categoria:', error)
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingCategoria(undefined)
  }

  const handleSave = () => {
    loadCategorias()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Tag className="h-8 w-8 text-primary" />
            Gerenciar Categorias
          </h1>
          <p className="text-muted-foreground mt-1">
            Organize suas receitas e despesas com categorias personalizadas
          </p>
        </div>
        <Button
          onClick={() => setShowModal(true)}
          className="shrink-0"
          size="lg"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nova Categoria
        </Button>
      </div>

      {/* Filtros */}
      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {/* Busca */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar categorias..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            />
          </div>

          {/* Filtro por tipo */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <div className="flex rounded-lg border border-input p-1 bg-background">
              {(['todos', 'receita', 'despesa'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-all ${
                    filterType === type
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {type === 'todos' && 'Todas'}
                  {type === 'receita' && '💰 Receitas'}
                  {type === 'despesa' && '💸 Despesas'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-border">
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">
              {filteredCategorias.length}
            </div>
            <div className="text-sm text-muted-foreground">
              Categorias {filterType !== 'todos' ? `de ${filterType}` : 'encontradas'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {categorias.filter(c => c.tipo === 'receita').length}
            </div>
            <div className="text-sm text-muted-foreground">Receitas</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {categorias.filter(c => c.tipo === 'despesa').length}
            </div>
            <div className="text-sm text-muted-foreground">Despesas</div>
          </div>
        </div>
      </Card>

      {/* Lista de Categorias */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {filteredCategorias.map((categoria) => {
            const usage = getCategoriaUsage(categoria.id)
            const canDelete = canDeleteCategoria(categoria.id)

            return (
              <motion.div
                key={categoria.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-6 h-full hover:shadow-lg transition-shadow" 
                      style={{ '--categoria-color': categoria.cor || '#6366f1' } as React.CSSProperties}>
                  {/* Header da categoria */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-semibold shadow-lg categoria-card-icon"
                      >
                        {categoria.icone || '🏷️'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {categoria.nome}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            categoria.tipo === 'receita' 
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                          }`}>
                            {categoria.tipo === 'receita' ? '💰 Receita' : '💸 Despesa'}
                          </span>
                          {categoria.fixa && (
                            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 font-medium">
                              📌 Fixa
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Estatísticas de uso */}
                  <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                    <div className="text-xs text-muted-foreground mb-2">Uso da categoria:</div>
                    <div className="flex justify-between text-sm">
                      <span>Total de registros:</span>
                      <span className="font-medium">{usage.total}</span>
                    </div>
                    {usage.receitas > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Receitas:</span>
                        <span className="font-medium">{usage.receitas}</span>
                      </div>
                    )}
                    {usage.despesas > 0 && (
                      <div className="flex justify-between text-sm text-red-600">
                        <span>Despesas:</span>
                        <span className="font-medium">{usage.despesas}</span>
                      </div>
                    )}
                  </div>

                  {/* Status de exclusão */}
                  <div className={`mb-4 p-2 rounded-md flex items-center gap-2 text-xs ${
                    canDelete 
                      ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                      : 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300'
                  }`}>
                    {canDelete ? (
                      <>
                        <CheckCircle className="h-3 w-3" />
                        Pode ser excluída
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3 w-3" />
                        Em uso - não pode ser excluída
                      </>
                    )}
                  </div>

                  {/* Ações */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(categoria)}
                      className="flex-1"
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Editar
                    </Button>
                    <Button
                      variant={canDelete ? "destructive" : "secondary"}
                      size="sm"
                      onClick={() => canDelete && setShowDeleteConfirm(categoria.id)}
                      disabled={!canDelete}
                      className="flex-1"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Excluir
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {filteredCategorias.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Tag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              Nenhuma categoria encontrada
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm 
                ? 'Tente ajustar sua busca ou filtros.'
                : 'Crie sua primeira categoria para organizar suas finanças.'
              }
            </p>
            {!searchTerm && (
              <Button onClick={() => setShowModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Criar primeira categoria
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Modal de Confirmação de Exclusão */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card rounded-lg p-6 w-full max-w-md shadow-xl"
            >
              <div className="flex items-center gap-3 mb-4 text-destructive">
                <XCircle className="h-6 w-6" />
                <h3 className="text-lg font-semibold">Confirmar Exclusão</h3>
              </div>
              <p className="text-muted-foreground mb-6">
                Tem certeza que deseja excluir esta categoria? Esta ação não pode ser desfeita.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => showDeleteConfirm && handleDelete(showDeleteConfirm)}
                  className="flex-1"
                >
                  Excluir
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de Criação/Edição */}
      <AnimatePresence>
        {showModal && (
          <CategoriaForm
            categoria={editingCategoria}
            onClose={handleCloseModal}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
