import { Check } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

import { choiceBoxClasses } from './field-styles'

interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type' | 'children'> {
  label: string
  hint?: string
}

/** A native checkbox, visually replaced. The whole row is the target (at least 44px tall). */
export function Checkbox({ label, hint, className, id, ...rest }: CheckboxProps) {
  return (
    <label
      className={cn(
        'group flex min-h-11 cursor-pointer items-start gap-3 py-2 has-disabled:cursor-not-allowed',
        className,
      )}
    >
      <input id={id} type="checkbox" className="peer sr-only" {...rest} />
      <span aria-hidden className={cn(choiceBoxClasses, 'rounded-sm')}>
        <Check className="size-4 opacity-0 group-has-checked:opacity-100" strokeWidth={3} />
      </span>
      <span className="flex flex-col text-body text-fg group-has-disabled:opacity-60">
        {label}
        {hint && <span className="text-small text-muted">{hint}</span>}
      </span>
    </label>
  )
}
