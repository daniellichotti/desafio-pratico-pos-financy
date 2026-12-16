import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@apollo/client/react'
import {
  ChevronLeft,
  ChevronRight,
  CircleArrowDown,
  CircleArrowUp,
  Plus,
  Search,
  SquarePen,
  Trash,
} from 'lucide-react'
import { toast } from 'sonner'
import { Page, PageHeader } from '@/components/Page'
import { CategoryIcon, CategoryTag } from '@/components/CategoryBadge'
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/ui/form-field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LIST_TRANSACTIONS } from '@/lib/graphql/queries/Transaction'
import { LIST_CATEGORIES } from '@/lib/graphql/queries/Category'
import { DELETE_TRANSACTION } from '@/lib/graphql/mutations/Transaction'
import {
  cn,
  formatCurrency,
  formatDate,
  formatMonthKey,
  getErrorMessage,
  monthKey,
} from '@/lib/utils'
import type { Category, Transaction } from '@/types'
import { TransactionDialog } from './components/TransactionDialog'

const PAGE_SIZE = 10
const ALL = 'all'

export function Transactions() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState(ALL)
  const [categoryId, setCategoryId] = useState(ALL)
  const [period, setPeriod] = useState(ALL)
  const [page, setPage] = useState(1)

  const [openDialog, setOpenDialog] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [deleting, setDeleting] = useState<Transaction | null>(null)

  const { data, loading } = useQuery<{ listTransactions: Transaction[] }>(
    LIST_TRANSACTIONS
  )
  const { data: categoriesData } = useQuery<{ listCategories: Category[] }>(
    LIST_CATEGORIES
  )
  const [deleteTransaction, { loading: deletingLoading }] = useMutation(
    DELETE_TRANSACTION,
    {
      refetchQueries: [LIST_TRANSACTIONS, LIST_CATEGORIES],
      awaitRefetchQueries: true,
    }
  )

  const transactions = data?.listTransactions ?? []
  const categories = categoriesData?.listCategories ?? []

  // meses que possuem transações, do mais recente para o mais antigo
  const periods = useMemo(
    () =>
      Array.from(new Set(transactions.map((t) => monthKey(t.date)))).sort(
        (a, b) => b.localeCompare(a)
      ),
    [transactions]
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return transactions.filter(
      (t) =>
        (!term || t.description.toLowerCase().includes(term)) &&
        (type === ALL || t.type === type) &&
        (categoryId === ALL || t.categoryId === categoryId) &&
        (period === ALL || monthKey(t.date) === period)
    )
  }, [transactions, search, type, categoryId, period])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )
  const firstItem = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const lastItem = (currentPage - 1) * PAGE_SIZE + pageItems.length

  // qualquer mudança de filtro volta para a primeira página
  const withPageReset =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setPage(1)
    }

  const handleNew = () => {
    setEditing(null)
    setOpenDialog(true)
  }

  const handleEdit = (transaction: Transaction) => {
    setEditing(transaction)
    setOpenDialog(true)
  }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      await deleteTransaction({ variables: { id: deleting.id } })
      toast.success('Transação excluída com sucesso!')
      setDeleting(null)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao excluir a transação!'))
    }
  }

  return (
    <Page>
      <PageHeader
        title="Transações"
        description="Gerencie todas as suas transações financeiras"
        action={
          <Button size="sm" onClick={handleNew}>
            <Plus />
            Nova transação
          </Button>
        }
      />

      <Card className="mb-8 grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <FormField label="Buscar" htmlFor="search">
          <Input
            id="search"
            icon={Search}
            placeholder="Buscar por descrição"
            value={search}
            onChange={(e) => withPageReset(setSearch)(e.target.value)}
          />
        </FormField>

        <FormField label="Tipo">
          <Select value={type} onValueChange={withPageReset(setType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Todos</SelectItem>
              <SelectItem value="income">Entrada</SelectItem>
              <SelectItem value="expense">Saída</SelectItem>
            </SelectContent>
          </Select>
        </FormField>

        <FormField label="Categoria">
          <Select value={categoryId} onValueChange={withPageReset(setCategoryId)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Todas</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField label="Período">
          <Select value={period} onValueChange={withPageReset(setPeriod)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Todos os períodos</SelectItem>
              {periods.map((key) => (
                <SelectItem key={key} value={key}>
                  {formatMonthKey(key)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b text-xs font-medium uppercase tracking-wide text-gray-500">
                <th className="px-6 py-5 font-medium">Descrição</th>
                <th className="px-6 py-5 text-center font-medium">Data</th>
                <th className="px-6 py-5 text-center font-medium">Categoria</th>
                <th className="px-6 py-5 text-center font-medium">Tipo</th>
                <th className="px-6 py-5 text-right font-medium">Valor</th>
                <th className="px-6 py-5 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={`skeleton-${i}`} className="border-b last:border-0">
                    <td colSpan={6} className="px-6 py-4">
                      <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
                    </td>
                  </tr>
                ))}

              {!loading && pageItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    {transactions.length === 0
                      ? 'Nenhuma transação cadastrada ainda.'
                      : 'Nenhuma transação encontrada para os filtros selecionados.'}
                  </td>
                </tr>
              )}

              {!loading &&
                pageItems.map((transaction) => (
                  <tr key={transaction.id} className="border-b last:border-0">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <CategoryIcon category={transaction.category} />
                        <span className="font-medium text-gray-800">
                          {transaction.description}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">
                      {formatDate(transaction.date)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <CategoryTag category={transaction.category} />
                    </td>
                    <td className="px-6 py-4">
                      <TypeLabel type={transaction.type} />
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-semibold text-gray-800">
                      {transaction.type === 'income' ? '+ ' : '- '}
                      {formatCurrency(transaction.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="danger"
                          size="icon"
                          aria-label="Excluir transação"
                          onClick={() => setDeleting(transaction)}
                        >
                          <Trash />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          aria-label="Editar transação"
                          onClick={() => handleEdit(transaction)}
                        >
                          <SquarePen />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t px-6 py-5">
          <span className="text-sm text-gray-600">
            {firstItem} a {lastItem} | {filtered.length}{' '}
            {filtered.length === 1 ? 'resultado' : 'resultados'}
          </span>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onChange={setPage}
          />
        </div>
      </Card>

      <TransactionDialog
        open={openDialog}
        onOpenChange={setOpenDialog}
        transaction={editing}
      />

      <ConfirmDeleteDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir transação"
        description={`Tem certeza que deseja excluir "${deleting?.description ?? ''}"? Essa ação não pode ser desfeita.`}
        loading={deletingLoading}
        onConfirm={handleDelete}
      />
    </Page>
  )
}

function TypeLabel({ type }: { type: Transaction['type'] }) {
  const isIncome = type === 'income'
  const Icon = isIncome ? CircleArrowUp : CircleArrowDown
  return (
    <span
      className={cn(
        'flex items-center justify-center gap-1.5 text-sm font-medium',
        isIncome ? 'text-green-dark' : 'text-red-dark'
      )}
    >
      <Icon className="size-4" />
      {isIncome ? 'Entrada' : 'Saída'}
    </span>
  )
}

interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

function Pagination({ page, totalPages, onChange }: PaginationProps) {
  const pageButton =
    'flex size-8 items-center justify-center rounded-lg border border-gray-300 bg-white text-sm text-gray-700 transition-colors hover:bg-gray-200 disabled:pointer-events-none disabled:opacity-50'

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={pageButton}
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Página anterior"
      >
        <ChevronLeft className="size-4" />
      </button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
          className={cn(
            pageButton,
            n === page && 'border-brand-base bg-brand-base text-white hover:bg-brand-dark'
          )}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        className={pageButton}
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Próxima página"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  )
}
