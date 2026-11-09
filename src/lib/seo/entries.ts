import runtimeFile from '@/assets/images/photos/runtime.json'
import { cabinets as realCabinets } from '@/data/cabinets'
import { socials } from '@/data/contacts'
import { gallery as realGallery } from '@/data/gallery'
import { events as realEvents } from '@/data/events'
import { news as realNews } from '@/data/news'
import { photoSizes } from '@/data/photoSizes'
import { routes, type RouteId } from '@/data/routes'
import { seoCopy } from '@/data/seo'
import { heroCopy, siteCopy } from '@/data/site'
import { formatDate } from '@/lib/utils/date'
import type { CabinetYear, EventItem, GalleryItem, NewsItem } from '@/types/content'

/** The content a page list is built from. Injected so a test can pass synthetic records. */
export interface SeoData {
  events: readonly EventItem[]
  news: readonly NewsItem[]
  cabinets: readonly CabinetYear[]
  gallery: readonly GalleryItem[]
}

export const seoData: SeoData = {
  events: realEvents,
  news: realNews,
  cabinets: realCabinets,
  gallery: realGallery,
}

/** The share image one page asks for. The file is `public/og/...`, made by `npm run og`. */
export interface OgImage {
  /** Site path, for example `/og/events/ict-fest-2025.jpg`. */
  path: string
  /** The photo slug the image is cropped from; omitted for the default seal image. */
  cover?: string
  /** Shown on the image for events and news. */
  label?: string
  /** A date line under the label. */
  caption?: string
  alt: string
}

export interface SeoEntry {
  /** The route table id this address belongs to, which names its page chunk. */
  routeId: RouteId
  /** URL path. `/404.html` is the file served for unknown addresses. */
  path: string
  title: string
  description: string
  og: OgImage
  /** `article` for event and news pages, `website` for the rest. */
  kind: 'website' | 'article'
  /** False for the 404 page: it is never indexed, whatever the site setting. */
  indexable: boolean
  /** A heading and short text for visitors without JavaScript. */
  noscript: { heading: string; paragraphs: readonly string[] }
  /** Structured data. Empty when the site address is not known: Google needs absolute URLs. */
  jsonLd: readonly Record<string, unknown>[]
  /**
   * The photo that is the page's largest first-screen image, which the prerender preloads so the
   * browser fetches it beside the scripts instead of after them. `sizes` is the page's own string.
   */
  lcpPhoto?: { slug: string; sizes: string }
  /** ISO date for the sitemap, when the data has one. */
  lastmod?: string
}

export interface SeoContext {
  /** `https://example.org` with no trailing slash, or undefined while the domain is open. */
  siteUrl?: string
}

export const OG_WIDTH = 1200
export const OG_HEIGHT = 630
export const DEFAULT_OG_PATH = '/og/default.jpg'

const photoAlt = new Map(runtimeFile.photos.map((photo) => [photo.slug, photo.alt]))

const titleOf = (name: string) => `${name} | ${seoCopy.suffix}`

const defaultOg = (): OgImage => ({ path: DEFAULT_OG_PATH, alt: seoCopy.defaultImageAlt })

function coverOg(
  folder: 'events' | 'news',
  slug: string,
  cover: string | undefined,
  label: string,
  caption: string,
): OgImage {
  if (!cover) return defaultOg()
  return {
    path: `/og/${folder}/${slug}.jpg`,
    cover,
    label,
    caption,
    alt: photoAlt.get(cover) ?? label,
  }
}

/** Splits a body on blank lines, the way the pages do. */
const paragraphsOf = (text: string | undefined): readonly string[] =>
  (text ?? '')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)

function breadcrumb(
  ctx: SeoContext,
  trail: readonly { name: string; path: string }[],
): Record<string, unknown>[] {
  if (!ctx.siteUrl) return []
  const base = ctx.siteUrl
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((step, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: step.name,
        item: `${base}${step.path === '/' ? '/' : step.path}`,
      })),
    },
  ]
}

const routeTitle = (id: RouteId): string => routes.find((route) => route.id === id)?.title ?? id

function organization(ctx: SeoContext): Record<string, unknown>[] {
  if (!ctx.siteUrl) return []
  // Only profiles that are real: a placeholder handle is not a profile.
  const sameAs = socials.flatMap((entry) => (!entry.placeholder && entry.href ? [entry.href] : []))
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: heroCopy.fullName,
      alternateName: siteCopy.name,
      url: `${ctx.siteUrl}/`,
      logo: `${ctx.siteUrl}/apple-touch-icon.png`,
      description: siteCopy.description,
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
  ]
}

/**
 * Event structured data needs a place, so an event with no confirmed venue gets none. Google
 * rejects an Event without a location, and inventing one would break the "no invented facts" rule.
 */
function eventLd(ctx: SeoContext, event: EventItem, imagePath: string): Record<string, unknown>[] {
  if (!ctx.siteUrl || !event.venue) return []
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.title,
      startDate: event.date,
      ...(event.endDate ? { endDate: event.endDate } : {}),
      location: { '@type': 'Place', name: event.venue },
      ...(event.summary ? { description: event.summary } : {}),
      image: [`${ctx.siteUrl}${imagePath}`],
      url: `${ctx.siteUrl}/events/${event.slug}`,
      organizer: { '@type': 'Organization', name: heroCopy.fullName, url: `${ctx.siteUrl}/` },
    },
  ]
}

function staticEntry(ctx: SeoContext, id: keyof typeof seoCopy.pages, data: SeoData): SeoEntry {
  const route = routes.find((entry) => entry.id === id)
  if (!route) throw new Error(`No route with id ${id}`)
  const description: string = seoCopy.pages[id]
  const isHome = id === 'home'
  const title = isHome ? seoCopy.homeTitle : titleOf(route.title)
  return {
    routeId: id,
    path: route.path,
    title,
    description,
    og: defaultOg(),
    kind: 'website',
    indexable: true,
    noscript: { heading: isHome ? siteCopy.name : route.title, paragraphs: [description] },
    jsonLd: isHome ? organization(ctx) : [],
    ...(id === 'gallery' ? galleryLcp(data) : {}),
  }
}

/** The Gallery's first frame, newest year first and in data order inside a year (as the page sorts). */
function galleryLcp(data: SeoData): Pick<SeoEntry, 'lcpPhoto'> {
  const first = [...data.gallery].sort((a, b) => b.year - a.year)[0]
  return first ? { lcpPhoto: { slug: first.photo, sizes: photoSizes.galleryGrid } } : {}
}

const STATIC_IDS = Object.keys(seoCopy.pages) as (keyof typeof seoCopy.pages)[]

/**
 * Every address the site answers, with what a crawler or a link preview should see. Built from the
 * route table and the data files, so a new event, post or cabinet year needs no code change.
 */
export function buildSeoEntries(ctx: SeoContext, data: SeoData = seoData): SeoEntry[] {
  const entries: SeoEntry[] = STATIC_IDS.map((id) => staticEntry(ctx, id, data))

  for (const cabinet of data.cabinets) {
    const description = `The FETSA cabinet for ${String(cabinet.year)}${cabinet.theme ? `: ${cabinet.theme}` : ''}.`
    entries.push({
      routeId: 'leadership-year',
      path: `/leadership/${String(cabinet.year)}`,
      title: titleOf(`Cabinet ${String(cabinet.year)}`),
      description,
      og: defaultOg(),
      kind: 'website',
      indexable: true,
      noscript: { heading: `Cabinet ${String(cabinet.year)}`, paragraphs: [description] },
      jsonLd: breadcrumb(ctx, [
        { name: 'Home', path: '/' },
        { name: routeTitle('leadership'), path: '/leadership' },
        { name: String(cabinet.year), path: `/leadership/${String(cabinet.year)}` },
      ]),
    })
  }

  for (const event of data.events) {
    const dated = formatDate(event.date)
    const description =
      event.summary ??
      `${event.title}: a FETSA event on ${dated}${event.venue ? ` at ${event.venue}` : ''}.`
    const og = coverOg('events', event.slug, event.cover, event.title, dated)
    entries.push({
      routeId: 'event-detail',
      path: `/events/${event.slug}`,
      title: titleOf(event.title),
      description,
      og,
      kind: 'article',
      indexable: true,
      noscript: {
        heading: event.title,
        paragraphs: [
          `${dated}${event.venue ? `, ${event.venue}` : ''}.`,
          ...(event.summary ? [event.summary] : []),
          ...paragraphsOf(event.body),
        ],
      },
      ...(event.cover ? { lcpPhoto: { slug: event.cover, sizes: photoSizes.eventCover } } : {}),
      jsonLd: [
        ...eventLd(ctx, event, og.path),
        ...breadcrumb(ctx, [
          { name: 'Home', path: '/' },
          { name: routeTitle('events'), path: '/events' },
          { name: event.title, path: `/events/${event.slug}` },
        ]),
      ],
      lastmod: event.endDate ?? event.date,
    })
  }

  for (const item of data.news) {
    const dated = formatDate(item.date)
    entries.push({
      routeId: 'news-article',
      path: `/news/${item.slug}`,
      title: titleOf(item.title),
      description: item.excerpt,
      og: coverOg('news', item.slug, item.cover, item.title, dated),
      ...(item.cover ? { lcpPhoto: { slug: item.cover, sizes: photoSizes.newsCover } } : {}),
      kind: 'article',
      indexable: true,
      noscript: {
        heading: item.title,
        paragraphs: [
          `${dated}${item.author ? `, ${item.author}` : ''}.`,
          ...paragraphsOf(item.body),
        ],
      },
      jsonLd: breadcrumb(ctx, [
        { name: 'Home', path: '/' },
        { name: routeTitle('news'), path: '/news' },
        { name: item.title, path: `/news/${item.slug}` },
      ]),
      lastmod: item.date,
    })
  }

  entries.push({
    routeId: 'not-found',
    path: '/404.html',
    title: titleOf(routeTitle('not-found')),
    description: seoCopy.notFound,
    og: defaultOg(),
    kind: 'website',
    indexable: false,
    noscript: { heading: routeTitle('not-found'), paragraphs: [seoCopy.notFound] },
    jsonLd: [],
  })

  return entries
}

/** The page title for a pathname in the browser, or undefined for an unknown address. */
export function titleForPath(pathname: string, data: SeoData = seoData): string | undefined {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const hit = buildSeoEntries({}, data).find((entry) => entry.path === clean)
  if (hit) return hit.title
  // The leadership page also answers for a year with no record: it shows the newest cabinet.
  if (/^\/leadership\/\d{4}$/.test(clean)) return titleOf(routeTitle('leadership'))
  // Anything else, including an event or post that does not exist, shows a "not found".
  return titleOf(routeTitle('not-found'))
}
