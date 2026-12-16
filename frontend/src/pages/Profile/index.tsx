import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Mail, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { Page } from '@/components/Page'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/ui/form-field'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage, getInitials } from '@/lib/utils'

export function Profile() {
  const { user, updateUser, logout } = useAuthStore()
  const [name, setName] = useState(user?.name ?? '')
  const [nameError, setNameError] = useState('')
  const [loading, setLoading] = useState(false)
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

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <Page>
      <Card className="mx-auto w-full max-w-md p-8">
        <div className="flex flex-col items-center gap-1 border-b pb-8 text-center">
          <Avatar className="mb-4 size-16">
            <AvatarFallback className="text-xl">{getInitials(user?.name)}</AvatarFallback>
          </Avatar>
          <h1 className="text-xl font-semibold text-gray-800">{user?.name}</h1>
          <p className="text-gray-500">{user?.email}</p>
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
