import type { EventItem } from '@/types/content'

/**
 * Only confirmed facts. ICT Fest 2025 is real (12 April 2025, and the 14 site photos come from it);
 * its venue and summary are not confirmed anywhere yet, so they are left out and the UI omits the line.
 */
export const events: readonly EventItem[] = [
  {
    slug: 'ict-fest-2025',
    title: 'ICT Fest 2025',
    date: '2025-04-12',
    category: 'flagship',
    cover: 'ict-fest-2025-panel-with-trophies',
    gallery: [
      'ict-fest-2025-panel-with-trophies',
      'ict-fest-2025-certificates-at-trophy-table',
      'ict-fest-2025-award-handshake',
      'ict-fest-2025-certificate-handover',
      'ict-fest-2025-plaque-handover',
      'ict-fest-2025-medal-ceremony',
      'ict-fest-2025-audience',
      'ict-fest-2025-audience-closeup',
      'ict-fest-2025-audience-laughing',
      'ict-fest-2025-competitors-waiting',
      'ict-fest-2025-competitors-reading',
      'ict-fest-2025-team-around-laptop',
      'ict-fest-2025-team-writing',
      'ict-fest-2025-hardware-huddle',
    ],
  },
]
