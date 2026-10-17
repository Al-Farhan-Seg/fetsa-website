import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

/**
 * A loading placeholder with the size of what it stands in for. Size it with className, and set
 * aria-busy on the region that holds it. The pulse is opacity only and stops under reduced motion.
 */
export function Skeleton({ className, ...rest }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse rounded-md bg-line motion-reduce:animate-none', className)}
      {...rest}
    />
  )
}
