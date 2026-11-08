import { events as realEvents } from '@/data/events'
import { eventsFixture } from '@/data/fixtures/events.fixture'
import { todayIso, yearOf } from '@/lib/utils/date'
import type { EventItem, EventStatus, EventView } from '@/types/content'

import { fixtureOn } from './fixture'
import { getPhoto } from './photos'
import { assertUnique } from './validate'

// Dev only: `?fixture=events` swaps in synthetic events (see fixture.ts). Literal false in production.
const events: readonly EventItem[] =
  import.meta.env.DEV && fixtureOn('events') ? eventsFixture : realEvents

assertUnique(
  'event slug',
  events.map((event) => event.slug),
)
for (const event of events) {
  // A bad photo slug throws here, at load time, instead of rendering a broken image.
  for (const slug of [event.cover, ...(event.gallery ?? [])]) if (slug) getPhoto(slug)
}

/** `status` is derived from the date every time, never stored, so it cannot go stale. */
export function getEventStatus(event: EventItem, now: Date = new Date()): EventStatus {
  const today = todayIso(now)
  const end = event.endDate ?? event.date
  if (end < today) return 'past'
  if (event.date > today) return 'upcoming'
  return 'ongoing'
}

function view(event: EventItem, now: Date): EventView {
  return { ...event, status: getEventStatus(event, now) }
}

/** Data-access seam for events. Every event, newest first. */
export function getEvents(now: Date = new Date()): readonly EventView[] {
  return events.map((event) => view(event, now)).sort((a, b) => b.date.localeCompare(a.date))
}

export function getEvent(slug: string, now: Date = new Date()): EventView | undefined {
  const event = events.find((entry) => entry.slug === slug)
  return event ? view(event, now) : undefined
}

/** Ongoing and upcoming events, soonest first. */
export function getUpcomingEvents(now: Date = new Date()): readonly EventView[] {
  return getEvents(now)
    .filter((event) => event.status !== 'past')
    .reverse()
}

/** Past events, newest first. */
export function getPastEvents(now: Date = new Date()): readonly EventView[] {
  return getEvents(now).filter((event) => event.status === 'past')
}

/** The Home strip: upcoming events, falling back to the most recent past ones when there are none. */
export function getFeaturedEvents(limit: number, now: Date = new Date()): readonly EventView[] {
  const upcoming = getUpcomingEvents(now)
  return (upcoming.length > 0 ? upcoming : getPastEvents(now)).slice(0, limit)
}

/** Years that have events, newest first, for the archive filter. */
export function getEventYears(): readonly number[] {
  return [...new Set(events.map((event) => yearOf(event.date)))].sort((a, b) => b - a)
}

export function getEventCategories(): readonly string[] {
  return [...new Set(events.map((event) => event.category))].sort()
}
