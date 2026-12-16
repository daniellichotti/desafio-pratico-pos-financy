import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@apollo/client/react'
import { ArrowUpDown, Plus, SquarePen, Tag as TagIcon, Trash } from 'lucide-react'
import { toast } from 'sonner'
import { Page, PageHeader } from '@/components/Page'
import { CategoryIcon, CategoryTag } from '@/components/CategoryBadge'
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { LIST_CATEGORIES } from '@/lib/graphql/queries/Category'
import { LIST_TRANSACTIONS } from '@/lib/graphql/queries/Transaction'
import { DELETE_CATEGORY } from '@/lib/graphql/mutations/Category'
import {
  getCategoryColor,
  getCategoryIcon,
  getCategoryStats,
} from '@/lib/categories'
import { cn, getErrorMessage, pluralize } from '@/lib/utils'
import type { Category, Transaction } from '@/types'
import { CategoryDialog } from './components/CategoryDialog'

export function Categories() {
  const [openDialog, setOpenDialog] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)

  const { data, loading } = useQuery<{ listCategories: Category[] }>(
    LIST_CATEGORIES
  )
  const { data: transactionsData } = useQuery<{
    listTransactions: Transaction[]
  }>(LIST_TRANSACTIONS)
  const [deleteCategory, { loading: deletingLoading }] = useMutation(
    DELETE_CATEGORY,
    {
      refetchQueries: [LIST_CATEGORIES, LIST_TRANSACTIONS],
      awaitRefetchQueries: true,
    }
  )

  const categories = data?.listCategories ?? []
  const transactions = transactionsData?.listTransactions ?? []
  const stats = useMemo(() => getCategoryStats(transactions), [transactions])

  const mostUsed = useMemo(() => {
    let best: Category | null = null
    let bestCount = 0
    for (const category of categories) {
      const count = stats.get(category.id)?.count ?? 0
      if (count > bestCount) {
        best = category
        bestCount = count
      }
    }
    return best
  }, [categories, stats])

  const MostUsedIcon = getCategoryIcon(mostUsed?.icon)

  const handleNew = () => {
    setEditing(null)
    setOpenDialog(true)
  }

  const handleEdit = (category: Category) => {
    setEditing(category)
    setOpenDialog(true)
  }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      await deleteCategory({ variables: { id: deleting.id } })
      toast.success('Categoria excluída com sucesso!')
      setDeleting(null)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao excluir a categoria!'))
    }
  }

  const deletingCount = deleting ? (stats.get(deleting.id)?.count ?? 0) : 0

  return (
    <Page>
      <PageHeader
        title="Categorias"
        description="Organize suas transações por categorias"
        action={
          <Button size="sm" onClick={handleNew}>
            <Plus />
            Nova categoria
          </Button>
        }
      />

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <StatCard
          icon={<TagIcon className="size-6 text-gray-700" />}
          value={String(categories.length)}
          label="Total de categorias"
        />
        <StatCard
          icon={<ArrowUpDown className="size-6 text-purple-base" />}
          value={String(transactions.length)}
          label="Total de transações"
        />
        <StatCard
          icon={
            <MostUsedIcon
              className={cn('size-6', getCategoryColor(mostUsed?.color).text)}
            />
          }
          value={mostUsed?.title ?? '—'}
          label="Categoria mais utilizada"
        />
      </div>

      {!loading && categories.length === 0 && (
        <Card className="p-12 text-center text-gray-500">
          Nenhuma categoria cadastrada ainda. Crie a primeira em “Nova categoria”.
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={`category-skeleton-${i}`}
              className="h-44 animate-pulse rounded-xl bg-white"
            />
          ))}

        {!loading &&
          categories.map((category) => {
            const count = stats.get(category.id)?.count ?? 0
            return (
              <Card key={category.id} className="flex flex-col p-6">
                <div className="mb-5 flex items-start justify-between">
                  <CategoryIcon category={category} />
                  <div className="flex gap-2">
                    <Button
                      variant="danger"
                      size="icon"
                      aria-label="Excluir categoria"
                      onClick={() => setDeleting(category)}
                    >
                      <Trash />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Editar categoria"
                      onClick={() => handleEdit(category)}
                    >
                      <SquarePen />
                    </Button>
                  </div>
                </div>
                <h3 className="font-semibold text-gray-800">{category.title}</h3>
                <p className="mb-6 text-sm text-gray-600">
                  {category.description}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <CategoryTag category={category} />
                  <span className="text-sm text-gray-600">
                    {pluralize(count, 'item', 'itens')}
                  </span>
                </div>
              </Card>
            )
          })}
      </div>

      <CategoryDialog
        open={openDialog}
        onOpenChange={setOpenDialog}
        category={editing}
      />

      <ConfirmDeleteDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir categoria"
        description={
          deletingCount > 0
            ? `A categoria "${deleting?.title}" possui ${pluralize(deletingCount, 'transação', 'transações')}, que ficarão sem categoria. Deseja continuar?`
            : `Tem certeza que deseja excluir a categoria "${deleting?.title ?? ''}"?`
        }
        loading={deletingLoading}
        onConfirm={handleDelete}
      />
    </Page>
  )
}

interface StatCardProps {
  icon: React.ReactNode
  value: string
  label: string
}

function StatCard({ icon, value, label }: StatCardProps) {
  return (
    <Card className="flex items-start gap-4 p-6">
      <span className="pt-1">{icon}</span>
      <div className="min-w-0">
        <p className="truncate text-3xl font-bold text-gray-800">{value}</p>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {label}
        </p>
      </div>
    </Card>
  )
}
