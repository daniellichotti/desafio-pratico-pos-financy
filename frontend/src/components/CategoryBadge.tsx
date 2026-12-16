import { getCategoryColor, getCategoryIcon } from '@/lib/categories'
import { cn } from '@/lib/utils'
import type { Category } from '@/types'
import { Tag } from './ui/tag'

type CategoryLike = Pick<Category, 'title' | 'icon' | 'color'> | null | undefined

/** Caixa quadrada com o ícone da categoria na cor dela */
export function CategoryIcon({
  category,
  className,
}: {
  category: CategoryLike
  className?: string
}) {
  const Icon = getCategoryIcon(category?.icon)
  return (
    <span
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-lg',
        getCategoryColor(category?.color).icon,
        className
      )}
    >
      <Icon className="size-4" />
    </span>
  )
}

/** Tag com o nome da categoria na cor dela */
export function CategoryTag({ category }: { category: CategoryLike }) {
  return (
    <Tag className={getCategoryColor(category?.color).tag}>
      {category?.title ?? 'Sem categoria'}
    </Tag>
  )
}
