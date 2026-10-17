import type { ReactNode } from 'react'

import { cn } from '@/lib/utils/cn'

import { aspectClasses, type Aspect } from './aspect'
import { Stamp } from './Stamp'

interface NoPhotoProps {
  /** Text round the ring. Decorative. */
  ringLabel: string
  /** The centre of the ring: an initial, a year, a short word. */
  children?: ReactNode
  aspect?: Aspect
  className?: string
}

/**
 * The designed stand-in for an event, club or story beat that has no photography: the seal's
 * ring on the brand surface. It paints its own rust surface, so it reads the same whatever
 * section it sits in. Never a grey box.
 */
export function NoPhoto({ ringLabel, children, aspect = 'native', className }: NoPhotoProps) {
  return (
    <div
      aria-hidden
      data-surface="rust"
      className={cn('grid place-items-center overflow-hidden', aspectClasses[aspect], className)}
    >
      <Stamp label={ringLabel} className="w-3/5 max-w-64 text-fg/80">
        {children}
      </Stamp>
    </div>
  )
}
