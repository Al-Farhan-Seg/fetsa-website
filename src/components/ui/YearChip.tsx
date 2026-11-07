import type { ReactNode } from 'react'

import { cn } from '@/lib/utils/cn'

import { SmartLink } from './SmartLink'

interface YearChipProps {
  year: string | number
  selected?: boolean
  /** Route to that year. Without it the chip is a toggle button driven by onSelect. */
  href?: string
  onSelect?: () => void
  /**
   * A mark that paints the selected state instead of the chip's own fill, so a rail can slide one
   * shared element (a Motion `layoutId`) from chip to chip. Absolutely positioned, behind the label.
   */
  indicator?: ReactNode
  className?: string
}

const classes =
  'relative isolate inline-flex min-h-11 min-w-20 items-center justify-center rounded-pill border px-4 font-mono text-small transition-colors dur-quick ease-out'

/** One year in the cabinet rail. Years are data, so they are set in mono. */
export function YearChip({
  year,
  selected = false,
  href,
  onSelect,
  indicator,
  className,
}: YearChipProps) {
  const slides = selected && indicator !== undefined
  const style = cn(
    classes,
    selected
      ? slides
        ? 'border-fg text-surface'
        : 'border-fg bg-fg text-surface'
      : 'border-edge text-fg hover:border-fg hover:bg-line',
    className,
  )
  const label = (
    <>
      {slides && indicator}
      <span className="relative">{year}</span>
    </>
  )
  if (href !== undefined) {
    return (
      <SmartLink href={href} aria-current={selected ? 'page' : undefined} className={style}>
        {label}
      </SmartLink>
    )
  }
  return (
    <button type="button" aria-pressed={selected} onClick={onSelect} className={style}>
      {label}
    </button>
  )
}
