import type { Ref } from 'react'

import sealUrl from '@/assets/logo/fetsa-seal-knockout.svg'
import { cn } from '@/lib/utils/cn'

/** The seal's own proportions (its viewBox is 457.7 by 464.9), so the box never stretches it. */
const RATIO = 457.7 / 464.9

interface SealProps {
  /** Height in pixels. The brand minimum is 48. */
  size: number
  className?: string
  ref?: Ref<HTMLImageElement>
}

/**
 * The knockout seal (white) for dark and rust surfaces. One file serves the header, the footer
 * and the route wipe, so it is fetched once and cached. Decorative: put the name next to it.
 */
export function Seal({ size, className, ref }: SealProps) {
  return (
    <img
      ref={ref}
      src={sealUrl}
      alt=""
      width={Math.round(size * RATIO)}
      height={size}
      decoding="async"
      className={cn('shrink-0', className)}
    />
  )
}
