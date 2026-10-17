import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils/cn'

import { SmartLink } from './SmartLink'

type CardLayout = 'stack' | 'row'

interface CardProps {
  title: string
  /** Where the whole card goes. Without it the card is not interactive. */
  href?: string
  /** A Photo or NoPhoto. Sits flush against the card's edge. */
  media?: ReactNode
  /** A Tag or two, shown above the title. */
  tags?: ReactNode
  /** Data about the thing, in mono: a date, a venue, a file size. */
  meta?: string
  description?: string
  /** `stack` puts the media on top; `row` puts it beside the text from the md breakpoint up. */
  layout?: CardLayout
  as?: 'h2' | 'h3' | 'h4'
  className?: string
}

/**
 * The card shell: media, tags, title, meta, description. Hairline-drawn and flat. When it has an
 * href the title is the link and stretches over the whole card, so there is one tab stop and the
 * accessible name is the title. Domain cards (officer, event, club...) are built on this in the
 * phase of their page.
 */
export function Card({
  title,
  href,
  media,
  tags,
  meta,
  description,
  layout = 'stack',
  as: Heading = 'h3',
  className,
}: CardProps) {
  return (
    <article
      className={cn(
        'group/card relative flex overflow-hidden rounded-md border border-line bg-transparent transition-colors dur-quick ease-out',
        layout === 'row' ? 'flex-col md:flex-row' : 'flex-col',
        href &&
          'hover:border-fg has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring',
        className,
      )}
    >
      {media && <div className={cn('shrink-0', layout === 'row' && 'md:w-2/5')}>{media}</div>}
      <div className="flex flex-1 flex-col gap-3 p-5 md:p-6">
        {tags && <div className="flex flex-wrap gap-2">{tags}</div>}
        <Heading className="font-display text-h3 text-balance">
          {href ? (
            <SmartLink href={href} className="outline-none after:absolute after:inset-0">
              {title}
            </SmartLink>
          ) : (
            title
          )}
        </Heading>
        {meta && <p className="font-mono text-label text-muted uppercase">{meta}</p>}
        {description && <p className="max-w-prose text-body text-muted">{description}</p>}
        {href && (
          <ArrowUpRight
            aria-hidden
            className="mt-auto size-6 self-end text-accent motion-safe:transition-transform motion-safe:group-hover/card:translate-x-0.5 motion-safe:group-hover/card:-translate-y-0.5"
          />
        )}
      </div>
    </article>
  )
}
