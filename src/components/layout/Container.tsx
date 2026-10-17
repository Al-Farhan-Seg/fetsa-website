import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

/** The page column: capped at `max-w-page`, with the fluid gutter on both sides. */
export function Container({ className, ...rest }: ComponentProps<'div'>) {
  return <div className={cn('mx-auto w-full max-w-page px-gutter', className)} {...rest} />
}
