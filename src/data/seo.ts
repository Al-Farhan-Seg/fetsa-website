import type { RouteId } from '@/data/routes'

/**
 * Search and sharing copy (Phase 10). Every line is taken from copy already on the pages, so it
 * claims nothing new. Event, news and cabinet pages build theirs from their own data (see
 * `src/lib/seo/entries.ts`). Descriptions run 30 to 160 characters: `npm run check:seo` enforces it.
 */
export const seoCopy = {
  /** The suffix on every inner page title: "Events | FETSA". */
  suffix: 'FETSA',
  /** Home carries the full name, since it is the page people search for. */
  homeTitle: 'FETSA — Faculty of Engineering and Technology Students Association',
  /** Alt text for the default share image, which is the seal on rust. */
  defaultImageAlt: 'The FETSA seal on a rust background.',
  /** Pages with their own words. Dynamic routes are not listed: their data supplies them. */
  pages: {
    home: "The students' association of the Faculty of Engineering and Technology at Islamic University in Uganda: events, leadership, clubs and how to take part.",
    about:
      'What FETSA aims to do for students, how the association is organised and how it relates to the faculty.',
    story:
      'The Faculty of Science had FOSA. The Faculty of Engineering and Technology has FETSA. What we can say about the road between.',
    leadership: 'Who runs FETSA this year, and who ran it before.',
    clubs: 'The clubs and committees under FETSA, and how to start one.',
    events: 'What is on at the faculty, and what has already happened.',
    gallery: 'Photos from FETSA events, cleared for the web.',
    resources: 'Handbooks, past papers and forms, with the file size shown before you download.',
    news: 'Short updates from the association, newest first.',
    'get-involved': 'Join, volunteer, stand for office or start a club.',
    shop: 'Merchandise from FETSA, when there is any.',
    contact: 'Questions, corrections and requests. Write to FETSA.',
  },
  notFound: 'Nothing lives at this address. Try one of the main pages instead.',
} as const satisfies {
  suffix: string
  homeTitle: string
  defaultImageAlt: string
  pages: Partial<Record<RouteId, string>>
  notFound: string
}
