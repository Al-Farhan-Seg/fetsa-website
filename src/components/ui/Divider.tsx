import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

interface DividerProps extends ComponentProps<'hr'> {
  /** Uses the surface's control edge instead of the decorative hairline. */
  strong?: boolean
}

export function Divider({ strong = false, className, ...rest }: DividerProps) {
  return (
    <hr
      className={cn('border-0 border-t', strong ? 'border-edge' : 'border-line', className)}
      {...rest}
    />
  )
}
