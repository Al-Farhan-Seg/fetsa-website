import type { RouteEntry } from '@/types/route'

/** The PRD route table (Information Architecture & Routes). Add a route here and in App.tsx only. */
export const routes = [
  { id: 'home', path: '/', title: 'Home', priority: 'P0' },
  { id: 'about', path: '/about', title: 'About', priority: 'P0' },
  { id: 'story', path: '/story', title: 'Our Story', priority: 'P1' },
  { id: 'leadership', path: '/leadership', title: 'Leadership', priority: 'P0' },
  { id: 'leadership-year', path: '/leadership/:year', title: 'Cabinet by year', priority: 'P0' },
  { id: 'clubs', path: '/clubs', title: 'Clubs & Committees', priority: 'P1' },
  { id: 'events', path: '/events', title: 'Events', priority: 'P0' },
  { id: 'event-detail', path: '/events/:slug', title: 'Event detail', priority: 'P1' },
  { id: 'gallery', path: '/gallery', title: 'Gallery', priority: 'P1' },
  { id: 'resources', path: '/resources', title: 'Resources', priority: 'P1' },
  { id: 'news', path: '/news', title: 'News & Announcements', priority: 'P2' },
  { id: 'news-article', path: '/news/:slug', title: 'News article', priority: 'P2' },
  { id: 'get-involved', path: '/get-involved', title: 'Get Involved', priority: 'P1' },
  { id: 'shop', path: '/shop', title: 'Merchandise', priority: 'P2' },
  { id: 'contact', path: '/contact', title: 'Contact', priority: 'P0' },
  { id: 'not-found', path: '*', title: 'Page not found', priority: 'P0' },
] as const satisfies readonly RouteEntry[]

export type RouteId = (typeof routes)[number]['id']

/** Routes a link can point at as they are: no URL parameter and not the catch-all. */
export type LinkableRouteId = Exclude<
  (typeof routes)[number],
  { path: `${string}:${string}` | '*' }
>['id']
