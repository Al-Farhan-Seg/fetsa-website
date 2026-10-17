import type { ComponentProps } from 'react'
import { Link } from 'react-router-dom'

import { Seal } from '@/components/ui/Seal'
import { getSiteCopy } from '@/lib/content/site'
import { cn } from '@/lib/utils/cn'

/** Seal height in the header at rest. The scrolled header scales it to 48px, the brand minimum. */
export const SEAL_SIZE = 56

/** The seal with the name beside it, linking home. The name is live text, so it costs nothing. */
export function BrandLink({ className, ...rest }: Omit<ComponentProps<typeof Link>, 'to'>) {
  const { name } = getSiteCopy()
  return (
    <Link
      to="/"
      aria-label={`${name}, home`}
      className={cn('flex origin-left items-center gap-3 text-fg', className)}
      {...rest}
    >
      <Seal size={SEAL_SIZE} />
      <span aria-hidden className="font-display text-h3 font-extrabold">
        {name}
      </span>
    </Link>
  )
}
