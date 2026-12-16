export interface User {
  id: string
  name: string
  email: string
  avatarUrl?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface Category {
  id: string
  title: string
  description?: string | null
  icon: string
  color: string
  createdAt?: string
  updatedAt?: string
}

export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  description: string
  /** valor em centavos */
  amount: number
  type: TransactionType
  date: string
  categoryId?: string | null
  category?: Category | null
  createdAt?: string
  updatedAt?: string
}

export interface CategoryInput {
  title: string
  description?: string
  icon: string
  color: string
}

export interface TransactionInput {
  description: string
  amount: number
  type: TransactionType
  date: string
  categoryId?: string | null
}
