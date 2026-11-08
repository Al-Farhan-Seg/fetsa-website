import { CalendarPlus } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { getEventsCopy } from '@/lib/content/pages'
import { buildIcs, googleCalendarUrl } from '@/lib/utils/calendar'
import type { EventView } from '@/types/content'

function downloadIcs(event: EventView, pageUrl: string) {
  const blob = new Blob([buildIcs(event, pageUrl)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${event.slug}.ics`
  document.body.append(link)
  link.click()
  link.remove()
  // Give the browser a moment to start the download before the address is released.
  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}

/** Add to calendar: an `.ics` download and a Google Calendar link. Only for events still to come. */
export function CalendarActions({ event }: { event: EventView }) {
  const copy = getEventsCopy().detail
  const pageUrl = window.location.href
  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-display text-h3">{copy.addToCalendar}</h3>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            downloadIcs(event, pageUrl)
          }}
        >
          <CalendarPlus aria-hidden className="size-5" />
          {copy.downloadIcs}
        </Button>
        <ButtonLink href={googleCalendarUrl(event, pageUrl)} variant="secondary" target="_blank">
          {copy.googleCalendar}
        </ButtonLink>
      </div>
      <p className="text-small text-muted">{copy.allDay}</p>
    </div>
  )
}
