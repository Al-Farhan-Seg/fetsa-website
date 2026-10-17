import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

import { controlClasses } from './field-styles'

/**
 * A native select (the platform picker is the best control on a phone) with the system's own
 * chevron. Options are given a fixed light panel so they stay readable on rust and obsidian,
 * where the control's text is white.
 */
export function Select({ className, children, ...rest }: ComponentProps<'select'>) {
  return (
    <div className="relative">
      <select
        className={cn(
          controlClasses,
          'min-h-11 appearance-none pr-11 *:bg-paper *:text-ink',
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-fg"
      />
    </div>
  )
}
