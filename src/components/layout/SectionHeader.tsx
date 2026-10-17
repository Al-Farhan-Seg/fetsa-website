import type { ReactNode } from 'react'

import { cn } from '@/lib/utils/cn'

type HeadingLevel = 'h1' | 'h2' | 'h3'
type HeadingSize = 'display' | 'h1' | 'h2' | 'h3'

interface SectionHeaderProps {
  title: string
  /** One or two sentences that say what the section is. */
  lead?: string
  /** The document level; independent of the visual size. One h1 per page. */
  as?: HeadingLevel
  size?: HeadingSize
  /** A link or button that belongs with the heading, such as "All events". */
  action?: ReactNode
  id?: string
  className?: string
}

const sizes: Record<HeadingSize, string> = {
  display: 'text-display',
  h1: 'text-h1',
  h2: 'text-h2',
  h3: 'text-h3',
}

/** A section's heading, its lead and an optional action. The heading carries the weight alone. */
export function SectionHeader({
  title,
  lead,
  as: Heading = 'h2',
  size = 'h2',
  action,
  id,
  className,
}: SectionHeaderProps) {
  return (
    <header
      className={cn(
        'mb-block flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className="flex max-w-3xl flex-col gap-4">
        <Heading id={id} className={cn('font-display text-balance', sizes[size])}>
          {title}
        </Heading>
        {lead && <p className="max-w-prose text-lead text-muted">{lead}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  )
}
