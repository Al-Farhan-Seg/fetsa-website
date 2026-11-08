import { YearIndicator } from '@/components/motion/YearSwitch'
import { YearChip } from '@/components/ui/YearChip'

interface YearRailProps {
  years: readonly number[]
  selected: number | undefined
  label: string
}

/**
 * The year selector: a horizontal, scroll-snapping strip of mono year chips, newest first. The
 * selected chip's fill is one shared Motion layout element, so it slides from year to year
 * (PRD signature moment 6). Years are links, so each one is a URL that can be shared.
 */
export function YearRail({ years, selected, label }: YearRailProps) {
  return (
    <nav aria-label={label} className="-mx-gutter">
      <ul className="flex snap-x gap-3 overflow-x-auto px-gutter pb-2">
        {years.map((year) => (
          <li key={year} className="shrink-0 snap-start">
            <YearChip
              year={year}
              href={`/leadership/${String(year)}`}
              selected={year === selected}
              indicator={<YearIndicator />}
            />
          </li>
        ))}
      </ul>
    </nav>
  )
}
