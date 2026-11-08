import { cn } from '@/lib/utils/cn'

export interface FilterOption {
  value: string
  label: string
}

interface FilterBarProps {
  /** What is being filtered, read out with the group: "Year", "Category". */
  label: string
  options: readonly FilterOption[]
  /** The selected value, or `null` for "all". */
  value: string | null
  onChange: (value: string | null) => void
  allLabel: string
  className?: string
}

const chip =
  'inline-flex min-h-11 items-center justify-center rounded-pill border px-4 text-small transition-colors dur-quick ease-out'

/**
 * A single-choice filter as a row of toggle chips, with an "all" chip that clears it. Callers show
 * a bar only when it has two or more real options, so there is never a filter with nothing to
 * choose. The chips are buttons with `aria-pressed`, not links: they change the list in place.
 */
export function FilterBar({
  label,
  options,
  value,
  onChange,
  allLabel,
  className,
}: FilterBarProps) {
  const choices: readonly { value: string | null; label: string }[] = [
    { value: null, label: allLabel },
    ...options,
  ]
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      <span aria-hidden className="me-2 font-mono text-label text-muted uppercase">
        {label}
      </span>
      {choices.map((choice) => {
        const selected = choice.value === value
        return (
          <button
            key={choice.value ?? 'all'}
            type="button"
            aria-pressed={selected}
            onClick={() => {
              onChange(choice.value)
            }}
            className={cn(
              chip,
              selected
                ? 'border-fg bg-fg text-surface'
                : 'border-edge text-fg hover:border-fg hover:bg-line',
            )}
          >
            {choice.label}
          </button>
        )
      })}
    </div>
  )
}
