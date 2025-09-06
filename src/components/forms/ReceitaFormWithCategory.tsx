'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Upload, Calendar, DollarSign, Tag, FileText, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatCurrency, formatDateForInput } from '@/utils/formatters'
import { useFinanceStore } from '@/store/finance-store'
import { CategoriaForm } from './CategoriaFormModal'
import type { Receita, CreateReceitaData } from '@/types/finance'

const receitaSchema = z.object({
  descricao: z.string().min(1, 'Descrição é obrigatória').max(100, 'Máximo 100 caracteres'),
  valor: z.number().min(0.01, 'Valor deve ser maior que zero'),
  categoriaId: z.string().min(1, 'Categoria é obrigatória'),
  dataVencimento: z.string().min(1, 'Data de vencimento é obrigatória'),
  observacoes: z.string().max(500, 'Máximo 500 caracteres').optional()
})

type ReceitaFormData = z.infer<typeof receitaSchema>

interface ReceitaFormProps {
  receita?: Receita
  onClose: () => void
  onSave: (receita: CreateReceitaData | Receita) => void
}

export function ReceitaForm({ receita, onClose, onSave }: ReceitaFormProps) {
  const { categorias, competenciaAtiva } = useFinanceStore()
  const [arquivos, setArquivos] = useState<File[]>([])
  const [valorDisplay, setValorDisplay] = useState(
    receita ? formatCurrency(receita.valor) : ''
  )
  const [showCategoriaModal, setShowCategoriaModal] = useState(false)

  const categoriasReceita = categorias.filter(c => c.tipo === 'receita')

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<ReceitaFormData>({
    resolver: zodResolver(receitaSchema),
    defaultValues: receita ? {
      descricao: receita.descricao,
      valor: receita.valor,
      categoriaId: receita.categoriaId,
      dataVencimento: formatDateForInput(receita.dataPrevistaRecebimento),
      observacoes: ''
    } : {
      dataVencimento: formatDateForInput(new Date()),
      observacoes: ''
    }
  })

  const handleValorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '')
    const numericValue = parseInt(rawValue) / 100
    
    setValorDisplay(formatCurrency(numericValue))
    setValue('valor', numericValue)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const validFiles = files.filter(file => {
      const isValidType = file.type.includes('pdf') || 
                         file.type.includes('image') ||
                         file.type.includes('jpeg') ||
                         file.type.includes('png')
      const isValidSize = file.size <= 10 * 1024 * 1024 // 10MB
      return isValidType && isValidSize
    })
    setArquivos(prev => [...prev, ...validFiles])
  }

  const removeArquivo = (index: number) => {
    setArquivos(prev => prev.filter((_, i) => i !== index))
  }

  const handleCategoriaCreated = () => {
    setShowCategoriaModal(false)
    // O store será atualizado automaticamente, forçando re-render
  }

  const onSubmit = async (data: ReceitaFormData) => {
    try {
      if (receita) {
        // Para edição, criar uma nova receita com os dados atualizados
        const receitaAtualizada: Receita = {
          ...receita,
          descricao: data.descricao,
          valor: data.valor,
          categoriaId: data.categoriaId,
          dataPrevistaRecebimento: data.dataVencimento,
          updatedAt: new Date().toISOString()
        }
        onSave(receitaAtualizada)
      } else {
        // Para criação, usar CreateReceitaData
        const novaReceita: CreateReceitaData = {
          descricao: data.descricao,
          valor: data.valor,
          categoriaId: data.categoriaId,
          competenciaId: competenciaAtiva!.id,
          dataPrevistaRecebimento: data.dataVencimento,
          anexos: arquivos.length > 0 ? arquivos : undefined
        }
        onSave(novaReceita)
      }
    } catch (error) {
      console.error('Erro ao salvar receita:', error)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-card/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {receita ? 'Editar Receita' : 'Nova Receita'}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Descrição */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  <FileText className="inline h-4 w-4 mr-1" />
                  Descrição
                </label>
                <input
                  {...register('descricao')}
                  type="text"
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  placeholder="Descrição da receita"
                />
                {errors.descricao && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.descricao.message}
                  </p>
                )}
              </div>

              {/* Valor */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  <DollarSign className="inline h-4 w-4 mr-1" />
                  Valor
                </label>
                <input
                  type="text"
                  value={valorDisplay}
                  onChange={handleValorChange}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  placeholder="R$ 0,00"
                />
                {errors.valor && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.valor.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Categoria */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium">
                      <Tag className="inline h-4 w-4 mr-1" />
                      Categoria
                    </label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowCategoriaModal(true)}
                      className="h-6 px-2 text-xs"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Nova
                    </Button>
                  </div>
                  <select
                    {...register('categoriaId')}
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  >
                    <option value="">Selecione uma categoria</option>
                    {categoriasReceita.map(categoria => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.icone ? `${categoria.icone} ` : ''}
                        {categoria.nome}
                      </option>
                    ))}
                  </select>
                  {errors.categoriaId && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.categoriaId.message}
                    </p>
                  )}
                </div>

                {/* Data de Vencimento */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    <Calendar className="inline h-4 w-4 mr-1" />
                    Data Prevista
                  </label>
                  <input
                    {...register('dataVencimento')}
                    type="date"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  />
                  {errors.dataVencimento && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.dataVencimento.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Observações */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Observações (opcional)
                </label>
                <textarea
                  {...register('observacoes')}
                  rows={3}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background resize-none"
                  placeholder="Observações sobre a receita"
                />
                {errors.observacoes && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.observacoes.message}
                  </p>
                )}
              </div>

              {/* Upload de Arquivos */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  <Upload className="inline h-4 w-4 mr-1" />
                  Comprovantes (opcional)
                </label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  title="Selecione os arquivos para upload"
                  className="w-full px-3 py-2 border border-input rounded-md bg-background file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  PDF, JPG ou PNG até 10MB cada
                </p>

                {/* Lista de arquivos */}
                {arquivos.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {arquivos.map((arquivo, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-muted rounded-md"
                      >
                        <span className="text-sm truncate">{arquivo.name}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeArquivo(index)}
                          className="h-6 w-6 p-0"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Botões */}
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Salvando...' : (receita ? 'Atualizar' : 'Salvar')}
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      </motion.div>

      {/* Modal de Nova Categoria */}
      {showCategoriaModal && (
        <CategoriaForm
          onClose={() => setShowCategoriaModal(false)}
          onSave={handleCategoriaCreated}
        />
      )}
    </>
  )
}
