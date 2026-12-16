import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, LogOut, Mail, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { Page } from '@/components/Page'
import { UserAvatar } from '@/components/UserAvatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/ui/form-field'
import { useAuthStore } from '@/stores/auth'
import { AVATAR_ACCEPT, resizeAvatar } from '@/lib/image'
import { getErrorMessage } from '@/lib/utils'

export function Profile() {
  const { user, updateUser, updateAvatar, removeAvatar, logout } =
    useAuthStore()
  const [name, setName] = useState(user?.name ?? '')
  const [nameError, setNameError] = useState('')
  const [loading, setLoading] = useState(false)
  const [avatarLoading, setAvatarLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setNameError('Informe o seu nome')
      return
    }
    setLoading(true)
    try {
      const updated = await updateUser(name.trim())
      if (updated) {
        toast.success('Perfil atualizado com sucesso!')
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao atualizar o perfil!'))
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setAvatarLoading(true)
    try {
      const image = await resizeAvatar(file)
      const updated = await updateAvatar(image)
      if (updated) {
        toast.success('Foto atualizada com sucesso!')
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao atualizar a foto!'))
    } finally {
      setAvatarLoading(false)
    }
  }

  const handleRemoveAvatar = async () => {
    setAvatarLoading(true)
    try {
      const removed = await removeAvatar()
      if (removed) {
        toast.success('Foto removida com sucesso!')
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao remover a foto!'))
    } finally {
      setAvatarLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <Page>
      <Card className="mx-auto w-full max-w-md p-8">
        <div className="flex flex-col items-center gap-1 border-b pb-8 text-center">
          <div className="relative mb-4">
            <UserAvatar
              user={user}
              className="size-16"
              fallbackClassName="text-xl"
            />
            <button
              type="button"
              aria-label="Alterar foto"
              title="Alterar foto"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarLoading}
              className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full border-2 border-white bg-brand-base text-white transition-colors hover:bg-brand-dark disabled:opacity-50"
            >
              <Camera className="size-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept={AVATAR_ACCEPT}
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <h1 className="text-xl font-semibold text-gray-800">{user?.name}</h1>
          <p className="text-gray-500">{user?.email}</p>
          {user?.avatarUrl && (
            <Button
              type="button"
              variant="link"
              size="none"
              className="mt-2 text-sm text-danger"
              onClick={handleRemoveAvatar}
              disabled={avatarLoading}
            >
              Remover foto
            </Button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-8">
          <FormField label="Nome completo" htmlFor="name" error={nameError}>
            <Input
              id="name"
              icon={UserRound}
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setNameError('')
              }}
              error={!!nameError}
              disabled={loading}
            />
          </FormField>

          <FormField
            label="E-mail"
            htmlFor="email"
            helper="O e-mail não pode ser alterado"
          >
            <Input id="email" icon={Mail} value={user?.email ?? ''} disabled readOnly />
          </FormField>

          <Button type="submit" className="w-full" disabled={loading}>
            Salvar alterações
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleLogout}
          >
            <LogOut className="text-danger" />
            Sair da conta
          </Button>
        </form>
      </Card>
    </Page>
  )
}
