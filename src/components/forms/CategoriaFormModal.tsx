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
      icone: categoria.icone,
      cor: categoria.cor,
      fixa: categoria.fixa
    } : {
      tipo: 'despesa',
      fixa: false
    }
  })

  const fixaAtual = watch('fixa')
  const tipoAtual = watch('tipo')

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
      style={{
        '--categoria-color': corSelecionada,
      } as React.CSSProperties}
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
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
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
                  <div className={`w-full p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                    tipoAtual === 'despesa' 
                      ? 'border-red-500 bg-red-50 dark:bg-red-950/20 shadow-md ring-2 ring-red-500/20' 
                      : 'border-gray-200 dark:border-gray-700 bg-background hover:border-gray-300 dark:hover:border-gray-600'
                  }`}>
                    <div className="text-center">
                      <div className="text-3xl mb-2">💸</div>
                      <div className="text-sm font-semibold">Despesa</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Gastos e saídas
                      </div>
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
                  <div className={`w-full p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                    tipoAtual === 'receita' 
                      ? 'border-green-500 bg-green-50 dark:bg-green-950/20 shadow-md ring-2 ring-green-500/20' 
                      : 'border-gray-200 dark:border-gray-700 bg-background hover:border-gray-300 dark:hover:border-gray-600'
                  }`}>
                    <div className="text-center">
                      <div className="text-3xl mb-2">💰</div>
                      <div className="text-sm font-semibold">Receita</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Ganhos e entradas
                      </div>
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
                Ícone
              </label>
              <div className="grid grid-cols-10 gap-2 p-4 border border-input rounded-lg bg-background">
                {ICONES_OPCOES.map((icone) => (
                  <button
                    key={icone}
                    type="button"
                    onClick={() => {
                      setIconeSelecionado(icone)
                      setValue('icone', icone)
                    }}
                    className={`p-2 rounded-lg hover:bg-muted transition-all duration-200 relative ${
                      iconeSelecionado === icone 
                        ? 'bg-primary/10 ring-2 ring-primary scale-110 shadow-md' 
                        : 'hover:scale-105'
                    }`}
                  >
                    <span className="text-lg block">{icone}</span>
                    {iconeSelecionado === icone && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                        <X className="h-2 w-2 text-primary-foreground rotate-45" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                Ícone selecionado: <span className="font-medium">{iconeSelecionado}</span>
              </div>
            </div>

            {/* Cor */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Cor
              </label>
              <div className="grid grid-cols-8 gap-3 p-4 border border-input rounded-lg bg-background">
                {CORES_OPCOES.map((cor) => (
                  <button
                    key={cor}
                    type="button"
                    onClick={() => {
                      setCorSelecionada(cor)
                      setValue('cor', cor)
                    }}
                    className={`w-10 h-10 rounded-full border-2 transition-all duration-200 relative color-select-${CORES_OPCOES.indexOf(cor)} ${
                      corSelecionada === cor 
                        ? 'border-foreground scale-125 shadow-lg ring-4 ring-white dark:ring-gray-800' 
                        : 'border-gray-300 dark:border-gray-600 hover:scale-110 hover:shadow-md'
                    }`}
                    title={`Cor: ${cor}`}
                  >
                    {corSelecionada === cor && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <X className="h-4 w-4 text-white check-icon-shadow rotate-45" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                Cor selecionada: <span 
                  className="color-indicator"
                  data-color={corSelecionada}
                /> 
                <span className="font-medium">{corSelecionada}</span>
              </div>
            </div>

            {/* Categoria Fixa */}
            <div>
              <label className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                fixaAtual 
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20 shadow-md'
                  : 'border-gray-200 dark:border-gray-700 bg-background hover:border-gray-300 dark:hover:border-gray-600'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`p-1 rounded-full transition-colors ${
                    fixaAtual 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400'
                  }`}>
                    {fixaAtual ? (
                      <ToggleRight className="h-5 w-5" />
                    ) : (
                      <ToggleLeft className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold">Categoria Fixa</div>
                    <div className="text-xs text-muted-foreground">
                      {fixaAtual 
                        ? 'Esta categoria sempre aparecerá na lista' 
                        : 'Categoria aparece apenas quando utilizada'
                      }
                    </div>
                  </div>
                </div>
                <div className={`text-sm font-medium ${
                  fixaAtual ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground'
                }`}>
                  {fixaAtual ? 'Ativa' : 'Inativa'}
                </div>
                <input
                  {...register('fixa')}
                  type="checkbox"
                  className="sr-only"
                />
              </label>
            </div>

            {/* Preview */}
            <div className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900/50">
              <div className="text-sm font-semibold mb-3 text-muted-foreground">
                Visualização da Categoria:
              </div>
              <div className="flex items-center justify-center">
                <div 
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold categoria-preview shadow-lg border-2 border-white/20"
                  data-color={corSelecionada}
                >
                  <span className="text-base">{iconeSelecionado}</span>
                  <span>{watch('nome') || 'Nome da categoria'}</span>
                  <div className="text-xs opacity-75 ml-1">
                    ({tipoAtual === 'receita' ? '💰 Receita' : '💸 Despesa'})
                  </div>
                </div>
              </div>
              {fixaAtual && (
                <div className="text-center mt-2">
                  <span className="inline-flex items-center gap-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
                    📌 Categoria Fixa
                  </span>
                </div>
              )}
            </div>

            {/* Botões */}
            <div className="flex gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1 h-12"
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 h-12 font-semibold text-white"
                disabled={isSubmitting}
                data-color={corSelecionada}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Salvando...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span>{iconeSelecionado}</span>
                    {categoria ? 'Atualizar Categoria' : 'Criar Categoria'}
                  </div>
                )}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  )
}
