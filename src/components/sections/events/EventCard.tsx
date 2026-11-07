import { Card } from '@/components/ui/Card'
import { NoPhoto } from '@/components/ui/NoPhoto'
import { Photo } from '@/components/ui/Photo'
import { Tag } from '@/components/ui/Tag'
import { getPhoto } from '@/lib/content/photos'
import { formatDate, yearOf } from '@/lib/utils/date'
import type { EventStatus, EventView } from '@/types/content'

const statusLabels: Record<EventStatus, string> = {
  upcoming: 'Upcoming',
  ongoing: 'On now',
  past: 'Past',
}

interface EventCardProps {
  event: EventView
  /** `row` puts the photo beside the text from md up; use it when a card stands alone. */
  layout?: 'stack' | 'row'
}

function dateLine(event: EventView): string {
  const when = event.endDate
    ? `${formatDate(event.date)} to ${formatDate(event.endDate)}`
    : formatDate(event.date)
  // The venue is optional until confirmed: the line is simply shorter without it.
  return event.venue ? `${when} · ${event.venue}` : when
}

/**
 * An event as a card: a scrimmed photo with its status on it, or the seal's ring when there is no
 * photograph (never a grey box); the category, title and date line below. The whole card links to
 * the event. Home uses it now; the Events page (Phase 8) reuses it.
 */
export function EventCard({ event, layout = 'stack' }: EventCardProps) {
  const photo = event.cover ? getPhoto(event.cover) : undefined
  const sizes =
    layout === 'row'
      ? '(min-width: 768px) 40vw, 100vw'
      : '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw'

  const media = photo ? (
    <div className="relative">
      <Photo photo={photo} sizes={sizes} aspect="landscape" overlay="scrim" />
      <Tag tone="solid" dot className="absolute start-4 top-4">
        {statusLabels[event.status]}
      </Tag>
    </div>
  ) : (
    <NoPhoto ringLabel={event.category} aspect="landscape">
      {String(yearOf(event.date))}
    </NoPhoto>
  )

  return (
    <Card
      as="h3"
      title={event.title}
      href={`/events/${event.slug}`}
      media={media}
      tags={<Tag>{event.category}</Tag>}
      meta={dateLine(event)}
      description={event.summary}
      layout={layout}
    />
  )
}
