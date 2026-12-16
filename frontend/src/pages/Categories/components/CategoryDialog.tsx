import { useEffect, useState } from 'react'
import { useMutation } from '@apollo/client/react'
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
import { Label } from '@/components/ui/label'
import { CREATE_CATEGORY, UPDATE_CATEGORY } from '@/lib/graphql/mutations/Category'
import { LIST_CATEGORIES } from '@/lib/graphql/queries/Category'
import { LIST_TRANSACTIONS } from '@/lib/graphql/queries/Transaction'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/categories'
import { cn, getErrorMessage } from '@/lib/utils'
import type { Category, CategoryInput } from '@/types'

interface CategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** quando informada, o dialog edita a categoria */
  category?: Category | null
}

const iconNames = Object.keys(CATEGORY_ICONS)
const colorNames = Object.keys(CATEGORY_COLORS)

export function CategoryDialog({ open, onOpenChange, category }: CategoryDialogProps) {
  const isEditing = !!category
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState(iconNames[0])
  const [color, setColor] = useState(colorNames[0])
  const [titleError, setTitleError] = useState('')

  const mutationOptions = {
    refetchQueries: [LIST_CATEGORIES, LIST_TRANSACTIONS],
    awaitRefetchQueries: true,
  }
  const [createCategory, { loading: creating }] = useMutation(
    CREATE_CATEGORY,
    mutationOptions
  )
  const [updateCategory, { loading: updating }] = useMutation(
    UPDATE_CATEGORY,
    mutationOptions
  )
  const loading = creating || updating

  // preenche o formulário sempre que o dialog abre
  useEffect(() => {
    if (!open) return
    setTitle(category?.title ?? '')
    setDescription(category?.description ?? '')
    setIcon(category?.icon ?? iconNames[0])
    setColor(category?.color ?? colorNames[0])
    setTitleError('')
  }, [open, category])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setTitleError('Informe o título da categoria')
      return
    }

    const data: CategoryInput = {
      title: title.trim(),
      description: description.trim(),
      icon,
      color,
    }

    try {
      if (isEditing) {
        await updateCategory({ variables: { id: category.id, data } })
        toast.success('Categoria atualizada com sucesso!')
      } else {
        await createCategory({ variables: { data } })
        toast.success('Categoria criada com sucesso!')
      }
      onOpenChange(false)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao salvar a categoria!'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar categoria' : 'Nova categoria'}</DialogTitle>
          <DialogDescription>Organize suas transações com categorias</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Título" htmlFor="title" error={titleError}>
            <Input
              id="title"
              placeholder="Ex. Alimentação"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                setTitleError('')
              }}
              error={!!titleError}
              disabled={loading}
            />
          </FormField>

          <FormField label="Descrição" htmlFor="description" helper="Opcional">
            <Input
              id="description"
              placeholder="Descrição da categoria"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
            />
          </FormField>

          <div className="space-y-2">
            <Label>Ícone</Label>
            <div className="grid grid-cols-8 gap-2">
              {iconNames.map((name) => {
                const Icon = CATEGORY_ICONS[name]
                const selected = name === icon
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setIcon(name)}
                    aria-label={name}
                    aria-pressed={selected}
                    className={cn(
                      'flex aspect-square items-center justify-center rounded-lg border border-gray-300 text-gray-500 transition-colors hover:bg-gray-100',
                      selected && 'border-brand-base bg-gray-100 text-gray-700'
                    )}
                  >
                    <Icon className="size-5" />
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cor</Label>
            <div className="grid grid-cols-7 gap-2">
              {colorNames.map((name) => {
                const selected = name === color
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setColor(name)}
                    aria-label={name}
                    aria-pressed={selected}
                    className={cn(
                      'rounded-lg border border-gray-300 p-1 transition-colors',
                      selected && 'border-brand-base'
                    )}
                  >
                    <span
                      className={cn(
                        'block h-5 rounded',
                        CATEGORY_COLORS[name].swatch
                      )}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            Salvar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
