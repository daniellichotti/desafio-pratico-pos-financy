import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogIn, Mail, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/lib/utils'
import { AuthCard, Divider } from './components/AuthCard'
import { PasswordInput } from './components/PasswordInput'

const MIN_PASSWORD_LENGTH = 8

export function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [loading, setLoading] = useState(false)
  const signup = useAuthStore((state) => state.signup)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError('A senha deve ter no mínimo 8 caracteres')
      return
    }
    setLoading(true)
    try {
      const signupMutate = await signup({ name, email, password })
      if (signupMutate) {
        toast.success('Conta criada com sucesso!')
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao criar a conta!'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Criar conta"
      description="Comece a controlar suas finanças ainda hoje"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Nome completo" htmlFor="name">
          <Input
            id="name"
            icon={UserRound}
            placeholder="Seu nome completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
            required
          />
        </FormField>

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

        <FormField
          label="Senha"
          htmlFor="password"
          helper="A senha deve ter no mínimo 8 caracteres"
          error={passwordError}
        >
          <PasswordInput
            id="password"
            placeholder="Digite sua senha"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setPasswordError('')
            }}
            error={!!passwordError}
            disabled={loading}
            required
          />
        </FormField>

        <Button type="submit" className="w-full" disabled={loading}>
          Cadastrar
        </Button>
      </form>

      <Divider />

      <p className="mb-4 text-center text-sm text-gray-600">Já tem uma conta?</p>
      <Button variant="outline" className="w-full" asChild>
        <Link to="/">
          <LogIn />
          Fazer login
        </Link>
      </Button>
    </AuthCard>
  )
}
