import { lazy, Suspense, useCallback, useMemo, useState } from 'react'

import { FadeSwap } from '@/components/motion/FadeSwap'
import type { LightboxFrame } from '@/components/motion/Lightbox'
import { EmptyState } from '@/components/ui/EmptyState'
import { FilterBar } from '@/components/ui/FilterBar'
import { Photo } from '@/components/ui/Photo'
import { photoSizes } from '@/data/photoSizes'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getGalleryCopy } from '@/lib/content/pages'
import { getPhotoRemovalHref } from '@/lib/content/site'
import type { PhotoRecord } from '@/types/photo'

export interface GalleryFrame {
  id: string
  photo: PhotoRecord
  /** Shown in the lightbox: the event and year. */
  label: string
}

export interface GalleryGroup {
  id: string
  title: string
  /** Mono line under the title, such as a date. */
  meta?: string
  frames: readonly GalleryFrame[]
}

interface PhotoGalleryProps {
  groups: readonly GalleryGroup[]
  /** Heading level for group titles: 2 on the Gallery page, 3 inside an event's section. */
  headingLevel?: 2 | 3
  /** Hide group titles when there is one group whose title the page already says. */
  showTitles?: boolean
  /** How many photos at the start load at once with high priority (the page's first screen). */
  eagerCount?: number
}

// The lightbox is its own chunk: it loads when a photo is first opened (or when the grid is
// pointed at), so it is not part of the Gallery page's first-visit weight.
const loadLightbox = () =>
  import('@/components/motion/Lightbox').then((m) => ({ default: m.Lightbox }))
const Lightbox = lazy(loadLightbox)

/**
 * One row's worth of width per photo: a photo's share of its line is its aspect ratio, so a line of
 * mixed shapes ends flush. The basis is that ratio times a base row height; every photo in the
 * manifest is converted to 3:2 today, so the rows are even, and a differently shaped photo would
 * simply take its own width. Sizes come from the data, so nothing shifts as images load.
 */
const ROW_REM = 14

/**
 * The gallery grid, grouped by event or year, with the lightbox. With two or more groups a filter
 * appears, so a long archive can be narrowed; with one there is nothing to choose. Order in the DOM
 * is the order on screen, so keyboard and reading order agree. The photos sit in rust duotone and
 * lift to colour on hover (the Home strip's treatment, since many frames carry the old FOSSA
 * decor); the lightbox shows them in colour.
 */
export function PhotoGallery({
  groups,
  headingLevel = 2,
  showTitles = true,
  eagerCount = 0,
}: PhotoGalleryProps) {
  const copy = getGalleryCopy()
  const [selected, setSelected] = useState<string | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [origin, setOrigin] = useState<HTMLButtonElement | null>(null)

  const visible = useMemo(
    () => (selected === null ? groups : groups.filter((group) => group.id === selected)),
    [groups, selected],
  )
  const flat = useMemo<readonly LightboxFrame[]>(
    () =>
      visible.flatMap((group) =>
        group.frames.map((frame) => ({
          id: frame.id,
          photo: frame.photo,
          label: frame.label,
          removeHref: getPhotoRemovalHref(frame.photo.slug),
        })),
      ),
    [visible],
  )

  // Where each visible group starts in the lightbox's flat list, so a thumbnail opens its own frame.
  const starts = useMemo(() => {
    const result = new Map<string, number>()
    let total = 0
    for (const group of visible) {
      result.set(group.id, total)
      total += group.frames.length
    }
    return result
  }, [visible])

  const close = useCallback(() => {
    setOpen(null)
    // The dialog is gone from the page by the time this runs; hand focus back to its thumbnail.
    queueMicrotask(() => {
      origin?.focus({ preventScroll: true })
    })
  }, [origin])

  if (groups.length === 0) return <EmptyState {...getEmptyState('gallery')} />

  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <div className="flex flex-col gap-block">
      {groups.length > 1 && (
        <FilterBar
          label={copy.filters.label}
          options={groups.map((group) => ({ value: group.id, label: group.title }))}
          value={selected}
          onChange={setSelected}
          allLabel={copy.filters.all}
        />
      )}
      <FadeSwap stateKey={selected ?? 'all'} className="flex flex-col gap-block">
        {visible.map((group) => (
          <section key={group.id} aria-label={showTitles ? undefined : group.title}>
            {showTitles && (
              <header className="mb-6 flex flex-col gap-1">
                <Heading className="font-display text-h3 text-balance">{group.title}</Heading>
                {group.meta && (
                  <p className="font-mono text-label text-muted uppercase">{group.meta}</p>
                )}
              </header>
            )}
            <ul
              className="flex flex-wrap gap-2 sm:gap-3"
              onPointerEnter={() => void loadLightbox()}
              onFocus={() => void loadLightbox()}
            >
              {group.frames.map((frame, frameIndex) => {
                const position = (starts.get(group.id) ?? 0) + frameIndex
                const ratio = frame.photo.width / frame.photo.height
                return (
                  <li
                    key={frame.id}
                    style={{ flexGrow: ratio, flexBasis: `${String(ratio * ROW_REM)}rem` }}
                  >
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={(event) => {
                        setOrigin(event.currentTarget)
                        setOpen(position)
                      }}
                      className="group/card block w-full cursor-zoom-in rounded-md outline-offset-3 focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <Photo
                        photo={frame.photo}
                        sizes={photoSizes.galleryGrid}
                        aspect="native"
                        overlay="duotone"
                        priority={position < eagerCount}
                        defer={position >= eagerCount}
                        className="rounded-md"
                      />
                    </button>
                  </li>
                )
              })}
              {/* Soaks up the spare width of the last line, so its photos stay their own size. */}
              <li aria-hidden style={{ flexGrow: 1000 }} />
            </ul>
          </section>
        ))}
      </FadeSwap>

      {open !== null && (
        <Suspense fallback={null}>
          <Lightbox
            frames={flat}
            index={Math.min(open, flat.length - 1)}
            origin={origin}
            labels={copy.lightbox}
            onIndexChange={setOpen}
            onClose={close}
          />
        </Suspense>
      )}
    </div>
  )
}
