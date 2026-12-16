import * as React from 'react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: LucideIcon
  /** conteúdo fixo antes do valor, ex.: "R$" */
  prefix?: string
  /** elemento à direita, ex.: botão de mostrar senha */
  rightElement?: React.ReactNode
  error?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className, type, icon: Icon, prefix, rightElement, error, ...props },
    ref
  ) => {
    return (
      <div
        className={cn(
          'group/input flex h-12 w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 transition-colors',
          'focus-within:border-brand-base',
          error && 'border-danger focus-within:border-danger',
          props.disabled && 'opacity-60',
          className
        )}
      >
        {Icon && (
          <Icon
            className={cn(
              'size-4 shrink-0 text-gray-400',
              'group-focus-within/input:text-brand-base',
              props.value && 'text-gray-700',
              error && 'text-danger group-focus-within/input:text-danger'
            )}
          />
        )}
        {prefix && <span className="text-base text-gray-800">{prefix}</span>}
        <input
          type={type}
          className="h-full w-full min-w-0 bg-transparent text-base text-gray-800 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed"
          ref={ref}
          {...props}
        />
        {rightElement}
      </div>
    )
  }
)
Input.displayName = 'Input'

export { Input }
