import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@apollo/client/react'
import {
  ChevronRight,
  CircleArrowDown,
  CircleArrowUp,
  Plus,
  Wallet,
} from 'lucide-react'
import { Page } from '@/components/Page'
import { CategoryIcon, CategoryTag } from '@/components/CategoryBadge'
import { Card } from '@/components/ui/card'
import { LIST_TRANSACTIONS } from '@/lib/graphql/queries/Transaction'
import { LIST_CATEGORIES } from '@/lib/graphql/queries/Category'
import { getCategoryStats } from '@/lib/categories'
import {
  currentMonthKey,
  formatCurrency,
  formatDate,
  monthKey,
  pluralize,
} from '@/lib/utils'
import type { Category, Transaction } from '@/types'
import { TransactionDialog } from '../Transactions/components/TransactionDialog'

const RECENT_LIMIT = 5
const CATEGORIES_LIMIT = 5

export function Dashboard() {
  const [openDialog, setOpenDialog] = useState(false)

  const { data, loading } = useQuery<{ listTransactions: Transaction[] }>(
    LIST_TRANSACTIONS
  )
  const { data: categoriesData } = useQuery<{ listCategories: Category[] }>(
    LIST_CATEGORIES
  )

  const transactions = data?.listTransactions ?? []
  const categories = categoriesData?.listCategories ?? []

  const summary = useMemo(() => {
    const month = currentMonthKey()
    let balance = 0
    let monthIncome = 0
    let monthExpense = 0
    for (const t of transactions) {
      const signed = t.type === 'income' ? t.amount : -t.amount
      balance += signed
      if (monthKey(t.date) === month) {
        if (t.type === 'income') monthIncome += t.amount
        else monthExpense += t.amount
      }
    }
    return { balance, monthIncome, monthExpense }
  }, [transactions])

  // as listagens já vêm ordenadas da mais recente para a mais antiga
  const recent = transactions.slice(0, RECENT_LIMIT)

  const topCategories = useMemo(() => {
    const stats = getCategoryStats(transactions)
    return categories
      .map((category) => ({
        category,
        ...(stats.get(category.id) ?? { count: 0, total: 0 }),
      }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, CATEGORIES_LIMIT)
  }, [transactions, categories])

  return (
    <Page>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <SummaryCard
          icon={<Wallet className="size-5 text-purple-base" />}
          label="Saldo total"
          value={formatCurrency(summary.balance)}
        />
        <SummaryCard
          icon={<CircleArrowUp className="size-5 text-green-base" />}
          label="Receitas do mês"
          value={formatCurrency(summary.monthIncome)}
        />
        <SummaryCard
          icon={<CircleArrowDown className="size-5 text-red-base" />}
          label="Despesas do mês"
          value={formatCurrency(summary.monthExpense)}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Transações recentes" linkTo="/transacoes" linkLabel="Ver todas" />

          {loading && (
            <div className="space-y-2 p-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={`recent-skeleton-${i}`} className="h-12 animate-pulse rounded-lg bg-gray-100" />
              ))}
            </div>
          )}

          {!loading && recent.length === 0 && (
            <p className="px-6 py-10 text-center text-gray-500">
              Nenhuma transação registrada ainda.
            </p>
          )}

          {!loading &&
            recent.map((transaction) => (
              <div
                key={transaction.id}
                className="grid grid-cols-[1fr_auto] items-center gap-4 border-b px-6 py-4 sm:grid-cols-[1fr_9rem_9rem]"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <CategoryIcon category={transaction.category} />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-800">
                      {transaction.description}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatDate(transaction.date)}
                    </p>
                  </div>
                </div>
                <div className="hidden justify-center sm:flex">
                  <CategoryTag category={transaction.category} />
                </div>
                <div className="flex items-center justify-end gap-2 whitespace-nowrap text-sm font-semibold text-gray-800">
                  {transaction.type === 'income' ? '+ ' : '- '}
                  {formatCurrency(transaction.amount)}
                  {transaction.type === 'income' ? (
                    <CircleArrowUp className="size-4 text-green-base" />
                  ) : (
                    <CircleArrowDown className="size-4 text-red-base" />
                  )}
                </div>
              </div>
            ))}

          <button
            type="button"
            onClick={() => setOpenDialog(true)}
            className="flex w-full items-center justify-center gap-2 py-5 text-sm font-medium text-brand-base hover:text-brand-dark"
          >
            <Plus className="size-4" />
            Nova transação
          </button>
        </Card>

        <Card>
          <CardHeader title="Categorias" linkTo="/categorias" linkLabel="Gerenciar" />
          <div className="space-y-5 p-6">
            {topCategories.length === 0 && (
              <p className="text-center text-sm text-gray-500">
                Nenhuma categoria com transações ainda.
              </p>
            )}
            {topCategories.map(({ category, count, total }) => (
              <div
                key={category.id}
                className="grid grid-cols-[1fr_auto_6rem] items-center gap-3"
              >
                <div className="min-w-0">
                  <CategoryTag category={category} />
                </div>
                <span className="text-sm text-gray-600">
                  {pluralize(count, 'item', 'itens')}
                </span>
                <span className="text-right text-sm font-semibold text-gray-800">
                  {formatCurrency(total)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <TransactionDialog open={openDialog} onOpenChange={setOpenDialog} />
    </Page>
  )
}

interface SummaryCardProps {
  icon: React.ReactNode
  label: string
  value: string
}

function SummaryCard({ icon, label, value }: SummaryCardProps) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-3">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {label}
        </span>
      </div>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </Card>
  )
}

interface CardHeaderProps {
  title: string
  linkTo: string
  linkLabel: string
}

function CardHeader({ title, linkTo, linkLabel }: CardHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b px-6 py-5">
      <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {title}
      </span>
      <Link
        to={linkTo}
        className="flex items-center gap-1 text-sm font-medium text-brand-base hover:underline"
      >
        {linkLabel}
        <ChevronRight className="size-4" />
      </Link>
    </div>
  )
}
