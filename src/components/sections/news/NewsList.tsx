import { useMemo, useState } from 'react'

import { FadeSwap } from '@/components/motion/FadeSwap'
import { Reveal } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { FilterBar } from '@/components/ui/FilterBar'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getNewsCopy } from '@/lib/content/newsCopy'
import type { NewsItem } from '@/types/content'

import { NewsCard } from './NewsCard'

interface NewsListProps {
  /** Every post after the featured lead, newest first. */
  items: readonly NewsItem[]
}

/**
 * The reverse-chronological list. A category filter appears only from two categories, so there is
 * never a bar with nothing to choose; picking one settles the list in place. The featured lead
 * above is always shown and is not part of the filter.
 */
export function NewsList({ items }: NewsListProps) {
  const copy = getNewsCopy()
  const [category, setCategory] = useState<string | null>(null)
  const categories = useMemo(() => [...new Set(items.map((item) => item.category))].sort(), [items])

  const shown = category === null ? items : items.filter((item) => item.category === category)

  return (
    <div className="flex flex-col gap-block">
      {categories.length > 1 && (
        <FilterBar
          label={copy.filters.category}
          options={categories.map((value) => ({ value, label: value }))}
          value={category}
          onChange={setCategory}
          allLabel={copy.filters.all}
        />
      )}
      <FadeSwap stateKey={category ?? ''}>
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
                {copy.filters.clear}
              </Button>
            }
          />
        ) : (
          <Reveal as="ul" stagger className="grid gap-block md:grid-cols-2 lg:grid-cols-3">
            {shown.map((item) => (
              <li key={item.slug}>
                <NewsCard item={item} />
              </li>
            ))}
          </Reveal>
        )}
      </FadeSwap>
    </div>
  )
}
