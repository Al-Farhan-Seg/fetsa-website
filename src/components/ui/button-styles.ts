import { cn } from '@/lib/utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'md' | 'sm'

const base =
  'inline-flex select-none items-center justify-center gap-2 rounded-pill border border-transparent font-display font-bold whitespace-nowrap transition-colors dur-quick ease-out aria-busy:cursor-progress aria-disabled:pointer-events-none aria-disabled:opacity-60 disabled:pointer-events-none disabled:opacity-60'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active',
  secondary:
    'border-fg text-fg hover:bg-fg hover:text-surface active:border-muted active:bg-muted active:text-surface',
  ghost: 'text-fg hover:bg-line active:text-accent',
}

// md meets the 44px target for primary touch actions; sm is for dense rows (24px minimum).
const sizes: Record<ButtonSize, string> = {
  md: 'min-h-11 px-6 text-body',
  sm: 'min-h-9 px-4 text-small',
}

/** Shared by Button and ButtonLink so a link that looks like a button is identical to one. */
export function buttonClasses(variant: ButtonVariant, size: ButtonSize, className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}
