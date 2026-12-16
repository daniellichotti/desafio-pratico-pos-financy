import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, UserRoundPlus } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { FormField } from '@/components/ui/form-field'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/lib/utils'
import { AuthCard, Divider } from './components/AuthCard'
import { PasswordInput } from './components/PasswordInput'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)
  const login = useAuthStore((state) => state.login)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const loginMutate = await login({ email, password }, remember)
      if (loginMutate) {
        toast.success('Login realizado com sucesso!')
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao realizar o login!'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard title="Fazer login" description="Entre na sua conta para continuar">
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="E-mail" htmlFor="email">
          <Input
            id="email"
            type="email"
            icon={Mail}
            placeholder="mail@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            required
          />
        </FormField>

        <FormField label="Senha" htmlFor="password">
          <PasswordInput
            id="password"
            placeholder="Digite sua senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            required
          />
        </FormField>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
            <Checkbox
              checked={remember}
              onCheckedChange={(checked) => setRemember(checked === true)}
            />
            Lembrar-me
          </label>
          <button
            type="button"
            className="text-sm font-medium text-brand-base hover:underline"
            onClick={() =>
              toast.info('A recuperação de senha ainda não está disponível.')
            }
          >
            Recuperar senha
          </button>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          Entrar
        </Button>
      </form>

      <Divider />

      <p className="mb-4 text-center text-sm text-gray-600">
        Ainda não tem uma conta?
      </p>
      <Button variant="outline" className="w-full" asChild>
        <Link to="/cadastro">
          <UserRoundPlus />
          Criar conta
        </Link>
      </Button>
    </AuthCard>
  )
}
