'use client'

import { useState } from 'react'
import { X, Check, AlertCircle, Clock, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { StatusReceita, StatusDespesa } from '@/types/finance'

interface StatusSelectorProps {
  type: 'receita' | 'despesa'
  currentStatus: StatusReceita | StatusDespesa
  onStatusChange: (newStatus: StatusReceita | StatusDespesa) => Promise<void>
  onClose: () => void
}

const receitaStatusOptions = [
  {
    value: 'a-receber' as StatusReceita,
    label: 'A Receber',
    description: 'Receita ainda não foi recebida',
    icon: Clock,
    color: 'text-pending'
  },
  {
    value: 'recebido' as StatusReceita,
    label: 'Recebido',
    description: 'Receita já foi recebida',
    icon: Check,
    color: 'text-positive'
  },
  {
    value: 'atrasado' as StatusReceita,
    label: 'Atrasado',
    description: 'Receita está em atraso',
    icon: AlertCircle,
    color: 'text-negative'
  }
]

const despesaStatusOptions = [
  {
    value: 'a-vencer' as StatusDespesa,
    label: 'A Vencer',
    description: 'Despesa ainda não venceu',
    icon: Calendar,
    color: 'text-pending'
  },
  {
    value: 'vencido' as StatusDespesa,
    label: 'Vencido',
    description: 'Despesa está vencida',
    icon: AlertCircle,
    color: 'text-negative'
  },
  {
    value: 'pago' as StatusDespesa,
    label: 'Pago',
    description: 'Despesa foi paga',
    icon: Check,
    color: 'text-positive'
  },
  {
    value: 'cancelado' as StatusDespesa,
    label: 'Cancelado',
    description: 'Despesa foi cancelada',
    icon: X,
    color: 'text-muted-foreground'
  }
]

export function StatusSelector({ type, currentStatus, onStatusChange, onClose }: StatusSelectorProps) {
  const [isLoading, setIsLoading] = useState(false)

  const options = type === 'receita' ? receitaStatusOptions : despesaStatusOptions

  const handleStatusChange = async (newStatus: StatusReceita | StatusDespesa) => {
    if (newStatus === currentStatus) {
      onClose()
      return
    }

    setIsLoading(true)
    try {
      await onStatusChange(newStatus)
      onClose()
    } catch (error) {
      console.error('Erro ao alterar status:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            Alterar Status da {type === 'receita' ? 'Receita' : 'Despesa'}
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Selecione o novo status para esta {type === 'receita' ? 'receita' : 'despesa'}:
          </p>
          
          <div className="space-y-2">
            {options.map((option) => {
              const Icon = option.icon
              const isSelected = option.value === currentStatus
              
              return (
                <button
                  key={option.value}
                  onClick={() => handleStatusChange(option.value)}
                  disabled={isLoading}
                  className={`w-full p-3 rounded-lg border text-left transition-all hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed ${
                    isSelected
                      ? 'border-primary bg-primary/10 ring-1 ring-primary/20'
                      : 'border-border hover:border-muted-foreground/20'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`h-5 w-5 mt-0.5 ${option.color} ${isSelected ? 'opacity-100' : 'opacity-70'}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-medium ${isSelected ? 'text-primary' : ''}`}>
                          {option.label}
                        </span>
                        {isSelected && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">
                            Atual
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {option.description}
                      </p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            Cancelar
          </Button>
        </div>
      </Card>
    </div>
  )
}
