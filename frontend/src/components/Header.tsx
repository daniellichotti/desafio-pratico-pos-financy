import { Link, NavLink } from 'react-router-dom'
import { useAuthStore } from '../stores/auth'
import logo from '@/assets/logo.svg'
import { Avatar, AvatarFallback } from './ui/avatar'
import { cn, getInitials } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/transacoes', label: 'Transações' },
  { to: '/categorias', label: 'Categorias' },
]

export function Header() {
  const { user, isAuthenticated } = useAuthStore()

  if (!isAuthenticated) return null

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-12">
        <Link to="/" className="shrink-0">
          <img src={logo} alt="Financy" className="h-6 w-auto" />
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                cn(
                  'text-sm text-gray-600 transition-colors hover:text-brand-base',
                  isActive && 'font-semibold text-brand-base'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/perfil" aria-label="Meu perfil" className="shrink-0">
          <Avatar>
            <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  )
}
