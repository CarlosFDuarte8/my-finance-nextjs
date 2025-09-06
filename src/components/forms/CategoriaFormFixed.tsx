'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Tag, Palette, Type, ToggleLeft, ToggleRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useFinanceStore } from '@/store/finance-store'
import type { Categoria } from '@/types/finance'

const categoriaSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório').max(50, 'Máximo 50 caracteres'),
  tipo: z.enum(['receita', 'despesa']),
  icone: z.string().optional(),
  cor: z.string().optional(),
  fixa: z.boolean()
})

type CategoriaFormData = z.infer<typeof categoriaSchema>

interface CategoriaFormProps {
  categoria?: Categoria
  onClose: () => void
  onSave?: () => void
}

// Opções de ícones disponíveis
const ICONES_OPCOES = [
  '💰', '💵', '💳', '🏦', '📈', '💼', '🎯', '💲', '📊', '💎',
  '🏠', '🚗', '🍽️', '🏥', '🎭', '📚', '🛒', '⚡', '💡', '📱',
  '✈️', '🎮', '👕', '🎵', '🏋️', '💊', '🚌', '🛵', '🍕', '☕',
  '🧾', '📋', '💻', '🎨', '🔧', '📐', '🎪', '🎊', '🎁', '🌟'
]

// Opções de cores disponíveis
const CORES_OPCOES = [
  '#ef4444', // red-500
  '#f97316', // orange-500
  '#f59e0b', // amber-500
  '#eab308', // yellow-500
  '#84cc16', // lime-500
  '#22c55e', // green-500
  '#10b981', // emerald-500
  '#06b6d4', // cyan-500
  '#0ea5e9', // sky-500
  '#3b82f6', // blue-500
  '#6366f1', // indigo-500
  '#8b5cf6', // violet-500
  '#a855f7', // purple-500
  '#d946ef', // fuchsia-500
  '#ec4899', // pink-500
  '#f43f5e', // rose-500
]

export function CategoriaForm({ categoria, onClose, onSave }: CategoriaFormProps) {
  const { criarCategoria, atualizarCategoria } = useFinanceStore()
  const [iconeSelecionado, setIconeSelecionado] = useState(categoria?.icone || '🏷️')
  const [corSelecionada, setCorSelecionada] = useState(categoria?.cor || '#6366f1')

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<CategoriaFormData>({
    resolver: zodResolver(categoriaSchema),
    defaultValues: categoria ? {
      nome: categoria.nome,
      tipo: categoria.tipo,
      icone: categoria.icone || '🏷️',
      cor: categoria.cor || '#6366f1',
      fixa: categoria.fixa
    } : {
      tipo: 'despesa',
      icone: '🏷️',
      cor: '#6366f1',
      fixa: false
    }
  })

  const fixaAtual = watch('fixa')

  const handleIconeClick = (icone: string) => {
    setIconeSelecionado(icone)
    setValue('icone', icone)
  }

  const handleCorClick = (cor: string) => {
    setCorSelecionada(cor)
    setValue('cor', cor)
  }

  const onSubmit = async (data: CategoriaFormData) => {
    try {
      const categoriaData = {
        ...data,
        icone: iconeSelecionado,
        cor: corSelecionada
      }

      if (categoria) {
        await atualizarCategoria(categoria.id, categoriaData)
      } else {
        await criarCategoria(categoriaData)
      }

      onSave?.()
      onClose()
    } catch (error) {
      console.error('Erro ao salvar categoria:', error)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Tag className="h-6 w-6" />
              {categoria ? 'Editar Categoria' : 'Nova Categoria'}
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
            {/* Nome da Categoria */}
            <div>
              <label className="block text-sm font-medium mb-2">
                <Type className="inline h-4 w-4 mr-1" />
                Nome da Categoria
              </label>
              <input
                {...register('nome')}
                type="text"
                className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Ex: Cartão de Crédito"
              />
              {errors.nome && (
                <p className="text-sm text-destructive mt-1">
                  {errors.nome.message}
                </p>
              )}
            </div>

            {/* Tipo */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Tipo
              </label>
              <div className="flex gap-3">
                <label className="flex-1">
                  <input
                    {...register('tipo')}
                    type="radio"
                    value="despesa"
                    className="sr-only peer"
                  />
                  <div className="w-full p-3 border border-input rounded-md bg-background peer-checked:border-primary peer-checked:bg-primary/5 cursor-pointer hover:bg-muted/50 transition-colors">
                    <div className="text-center">
                      <div className="text-2xl mb-1">💸</div>
                      <div className="text-sm font-medium">Despesa</div>
                    </div>
                  </div>
                </label>
                <label className="flex-1">
                  <input
                    {...register('tipo')}
                    type="radio"
                    value="receita"
                    className="sr-only peer"
                  />
                  <div className="w-full p-3 border border-input rounded-md bg-background peer-checked:border-primary peer-checked:bg-primary/5 cursor-pointer hover:bg-muted/50 transition-colors">
                    <div className="text-center">
                      <div className="text-2xl mb-1">💰</div>
                      <div className="text-sm font-medium">Receita</div>
                    </div>
                  </div>
                </label>
              </div>
              {errors.tipo && (
                <p className="text-sm text-destructive mt-1">
                  {errors.tipo.message}
                </p>
              )}
            </div>

            {/* Ícone */}
            <div>
              <label className="block text-sm font-medium mb-2">
                <Palette className="inline h-4 w-4 mr-1" />
                Ícone Selecionado: {iconeSelecionado}
              </label>
              <div className="grid grid-cols-10 gap-2 p-3 border border-input rounded-md bg-background max-h-32 overflow-y-auto">
                {ICONES_OPCOES.map((icone) => (
                  <button
                    key={icone}
                    type="button"
                    onClick={() => handleIconeClick(icone)}
                    className={`p-2 rounded-md hover:bg-muted transition-colors ${
                      iconeSelecionado === icone ? 'bg-primary text-primary-foreground ring-2 ring-primary' : 'hover:bg-muted'
                    }`}
                  >
                    <span className="text-lg">{icone}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Cor */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Cor Selecionada: 
                <span 
                  className={`inline-block w-4 h-4 rounded-full border ml-2 color-btn-${CORES_OPCOES.indexOf(corSelecionada)}`}
                ></span> 
                {corSelecionada}
              </label>
              <div className="grid grid-cols-8 gap-3 p-3 border border-input rounded-md bg-background">
                {CORES_OPCOES.map((cor, index) => (
                  <button
                    key={cor}
                    type="button"
                    onClick={() => handleCorClick(cor)}
                    className={`w-10 h-10 rounded-full border-2 transition-all hover:scale-110 color-btn-${index} ${
                      corSelecionada === cor 
                        ? 'border-foreground scale-110 ring-2 ring-offset-2 ring-primary' 
                        : 'border-border hover:border-muted-foreground'
                    }`}
                    title={cor}
                  />
                ))}
              </div>
            </div>

            {/* Categoria Fixa */}
            <div>
              <label className="flex items-center justify-between p-3 border border-input rounded-md bg-background cursor-pointer hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-2">
                  {fixaAtual ? (
                    <ToggleRight className="h-5 w-5 text-primary" />
                  ) : (
                    <ToggleLeft className="h-5 w-5 text-muted-foreground" />
                  )}
                  <div>
                    <div className="font-medium">Categoria Fixa</div>
                    <div className="text-xs text-muted-foreground">
                      Categorias fixas aparecem sempre na lista
                    </div>
                  </div>
                </div>
                <input
                  {...register('fixa')}
                  type="checkbox"
                  className="sr-only"
                />
              </label>
            </div>

            {/* Preview */}
            <div className="p-4 border border-dashed border-border rounded-md bg-muted/50">
              <div className="text-sm font-medium mb-2">Preview:</div>
              <div 
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium text-white shadow-sm color-btn-${CORES_OPCOES.indexOf(corSelecionada)}`}
              >
                <span className="text-base">{iconeSelecionado}</span>
                <span>{watch('nome') || 'Nome da categoria'}</span>
              </div>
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
                {isSubmitting ? 'Salvando...' : (categoria ? 'Atualizar' : 'Criar')}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  )
}
