import type { LinkableRouteId } from '@/data/routes'

/** A link to a route. The label defaults to the route's title (src/data/routes.ts). */
export interface NavEntry {
  route: LinkableRouteId
  label?: string
}

export interface NavColumn {
  title: string
  links: readonly NavEntry[]
}

/** Header links from `lg` up (PRD navigation model). Also the first rows of the mobile menu. */
export const primaryNav: readonly NavEntry[] = [
  { route: 'about' },
  { route: 'leadership' },
  { route: 'events' },
  { route: 'gallery' },
  { route: 'resources' },
]

/** The rust call to action: a button in the header and the main button in the mobile menu. */
export const callToAction: NavEntry = { route: 'get-involved' }

/** The rest of the site, reached from the mobile menu. The footer carries it on every width. */
export const secondaryNav: readonly NavEntry[] = [
  { route: 'story' },
  { route: 'clubs', label: 'Clubs' },
  { route: 'news', label: 'News' },
  { route: 'shop', label: 'Shop' },
  { route: 'contact' },
]

/** The three link columns of the footer; the fourth column is the brand block. */
export const footerColumns: readonly NavColumn[] = [
  {
    title: 'Association',
    links: [
      { route: 'about' },
      { route: 'story' },
      { route: 'leadership' },
      { route: 'clubs', label: 'Clubs' },
    ],
  },
  {
    title: 'Student life',
    links: [
      { route: 'events' },
      { route: 'gallery' },
      { route: 'news', label: 'News' },
      { route: 'shop', label: 'Shop' },
    ],
  },
  {
    title: 'Resources',
    links: [{ route: 'resources' }, { route: 'get-involved' }, { route: 'contact' }],
  },
]

/** The five buttons on the 404 page. */
export const notFoundNav: readonly NavEntry[] = [
  { route: 'home', label: 'Home' },
  { route: 'events' },
  { route: 'leadership' },
  { route: 'get-involved' },
  { route: 'contact' },
]
