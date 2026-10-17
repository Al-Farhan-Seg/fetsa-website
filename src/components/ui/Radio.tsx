import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

import { choiceBoxClasses } from './field-styles'

interface RadioProps extends Omit<ComponentProps<'input'>, 'type' | 'children'> {
  label: string
  hint?: string
}

/** A native radio, visually replaced. Group several inside a ChoiceGroup that shares `name`. */
export function Radio({ label, hint, className, ...rest }: RadioProps) {
  return (
    <label
      className={cn(
        'group flex min-h-11 cursor-pointer items-start gap-3 py-2 has-disabled:cursor-not-allowed',
        className,
      )}
    >
      <input type="radio" className="peer sr-only" {...rest} />
      <span aria-hidden className={cn(choiceBoxClasses, 'rounded-full')}>
        <span className="size-2.5 rounded-full bg-surface opacity-0 group-has-checked:opacity-100" />
      </span>
      <span className="flex flex-col text-body text-fg group-has-disabled:opacity-60">
        {label}
        {hint && <span className="text-small text-muted">{hint}</span>}
      </span>
    </label>
  )
}
