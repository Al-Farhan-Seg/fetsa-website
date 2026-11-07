import { useId, type ReactNode } from 'react'

import { cn } from '@/lib/utils/cn'

interface StampProps {
  /** Text set round the ring. It repeats to fill the circle. */
  label: string
  /** The centre: a year, an initial pair, a mark. */
  children?: ReactNode
  className?: string
}

const RADIUS = 80
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
// A full circle of RADIUS 80 about (100, 100), starting at its left edge and running clockwise.
const RING_PATH = 'M20 100a80 80 0 1 1 160 0a80 80 0 1 1 -160 0'
const SEPARATOR = ' · '
// About how many mono capitals fit round the ring at its type size; the label repeats to the nearest whole fit.
const RING_CAPACITY = 72

/**
 * The seal's ring as a repeatable device: two hairline circles with mono caps running between
 * them. Decorative, so it is hidden from assistive tech; put real content outside it. It is the
 * element Phase 3 rotates, so it takes the size from its parent and a plain className.
 */
export function Stamp({ label, children, className }: StampProps) {
  const pathId = useId()
  const unit = label.toUpperCase() + SEPARATOR
  const text = unit.repeat(Math.max(1, Math.round(RING_CAPACITY / unit.length)))

  return (
    <div aria-hidden className={cn('relative aspect-square text-fg', className)}>
      <svg viewBox="0 0 200 200" className="size-full" fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="97" strokeWidth="1.25" />
        <circle cx="100" cy="100" r="62" strokeWidth="1.25" />
        <path id={pathId} d={RING_PATH} stroke="none" />
        <text
          fill="currentColor"
          stroke="none"
          className="font-mono"
          fontSize="11"
          fontWeight="500"
          dominantBaseline="middle"
        >
          <textPath href={`#${pathId}`} textLength={CIRCUMFERENCE} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      {children && (
        <div className="absolute inset-0 grid place-items-center font-display text-h3">
          {children}
        </div>
      )}
    </div>
  )
}
