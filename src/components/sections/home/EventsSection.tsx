import { EventCard } from '@/components/sections/events/EventCard'
import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Reveal } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { EmptyState } from '@/components/ui/EmptyState'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getFeaturedEvents } from '@/lib/content/events'
import { getHomeCopy } from '@/lib/content/pages'

/** Two or three events from the data: upcoming ones, or the most recent when nothing is coming up. */
export function EventsSection() {
  const copy = getHomeCopy().events
  const events = getFeaturedEvents(3)
  const upcoming = events.some((event) => event.status !== 'past')
  const lead = upcoming ? copy.upcomingLead : events.length > 0 ? copy.recentLead : undefined

  return (
    <Section surface="bone" aria-labelledby="events-title">
      <SectionHeader
        id="events-title"
        title={upcoming ? copy.upcomingTitle : copy.recentTitle}
        lead={lead}
        action={
          <ButtonLink href="/events" variant="secondary" arrow>
            {copy.action}
          </ButtonLink>
        }
      />
      {events.length === 0 ? (
        <EmptyState {...getEmptyState('eventsUpcoming')} />
      ) : (
        <Reveal
          as="ul"
          stagger
          className={
            events.length === 1 ? 'grid gap-block' : 'grid gap-block md:grid-cols-2 lg:grid-cols-3'
          }
        >
          {events.map((event) => (
            <li key={event.slug}>
              <EventCard event={event} layout={events.length === 1 ? 'row' : 'stack'} />
            </li>
          ))}
        </Reveal>
      )}
    </Section>
  )
}
