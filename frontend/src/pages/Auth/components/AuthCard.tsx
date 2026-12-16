import logo from '@/assets/logo.svg'
import { Card } from '@/components/ui/card'

interface AuthCardProps {
  title: string
  description: string
  children: React.ReactNode
}

export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <div className="flex min-h-screen flex-col items-center px-4 py-12">
      <img src={logo} alt="Financy" className="mb-8 h-8 w-auto" />
      <Card className="w-full max-w-md p-8">
        <div className="mb-8 text-center">
          <h1 className="text-xl font-bold text-gray-800">{title}</h1>
          <p className="text-gray-600">{description}</p>
        </div>
        {children}
      </Card>
    </div>
  )
}

export function Divider() {
  return (
    <div className="my-6 flex items-center gap-3">
      <span className="h-px flex-1 bg-gray-300" />
      <span className="text-sm text-gray-500">ou</span>
      <span className="h-px flex-1 bg-gray-300" />
    </div>
  )
}
