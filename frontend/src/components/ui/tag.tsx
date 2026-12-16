import * as React from 'react'

import { cn } from '@/lib/utils'

/** Tag arredondada do Style Guide; a cor vem de getCategoryColor().tag */
export function Tag({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full bg-gray-200 px-3 py-1 text-sm font-medium text-gray-700',
        className
      )}
      {...props}
    />
  )
}
