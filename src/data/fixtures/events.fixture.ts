import type { EventItem } from '@/types/content'

/**
 * DEV ONLY, synthetic. Two events in 2099 (one with a photo, one without, to show the ring
 * fallback) and two past events (2024 and 2023, in different categories), so the Upcoming list, the archive
 * filters and the calendar and share actions can be checked. Loads only with `?fixture=events` on a
 * dev server. Not a record of anything.
 */
export const eventsFixture: readonly EventItem[] = [
  {
    slug: 'sample-open-day',
    title: 'Sample open day (fixture)',
    date: '2099-03-14',
    category: 'sample',
    venue: 'Sample venue',
    summary: 'A stand-in event with no photograph, to show the designed fallback.',
    body: 'First paragraph of a sample description.\n\nSecond paragraph of a sample description.',
  },
  {
    slug: 'sample-workshop',
    title: 'Sample workshop (fixture)',
    date: '2099-02-01',
    endDate: '2099-02-02',
    category: 'workshop',
    cover: 'ict-fest-2025-audience',
    summary: 'A stand-in two-day event with a photograph.',
  },
  {
    slug: 'sample-seminar-2023',
    title: 'Sample seminar 2023 (fixture)',
    date: '2023-09-20',
    category: 'seminar',
    summary: 'A stand-in past event under a third category and an earlier year.',
  },
  {
    slug: 'sample-meetup-2024',
    title: 'Sample meetup 2024 (fixture)',
    date: '2024-05-02',
    category: 'workshop',
    summary: 'A stand-in past event under an earlier year.',
  },
]
