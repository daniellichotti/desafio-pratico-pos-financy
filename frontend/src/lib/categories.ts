import {
  BookOpen,
  BriefcaseBusiness,
  CarFront,
  Dumbbell,
  Gift,
  HeartPulse,
  House,
  Mailbox,
  PawPrint,
  PiggyBank,
  ReceiptText,
  ShoppingBasket,
  ShoppingCart,
  Tag,
  Ticket,
  ToolCase,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import type { Transaction } from '@/types'

// Ícones disponíveis no modal de categoria, na ordem do Figma
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'briefcase-business': BriefcaseBusiness,
  'car-front': CarFront,
  'heart-pulse': HeartPulse,
  'piggy-bank': PiggyBank,
  'shopping-cart': ShoppingCart,
  ticket: Ticket,
  'tool-case': ToolCase,
  utensils: Utensils,
  'paw-print': PawPrint,
  house: House,
  gift: Gift,
  dumbbell: Dumbbell,
  'book-open': BookOpen,
  'shopping-basket': ShoppingBasket,
  mailbox: Mailbox,
  'receipt-text': ReceiptText,
}

export function getCategoryIcon(icon?: string | null): LucideIcon {
  return (icon && CATEGORY_ICONS[icon]) || Tag
}

type ColorClasses = {
  /** fundo do seletor de cor */
  swatch: string
  /** caixa do ícone (fundo claro + ícone na cor base) */
  icon: string
  /** tag (fundo claro + texto escuro) */
  tag: string
  /** texto na cor base */
  text: string
}

// Classes escritas por extenso para o Tailwind encontrá-las no build
export const CATEGORY_COLORS: Record<string, ColorClasses> = {
  green: {
    swatch: 'bg-green-base',
    icon: 'bg-green-light text-green-base',
    tag: 'bg-green-light text-green-dark',
    text: 'text-green-base',
  },
  blue: {
    swatch: 'bg-blue-base',
    icon: 'bg-blue-light text-blue-base',
    tag: 'bg-blue-light text-blue-dark',
    text: 'text-blue-base',
  },
  purple: {
    swatch: 'bg-purple-base',
    icon: 'bg-purple-light text-purple-base',
    tag: 'bg-purple-light text-purple-dark',
    text: 'text-purple-base',
  },
  pink: {
    swatch: 'bg-pink-base',
    icon: 'bg-pink-light text-pink-base',
    tag: 'bg-pink-light text-pink-dark',
    text: 'text-pink-base',
  },
  red: {
    swatch: 'bg-red-base',
    icon: 'bg-red-light text-red-base',
    tag: 'bg-red-light text-red-dark',
    text: 'text-red-base',
  },
  orange: {
    swatch: 'bg-orange-base',
    icon: 'bg-orange-light text-orange-base',
    tag: 'bg-orange-light text-orange-dark',
    text: 'text-orange-base',
  },
  yellow: {
    swatch: 'bg-yellow-base',
    icon: 'bg-yellow-light text-yellow-base',
    tag: 'bg-yellow-light text-yellow-dark',
    text: 'text-yellow-base',
  },
}

const NEUTRAL_COLOR: ColorClasses = {
  swatch: 'bg-gray-400',
  icon: 'bg-gray-200 text-gray-500',
  tag: 'bg-gray-200 text-gray-700',
  text: 'text-gray-500',
}

export function getCategoryColor(color?: string | null): ColorClasses {
  return (color && CATEGORY_COLORS[color]) || NEUTRAL_COLOR
}

export type CategoryStats = { count: number; total: number }

/** Quantidade de transações e soma dos valores (centavos) por categoria */
export function getCategoryStats(
  transactions: Pick<Transaction, 'categoryId' | 'amount'>[]
): Map<string, CategoryStats> {
  const stats = new Map<string, CategoryStats>()
  for (const { categoryId, amount } of transactions) {
    if (!categoryId) continue
    const current = stats.get(categoryId) ?? { count: 0, total: 0 }
    stats.set(categoryId, {
      count: current.count + 1,
      total: current.total + amount,
    })
  }
  return stats
}
