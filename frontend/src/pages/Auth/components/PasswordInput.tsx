import { useState } from 'react'
import { Eye, EyeClosed, Lock } from 'lucide-react'
import { Input, type InputProps } from '@/components/ui/input'

export function PasswordInput(props: Omit<InputProps, 'type' | 'icon'>) {
  const [visible, setVisible] = useState(false)

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      icon={Lock}
      rightElement={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="text-gray-700 hover:text-brand-base"
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
        >
          {visible ? <Eye className="size-4" /> : <EyeClosed className="size-4" />}
        </button>
      }
    />
  )
}
