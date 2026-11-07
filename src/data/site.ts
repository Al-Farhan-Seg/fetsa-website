/**
 * Copy that frames the site on every page (footer and menu). Voice rules: direct, warm, short, no
 * exclamation marks (PRD). `placeholder` marks lines Al-Farhan asked for as stand-ins
 * (2026-10-17, Phase 4); `npm run check:placeholders` fails while any remain.
 */
export const siteCopy = {
  name: 'FETSA',
  description: "The students' association of the Faculty of Engineering and Technology.",
  university: 'Islamic University in Uganda',
  /** PRODUCT.md principle 2: copy never claims to speak for the association until it adopts the site. */
  unofficial: 'An independent student-built site, not yet an official FETSA channel.',
} as const

export const siteLegal = {
  /** Shown as "© {year} {holder}". */
  copyrightHolder: 'FETSA · Islamic University in Uganda',
  credit: 'Site by Al-Farhan',
  placeholder: true,
} as const

/** The 404 page. The heading is the route's title (src/data/routes.ts). */
export const notFoundCopy = {
  ring: 'Page not found',
  line: 'Nothing lives at',
  hint: 'Try one of these.',
} as const

/**
 * The Home hero (Phase 6, decisions 4 and 5). The full name is the association's real name; there
 * is no tagline, since a slogan would be a claim nobody at FETSA has made. The ring repeats the
 * words the seal carries, so it sits outside the seal.
 */
export const heroCopy = {
  fullName: 'Faculty of Engineering and Technology Students Association',
  ring: 'Faculty of Engineering and Technology · Students Association',
  cue: 'Scroll',
} as const
