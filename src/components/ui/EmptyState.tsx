import type { ReactNode } from 'react'

import { cn } from '@/lib/utils/cn'

import { Stamp } from './Stamp'

interface EmptyStateProps {
  /** Says what is missing and, in the description, what to do about it. */
  title: string
  description?: string
  action?: ReactNode
  /** Text round the stamp. Decorative. */
  stampLabel?: string
  as?: 'h2' | 'h3' | 'h4'
  className?: string
}

/** A designed "nothing here yet": the seal's ring, a plain sentence, one way forward. */
export function EmptyState({
  title,
  description,
  action,
  stampLabel = 'Nothing here yet',
  as: Heading = 'h3',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-6 rounded-md border border-dashed border-edge px-gutter py-section-tight text-center',
        className,
      )}
    >
      <Stamp label={stampLabel} className="w-36 text-muted" />
      <div className="flex max-w-prose flex-col gap-2">
        <Heading className="font-display text-h3 text-balance">{title}</Heading>
        {description && <p className="text-body text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}
