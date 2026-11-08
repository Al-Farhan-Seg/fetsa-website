import type { EmptyStateCopy } from '@/types/content'

/** Copy for every list that can be empty. Voice: direct, warm, short, no exclamation marks. */
export const emptyStates = {
  cabinet: {
    title: 'No cabinet records yet',
    description:
      'Cabinets will appear here as they are added. If you served on one, or hold the records, get in touch.',
    stampLabel: 'No records yet',
  },
  cabinetYear: {
    title: 'No records for this year',
    description:
      'We have nothing for this year yet. If you were on this cabinet, or hold the records, get in touch.',
    stampLabel: 'No records yet',
  },
  eventsUpcoming: {
    title: 'No upcoming events listed',
    description: 'Nothing is scheduled yet. The archive has what has already happened.',
    stampLabel: 'Nothing scheduled',
  },
  eventsPast: {
    title: 'No past events listed',
    description: 'Past events will be added here as they are recorded.',
    stampLabel: 'No events yet',
  },
  news: {
    title: 'No news yet',
    description: 'Announcements will be posted here when there is something to say.',
    stampLabel: 'No news yet',
  },
  clubs: {
    title: 'No clubs listed yet',
    description: 'Clubs and committees will be listed here once they are confirmed.',
    stampLabel: 'No clubs yet',
  },
  resources: {
    title: 'No files yet',
    description: 'Handbooks, past papers and forms will be listed here with their file sizes.',
    stampLabel: 'No files yet',
  },
  noMatches: {
    title: 'Nothing matches that',
    description: 'Try another filter, or show everything.',
    stampLabel: 'No matches',
  },
  gallery: {
    title: 'No photos here yet',
    description: 'Photos will be added here once they are cleared for the web.',
    stampLabel: 'No photos yet',
  },
  shop: {
    title: 'Nothing in the shop yet',
    description: 'No merchandise is listed at the moment.',
    stampLabel: 'Nothing listed',
  },
  pillars: {
    title: 'What FETSA does is not written up yet',
    description:
      'This section will be filled in once the association has confirmed its focus areas.',
    stampLabel: 'Not written yet',
  },
} as const satisfies Record<string, EmptyStateCopy>

export type EmptyStateKey = keyof typeof emptyStates
