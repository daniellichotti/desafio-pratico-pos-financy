import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

/** Formata um valor em centavos como moeda: 1234567 -> R$ 12.345,67 */
export function formatCurrency(cents: number): string {
  return currencyFormatter.format(cents / 100)
}

/** Formata centavos sem o símbolo da moeda, para o input de valor */
export function formatAmountInput(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/** Converte o que foi digitado no input de valor em centavos */
export function parseAmountInput(value: string): number {
  const digits = value.replace(/\D/g, '')
  return digits ? Number(digits) : 0
}

// As datas das transações são salvas à meia-noite UTC, então são sempre
// lidas em UTC para não mudar de dia por causa do fuso horário.

/** 2025-11-30T00:00:00.000Z -> 30/11/25 */
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    timeZone: 'UTC',
  })
}

/** 2025-11-30T00:00:00.000Z -> 2025-11-30 (valor do input type="date") */
export function toDateInput(date: string): string {
  return date.slice(0, 10)
}

/** 2025-11-30 -> 2025-11-30T00:00:00.000Z */
export function fromDateInput(value: string): string {
  return new Date(`${value}T00:00:00.000Z`).toISOString()
}

/** Chave do mês de uma data: 2025-11 */
export function monthKey(date: string): string {
  return date.slice(0, 7)
}

/** 2025-11 -> Novembro / 2025 */
export function formatMonthKey(key: string): string {
  const [year, month] = key.split('-').map(Number)
  const name = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(
    'pt-BR',
    { month: 'long', timeZone: 'UTC' }
  )
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} / ${year}`
}

export function currentMonthKey(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/** Conta Teste -> CT */
export function getInitials(name?: string | null): string {
  if (!name) return ''
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.charAt(0) ?? ''
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : ''
  return `${first}${last}`.toUpperCase()
}

// O avatar é salvo como caminho relativo (/uploads/...) servido pela API
export function getAvatarUrl(path?: string | null): string | undefined {
  if (!path) return undefined
  return new URL(path, import.meta.env.VITE_BACKEND_URL).toString()
}

/** Mensagem de erro vinda da API (GraphQL) ou um texto padrão */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
