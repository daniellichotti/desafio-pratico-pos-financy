import { useEffect, useState } from 'react'
import { useMutation, useQuery } from '@apollo/client/react'
import { CircleArrowDown, CircleArrowUp } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  CREATE_TRANSACTION,
  UPDATE_TRANSACTION,
} from '@/lib/graphql/mutations/Transaction'
import { LIST_CATEGORIES } from '@/lib/graphql/queries/Category'
import { LIST_TRANSACTIONS } from '@/lib/graphql/queries/Transaction'
import {
  cn,
  formatAmountInput,
  fromDateInput,
  getErrorMessage,
  parseAmountInput,
  toDateInput,
} from '@/lib/utils'
import type { Category, Transaction, TransactionInput, TransactionType } from '@/types'

interface TransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** quando informado, o dialog edita a transação */
  transaction?: Transaction | null
}

type FormErrors = Partial<Record<'description' | 'date' | 'amount' | 'category', string>>

function today() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function TransactionDialog({
  open,
  onOpenChange,
  transaction,
}: TransactionDialogProps) {
  const isEditing = !!transaction
  const [type, setType] = useState<TransactionType>('expense')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState('')
  const [amount, setAmount] = useState(0)
  const [categoryId, setCategoryId] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})

  const { data: categoriesData } = useQuery<{ listCategories: Category[] }>(
    LIST_CATEGORIES
  )
  const categories = categoriesData?.listCategories ?? []

  const mutationOptions = {
    refetchQueries: [LIST_TRANSACTIONS, LIST_CATEGORIES],
    awaitRefetchQueries: true,
  }
  const [createTransaction, { loading: creating }] = useMutation(
    CREATE_TRANSACTION,
    mutationOptions
  )
  const [updateTransaction, { loading: updating }] = useMutation(
    UPDATE_TRANSACTION,
    mutationOptions
  )
  const loading = creating || updating

  // preenche o formulário sempre que o dialog abre
  useEffect(() => {
    if (!open) return
    setType(transaction?.type ?? 'expense')
    setDescription(transaction?.description ?? '')
    setDate(transaction ? toDateInput(transaction.date) : today())
    setAmount(transaction?.amount ?? 0)
    setCategoryId(transaction?.categoryId ?? '')
    setErrors({})
  }, [open, transaction])

  const validate = () => {
    const newErrors: FormErrors = {}
    if (!description.trim()) newErrors.description = 'Informe a descrição'
    if (!date) newErrors.date = 'Informe a data'
    if (amount <= 0) newErrors.amount = 'Informe um valor maior que zero'
    if (!categoryId) newErrors.category = 'Selecione uma categoria'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const data: TransactionInput = {
      description: description.trim(),
      amount,
      type,
      date: fromDateInput(date),
      categoryId,
    }

    try {
      if (isEditing) {
        await updateTransaction({ variables: { id: transaction.id, data } })
        toast.success('Transação atualizada com sucesso!')
      } else {
        await createTransaction({ variables: { data } })
        toast.success('Transação criada com sucesso!')
      }
      onOpenChange(false)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao salvar a transação!'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar transação' : 'Nova transação'}</DialogTitle>
          <DialogDescription>Registre sua despesa ou receita</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-gray-200 p-2">
            <TypeOption
              selected={type === 'expense'}
              onClick={() => setType('expense')}
              icon={<CircleArrowDown className="size-4 text-red-base" />}
              label="Despesa"
              selectedClassName="border-red-base"
            />
            <TypeOption
              selected={type === 'income'}
              onClick={() => setType('income')}
              icon={<CircleArrowUp className="size-4 text-green-base" />}
              label="Receita"
              selectedClassName="border-green-base"
            />
          </div>

          <FormField label="Descrição" htmlFor="description" error={errors.description}>
            <Input
              id="description"
              placeholder="Ex. Almoço no restaurante"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={!!errors.description}
              disabled={loading}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Data" htmlFor="date" error={errors.date}>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                error={!!errors.date}
                disabled={loading}
              />
            </FormField>
            <FormField label="Valor" htmlFor="amount" error={errors.amount}>
              <Input
                id="amount"
                inputMode="numeric"
                prefix="R$"
                placeholder="0,00"
                value={formatAmountInput(amount)}
                onChange={(e) => setAmount(parseAmountInput(e.target.value))}
                error={!!errors.amount}
                disabled={loading}
              />
            </FormField>
          </div>

          <FormField
            label="Categoria"
            error={errors.category}
            helper={
              categories.length === 0
                ? 'Crie uma categoria na página Categorias para continuar'
                : undefined
            }
          >
            <Select
              value={categoryId}
              onValueChange={setCategoryId}
              disabled={loading || categories.length === 0}
            >
              <SelectTrigger className={cn(errors.category && 'border-danger')}>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <Button type="submit" className="w-full" disabled={loading}>
            Salvar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface TypeOptionProps {
  selected: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  selectedClassName: string
}

function TypeOption({ selected, onClick, icon, label, selectedClassName }: TypeOptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'flex h-10 items-center justify-center gap-2 rounded-lg border border-transparent text-sm text-gray-600 transition-colors',
        selected && ['bg-gray-100 font-medium text-gray-800', selectedClassName]
      )}
    >
      {icon}
      {label}
    </button>
  )
}
