import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'

import { FadeSwap } from '@/components/motion/FadeSwap'
import { Button } from '@/components/ui/Button'
import { buttonClasses } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field } from '@/components/ui/Field'
import { FilterBar } from '@/components/ui/FilterBar'
import { Input } from '@/components/ui/Input'
import { Tag } from '@/components/ui/Tag'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getResourcesCopy } from '@/lib/content/pages'
import { formatDate } from '@/lib/utils/date'
import { formatFileSize } from '@/lib/utils/format'
import type { ResourceItem } from '@/types/content'

/** Below this many files a search box is noise; the category filter alone is enough. */
const SEARCH_FROM = 8

function ResourceRow({ item }: { item: ResourceItem }) {
  const copy = getResourcesCopy()
  const size = formatFileSize(item.fileSizeKB)
  return (
    <li className="flex flex-col gap-4 border-t border-line py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <h3 className="font-display text-h3 text-balance">{item.title}</h3>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-label text-muted uppercase">
          <Tag>{item.fileType}</Tag>
          <span>{size}</span>
          <span>
            {copy.updated} {formatDate(item.updatedAt)}
          </span>
        </p>
      </div>
      {/* A plain anchor: a file must download, never route inside the app. The size is in the
          visible label and starts the accessible name, so it is known before the tap. */}
      <a
        href={item.url}
        download
        rel="noopener"
        aria-label={`${copy.download} ${size}, ${item.title}, ${item.fileType}`}
        className={buttonClasses('secondary', 'md', 'shrink-0 self-start sm:self-auto')}
      >
        <Download aria-hidden className="size-5" />
        {copy.download} {size}
      </a>
    </li>
  )
}

/**
 * Files grouped by category, calm and scannable. The category filter appears with two or more
 * categories and a search box with eight or more files. Every row shows type, size and date before
 * the download button, which also carries the size.
 */
export function ResourceList({ items }: { items: readonly ResourceItem[] }) {
  const copy = getResourcesCopy()
  const [category, setCategory] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const categories = useMemo(() => [...new Set(items.map((item) => item.category))].sort(), [items])

  const needle = query.trim().toLowerCase()
  const shown = items.filter(
    (item) =>
      (category === null || item.category === category) &&
      (needle === '' || item.title.toLowerCase().includes(needle)),
  )
  const groups = categories
    .map((name) => ({ name, items: shown.filter((item) => item.category === name) }))
    .filter((group) => group.items.length > 0)

  return (
    <div className="flex flex-col gap-block">
      {(categories.length > 1 || items.length >= SEARCH_FROM) && (
        <div className="flex flex-col gap-4">
          {categories.length > 1 && (
            <FilterBar
              label={copy.filters.label}
              options={categories.map((value) => ({ value, label: value }))}
              value={category}
              onChange={setCategory}
              allLabel={copy.filters.all}
            />
          )}
          {items.length >= SEARCH_FROM && (
            <Field label={copy.filters.search} className="max-w-md">
              {(control) => (
                <Input
                  type="search"
                  name="q"
                  autoComplete="off"
                  placeholder={copy.filters.searchHint}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                  }}
                  {...control}
                />
              )}
            </Field>
          )}
        </div>
      )}
      <FadeSwap stateKey={`${category ?? ''}|${needle}`} className="flex flex-col gap-block">
        {groups.length === 0 ? (
          <EmptyState
            {...getEmptyState('noMatches')}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setCategory(null)
                  setQuery('')
                }}
              >
                {copy.filters.all}
              </Button>
            }
          />
        ) : (
          groups.map((group) => (
            <section key={group.name} aria-labelledby={`res-${group.name}`}>
              <h2 id={`res-${group.name}`} className="mb-2 font-display text-h2 text-balance">
                {group.name}
              </h2>
              <ul>
                {group.items.map((item) => (
                  <ResourceRow key={item.id} item={item} />
                ))}
              </ul>
            </section>
          ))
        )}
      </FadeSwap>
    </div>
  )
}
