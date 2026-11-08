import { useMemo, useState } from 'react'

import { FadeSwap } from '@/components/motion/FadeSwap'
import { Reveal } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { FilterBar } from '@/components/ui/FilterBar'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getEventsCopy } from '@/lib/content/pages'
import { yearOf } from '@/lib/utils/date'
import type { EventView } from '@/types/content'

import { EventCard } from './EventCard'

interface EventsArchiveProps {
  /** Past events, newest first. */
  events: readonly EventView[]
}

/**
 * The past-events grid. A year or category filter appears only when the data has two or more of
 * them, so there is never a bar with nothing to choose. Picking one settles the grid in place.
 */
export function EventsArchive({ events }: EventsArchiveProps) {
  const copy = getEventsCopy()
  const [year, setYear] = useState<string | null>(null)
  const [category, setCategory] = useState<string | null>(null)

  const years = useMemo(
    () => [...new Set(events.map((event) => String(yearOf(event.date))))].sort().reverse(),
    [events],
  )
  const categories = useMemo(
    () => [...new Set(events.map((event) => event.category))].sort(),
    [events],
  )

  if (events.length === 0) return <EmptyState {...getEmptyState('eventsPast')} />

  const shown = events.filter(
    (event) =>
      (year === null || String(yearOf(event.date)) === year) &&
      (category === null || event.category === category),
  )

  return (
    <div className="flex flex-col gap-block">
      {(years.length > 1 || categories.length > 1) && (
        <div className="flex flex-col gap-3">
          {years.length > 1 && (
            <FilterBar
              label={copy.filters.year}
              options={years.map((value) => ({ value, label: value }))}
              value={year}
              onChange={setYear}
              allLabel={copy.filters.all}
            />
          )}
          {categories.length > 1 && (
            <FilterBar
              label={copy.filters.category}
              options={categories.map((value) => ({ value, label: value }))}
              value={category}
              onChange={setCategory}
              allLabel={copy.filters.all}
            />
          )}
        </div>
      )}
      <FadeSwap stateKey={`${year ?? ''}|${category ?? ''}`}>
        {shown.length === 0 ? (
          <EmptyState
            {...getEmptyState('noMatches')}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setYear(null)
                  setCategory(null)
                }}
              >
                {copy.filters.clear}
              </Button>
            }
          />
        ) : (
          <Reveal as="ul" stagger className="grid gap-block md:grid-cols-2 lg:grid-cols-3">
            {shown.map((event) => (
              <li key={event.slug}>
                <EventCard event={event} />
              </li>
            ))}
          </Reveal>
        )}
      </FadeSwap>
    </div>
  )
}
