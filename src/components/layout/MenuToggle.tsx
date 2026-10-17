import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

interface MenuToggleProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** Draws the X instead of the two bars. */
  open: boolean
  /** The accessible name. */
  label: string
}

/**
 * The circular button that opens and closes the menu: a hairline ring that echoes the seal, two
 * bars that turn into an X. 48px, above the 44px touch target. Only transforms animate.
 */
export function MenuToggle({ open, label, className, ...rest }: MenuToggleProps) {
  return (
    <button
      type="button"
      className={cn(
        'relative grid size-12 shrink-0 place-items-center rounded-pill border border-edge text-fg transition-colors dur-instant ease-out hover:border-fg',
        className,
      )}
      {...rest}
    >
      <span className="sr-only">{label}</span>
      <span
        aria-hidden
        className={cn(
          'absolute h-0.5 w-5 rounded-pill bg-current transition-transform dur-quick ease-out',
          open ? 'rotate-45' : '-translate-y-1',
        )}
      />
      <span
        aria-hidden
        className={cn(
          'absolute h-0.5 w-5 rounded-pill bg-current transition-transform dur-quick ease-out',
          open ? '-rotate-45' : 'translate-y-1',
        )}
      />
    </button>
  )
}
