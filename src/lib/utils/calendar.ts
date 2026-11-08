import type { EventItem } from '@/types/content'

import { addDaysIso, compactDate } from './date'

/** Calendar text escapes (RFC 5545): backslash, semicolon, comma and line breaks. */
function escapeText(text: string): string {
  return text
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll(/\r?\n/g, '\\n')
}

/** The event's last day, exclusive: calendars end an all-day event on the morning after it. */
function exclusiveEnd(event: EventItem): string {
  return addDaysIso(event.endDate ?? event.date, 1)
}

/**
 * An all-day `.ics` file for an event. The data holds dates, not times, so the event is all-day:
 * nothing about a start time is guessed.
 */
export function buildIcs(event: EventItem, pageUrl: string, now: Date = new Date()): string {
  const stamp = now
    .toISOString()
    .replaceAll(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FETSA//Events//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.slug}@fetsa`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compactDate(event.date)}`,
    `DTEND;VALUE=DATE:${compactDate(exclusiveEnd(event))}`,
    `SUMMARY:${escapeText(event.title)}`,
    ...(event.venue ? [`LOCATION:${escapeText(event.venue)}`] : []),
    `DESCRIPTION:${escapeText(event.summary ?? pageUrl)}`,
    `URL:${pageUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.join('\r\n')}\r\n`
}

/** A Google Calendar "add event" link, all-day, with the same fields as the `.ics`. */
export function googleCalendarUrl(event: EventItem, pageUrl: string): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${compactDate(event.date)}/${compactDate(exclusiveEnd(event))}`,
    details: event.summary ? `${event.summary}\n${pageUrl}` : pageUrl,
  })
  if (event.venue) params.set('location', event.venue)
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/** A WhatsApp share link: the text carries the title and the address. */
export function whatsappUrl(title: string, pageUrl: string): string {
  return `https://wa.me/?text=${encodeURIComponent(`${title} ${pageUrl}`)}`
}
