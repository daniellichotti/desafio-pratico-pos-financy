import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-base/40 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-brand-base text-white hover:bg-brand-dark disabled:opacity-50',
        outline:
          'border border-gray-300 bg-white text-gray-700 hover:bg-gray-200 disabled:text-gray-400 disabled:opacity-60',
        danger:
          'border border-gray-300 bg-white text-danger hover:bg-gray-200 disabled:opacity-50',
        link: 'text-brand-base underline-offset-4 hover:underline',
        ghost: 'text-gray-600 hover:text-brand-base',
      },
      size: {
        md: 'h-12 px-4 text-base',
        sm: 'h-9 px-3 text-sm',
        icon: 'size-8 rounded-lg',
        none: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
