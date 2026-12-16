import * as React from 'react'

import { cn } from '@/lib/utils'
import { Label } from './label'

interface FormFieldProps {
  label: string
  htmlFor?: string
  helper?: string
  error?: string
  className?: string
  children: React.ReactNode
}

/** Label + campo + texto de ajuda/erro, nos estados do Style Guide */
export function FormField({
  label,
  htmlFor,
  helper,
  error,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn('group/field space-y-2', className)}>
      <Label
        htmlFor={htmlFor}
        className={cn(
          'group-focus-within/field:text-brand-base',
          error && 'text-danger group-focus-within/field:text-danger'
        )}
      >
        {label}
      </Label>
      {children}
      {(error || helper) && (
        <p className={cn('text-xs text-gray-500', error && 'text-danger')}>
          {error || helper}
        </p>
      )}
    </div>
  )
}
