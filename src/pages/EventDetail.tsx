import { lazy, Suspense } from 'react'
import { useParams } from 'react-router-dom'

import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { CalendarActions } from '@/components/sections/events/EventActions'
import type { GalleryGroup } from '@/components/sections/gallery/PhotoGallery'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { EmptyState } from '@/components/ui/EmptyState'
import { Photo } from '@/components/ui/Photo'
import { Tag } from '@/components/ui/Tag'
import { TextLink } from '@/components/ui/TextLink'
import { photoSizes } from '@/data/photoSizes'
import { useNearViewport } from '@/hooks/useNearViewport'
import { getEvent } from '@/lib/content/events'
import { getEventsCopy } from '@/lib/content/pages'
import { getPhoto } from '@/lib/content/photos'
import { formatDateRange } from '@/lib/utils/date'
import type { EventStatus } from '@/types/content'

// The photo grid and its lightbox are below the fold, so they load after the page: the event's
// first visit stays inside the JS budget.
const PhotoGallery = lazy(() =>
  import('@/components/sections/gallery/PhotoGallery').then((m) => ({ default: m.PhotoGallery })),
)

// Sharing sits below the details, so it loads after the page too.
const ShareActions = lazy(() =>
  import('@/components/ui/ShareActions').then((m) => ({ default: m.ShareActions })),
)

const statusLabels: Record<EventStatus, string> = {
  upcoming: 'Upcoming',
  ongoing: 'On now',
  past: 'Past',
}

/**
 * One event: title, date and venue (each only when the data has it), the cover photo, the
 * description, the event's own photos in the lightbox gallery, and share and add-to-calendar
 * actions (the calendar only while the event is still to come). An address with no event shows a
 * designed "not found" with the way back; the shell's 404 is for routes that do not exist.
 */
export default function EventDetailPage() {
  const { slug } = useParams()
  const copy = getEventsCopy().detail
  const event = slug === undefined ? undefined : getEvent(slug)
  // The photo grid waits until it is near the screen: on a phone it would otherwise compete with
  // the cover photo for the first seconds of bandwidth.
  const [galleryRef, galleryNear] = useNearViewport<HTMLDivElement>()

  if (!event) {
    return (
      <Section surface="rust" underHeader className="min-h-dvh">
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {copy.notFoundTitle}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.notFoundLead}</p>
        <div className="mt-block">
          <ButtonLink href="/events" variant="secondary" arrow>
            {copy.back}
          </ButtonLink>
        </div>
      </Section>
    )
  }

  const cover = event.cover ? getPhoto(event.cover) : undefined
  const paragraphs = (event.body ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0)
  const about = paragraphs.length > 0 ? paragraphs : event.summary ? [event.summary] : []
  const groups: GalleryGroup[] =
    event.gallery && event.gallery.length > 0
      ? [
          {
            id: event.slug,
            title: event.title,
            frames: event.gallery.map((photo) => ({
              id: photo,
              photo: getPhoto(photo),
              label: `${event.title} · ${formatDateRange(event.date, event.endDate)}`,
            })),
          },
        ]
      : []

  return (
    <>
      <Section surface="rust" underHeader>
        <TextLink href="/events" className="inline-block min-h-6 whitespace-nowrap">
          {copy.back}
        </TextLink>
        <div className="mt-6 flex flex-wrap gap-2">
          <Tag>{event.category}</Tag>
          <Tag tone="solid" dot>
            {statusLabels[event.status]}
          </Tag>
        </div>
        <SplitHeading as="h1" on="mount" className="mt-6 font-display text-display text-balance">
          {event.title}
        </SplitHeading>
        <p className="mt-6 font-mono text-small uppercase">
          <time dateTime={event.date}>{formatDateRange(event.date, event.endDate)}</time>
          {event.venue ? <span> · {event.venue}</span> : null}
        </p>
      </Section>

      {cover && (
        <Section surface="paper" rhythm="tight" aria-label="Cover photo">
          <Reveal variant="scale">
            <Photo
              photo={cover}
              sizes={photoSizes.eventCover}
              aspect="landscape"
              priority
              className="rounded-md"
            />
          </Reveal>
          {about.length === 0 && event.status === 'past' && (
            <div className="mt-8">
              <Suspense fallback={<div className="min-h-24" />}>
                <ShareActions title={event.title} nativeLabel={copy.shareNative} headingAs="h2" />
              </Suspense>
            </div>
          )}
        </Section>
      )}

      {(about.length > 0 || event.status !== 'past') && (
        <Section
          surface="paper"
          aria-labelledby={about.length > 0 ? 'about-title' : undefined}
          aria-label={about.length > 0 ? undefined : copy.actions}
        >
          <div className="grid gap-block lg:grid-cols-3">
            {about.length > 0 && (
              <div className="lg:col-span-2">
                <SectionHeader id="about-title" title={copy.about} />
                <div className="flex max-w-prose flex-col gap-4 text-body">
                  {about.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            )}
            <div
              className={
                about.length > 0
                  ? 'flex flex-col gap-block'
                  : 'flex flex-col gap-block lg:col-span-3'
              }
            >
              {event.status !== 'past' && (
                <CalendarActions event={event} headingAs={about.length > 0 ? 'h3' : 'h2'} />
              )}
              <Suspense fallback={<div className="min-h-24" />}>
                <ShareActions
                  title={event.title}
                  nativeLabel={copy.shareNative}
                  headingAs={about.length > 0 ? 'h3' : 'h2'}
                />
              </Suspense>
            </div>
          </div>
        </Section>
      )}

      {about.length === 0 && event.status === 'past' && !cover && (
        <Section surface="paper" rhythm="tight" aria-label={copy.actions}>
          <Suspense fallback={<div className="min-h-24" />}>
            <ShareActions title={event.title} nativeLabel={copy.shareNative} headingAs="h2" />
          </Suspense>
        </Section>
      )}

      {groups.length > 0 && (
        <Section surface="obsidian" aria-labelledby="photos-title">
          <SectionHeader id="photos-title" title={copy.photos} />
          <div ref={galleryRef} className="min-h-dvh">
            {galleryNear && (
              <Suspense fallback={null}>
                <PhotoGallery groups={groups} showTitles={false} />
              </Suspense>
            )}
          </div>
        </Section>
      )}

      {about.length === 0 && groups.length === 0 && event.status === 'past' && (
        <Section surface="bone" rhythm="tight">
          <EmptyState title={copy.noDetailsTitle} description={copy.noDetailsDescription} as="h2" />
        </Section>
      )}
    </>
  )
}
