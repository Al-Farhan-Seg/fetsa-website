import { cn } from '@/lib/utils/cn'

import { SmartLink } from './SmartLink'

interface YearChipProps {
  year: string | number
  selected?: boolean
  /** Route to that year. Without it the chip is a toggle button driven by onSelect. */
  href?: string
  onSelect?: () => void
  className?: string
}

const classes =
  'inline-flex min-h-11 min-w-20 items-center justify-center rounded-pill border px-4 font-mono text-small transition-colors dur-quick ease-out'

/** One year in the cabinet rail. Years are data, so they are set in mono. */
export function YearChip({ year, selected = false, href, onSelect, className }: YearChipProps) {
  const style = cn(
    classes,
    selected ? 'border-fg bg-fg text-surface' : 'border-edge text-fg hover:border-fg hover:bg-line',
    className,
  )
  if (href !== undefined) {
    return (
      <SmartLink href={href} aria-current={selected ? 'page' : undefined} className={style}>
        {year}
      </SmartLink>
    )
  }
  return (
    <button type="button" aria-pressed={selected} onClick={onSelect} className={style}>
      {year}
    </button>
  )
}
