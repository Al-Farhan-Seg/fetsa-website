import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

interface TagProps extends ComponentProps<'span'> {
  tone?: 'outline' | 'solid'
  /** A small spark mark before the label, for status such as "Upcoming". */
  dot?: boolean
}

/** A static label: an event category, a status, a club type. Not interactive. */
export function Tag({ tone = 'outline', dot = false, className, children, ...rest }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-pill px-3 py-1 font-mono text-label whitespace-nowrap uppercase',
        tone === 'outline' ? 'border border-edge text-fg' : 'bg-fg text-surface',
        className,
      )}
      {...rest}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-spark" />}
      {children}
    </span>
  )
}
