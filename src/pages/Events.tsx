import { lazy, Suspense } from 'react'

import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { EventCard } from '@/components/sections/events/EventCard'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { EmptyState } from '@/components/ui/EmptyState'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getPastEvents, getUpcomingEvents } from '@/lib/content/events'
import { getEventsCopy } from '@/lib/content/pages'
import { getRoute } from '@/lib/content/routes'

// The archive (its filters and settle) is below the fold, so it loads after the page: the first
// visit stays inside the JS budget.
const EventsArchive = lazy(() =>
  import('@/components/sections/events/EventsArchive').then((m) => ({ default: m.EventsArchive })),
)

/**
 * Upcoming on top (a branded empty state that points to the archive when nothing is scheduled),
 * then the archive of past events, filterable by year and category once there is something to
 * filter. Light motion: a card stagger and the filter settle.
 */
export default function EventsPage() {
  const copy = getEventsCopy()
  const upcoming = getUpcomingEvents()
  const past = getPastEvents()

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('events').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
      </Section>

      <Section surface="bone" aria-labelledby="upcoming-title">
        <SectionHeader id="upcoming-title" title={copy.upcoming.title} />
        {upcoming.length === 0 ? (
          <EmptyState
            {...getEmptyState('eventsUpcoming')}
            action={
              <ButtonLink href="#archive" variant="secondary">
                See the archive
              </ButtonLink>
            }
          />
        ) : (
          <Reveal as="ul" stagger className="grid gap-block md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event) => (
              <li key={event.slug}>
                <EventCard event={event} />
              </li>
            ))}
          </Reveal>
        )}
      </Section>

      <Section surface="paper" id="archive" aria-labelledby="archive-title">
        <SectionHeader id="archive-title" title={copy.archive.title} lead={copy.archive.lead} />
        <Suspense fallback={<div className="min-h-96" />}>
          <EventsArchive events={past} />
        </Suspense>
      </Section>
    </>
  )
}
