import { CalendarPlus, Check, Link2, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { getEventsCopy } from '@/lib/content/pages'
import { buildIcs, googleCalendarUrl, whatsappUrl } from '@/lib/utils/calendar'
import type { EventView } from '@/types/content'

const COPIED_MS = 2500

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

/**
 * Share: the phone's own share sheet where there is one, a copy-link button, and a WhatsApp link
 * (the place event pages are most likely to be shared). No script, no tracking.
 */
export function ShareActions({ event }: { event: EventView }) {
  const copy = getEventsCopy().detail
  const pageUrl = window.location.href
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const canShare = typeof navigator.share === 'function'

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
    },
    [],
  )

  const copyLink = () => {
    void navigator.clipboard.writeText(pageUrl).then(() => {
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setCopied(false)
      }, COPIED_MS)
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-display text-h3">{copy.share}</h3>
      <div className="flex flex-wrap gap-3">
        {canShare && (
          <Button
            variant="secondary"
            onClick={() => {
              void navigator.share({ title: event.title, url: pageUrl }).catch(() => undefined)
            }}
          >
            <Share2 aria-hidden className="size-5" />
            {copy.shareNative}
          </Button>
        )}
        <Button variant="secondary" onClick={copyLink}>
          {copied ? (
            <Check aria-hidden className="size-5" />
          ) : (
            <Link2 aria-hidden className="size-5" />
          )}
          {copy.copyLink}
        </Button>
        <ButtonLink href={whatsappUrl(event.title, pageUrl)} variant="secondary" target="_blank">
          {copy.whatsapp}
        </ButtonLink>
      </div>
      <p role="status" className="min-h-6 text-small text-muted">
        {copied ? copy.linkCopied : ''}
      </p>
    </div>
  )
}
