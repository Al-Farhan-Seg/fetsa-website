import { useMemo, useState } from 'react'

import { FadeSwap } from '@/components/motion/FadeSwap'
import { Reveal } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { FilterBar } from '@/components/ui/FilterBar'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getClubsCopy } from '@/lib/content/pages'
import type { Club } from '@/types/content'

import { ClubCard } from './ClubCard'

/** The clubs grid. The type filter appears only when there are two or more types in the data. */
export function ClubsGrid({ clubs }: { clubs: readonly Club[] }) {
  const copy = getClubsCopy()
  const [category, setCategory] = useState<string | null>(null)
  const categories = useMemo(() => [...new Set(clubs.map((club) => club.category))].sort(), [clubs])
  const shown = category === null ? clubs : clubs.filter((club) => club.category === category)

  return (
    <div className="flex flex-col gap-block">
      {categories.length > 1 && (
        <FilterBar
          label={copy.filters.label}
          options={categories.map((value) => ({
            value,
            label: copy.categoryLabels[value] ?? value,
          }))}
          value={category}
          onChange={setCategory}
          allLabel={copy.filters.all}
        />
      )}
      <FadeSwap stateKey={category ?? 'all'}>
        {shown.length === 0 ? (
          <EmptyState
            {...getEmptyState('noMatches')}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setCategory(null)
                }}
              >
                {copy.filters.all}
              </Button>
            }
          />
        ) : (
          <Reveal as="ul" stagger className="grid gap-block sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((club) => (
              <li key={club.id}>
                <ClubCard club={club} />
              </li>
            ))}
          </Reveal>
        )}
      </FadeSwap>
    </div>
  )
}
