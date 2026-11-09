import { lazy, Suspense, useEffect, type ComponentType, type LazyExoticComponent } from 'react'
import { matchRoutes, Route, Routes, useLocation, type Location } from 'react-router-dom'

import { PageShell } from '@/components/layout/PageShell'
import { RouteFallback } from '@/components/layout/RouteFallback'
import { routes, type RouteId } from '@/data/routes'

type Loader = () => Promise<{ default: ComponentType }>

const loadLeadership: Loader = () => import('@/pages/Leadership')

const loaders: Record<RouteId, Loader> = {
  home: () => import('@/pages/Home'),
  about: () => import('@/pages/About'),
  story: () => import('@/pages/Story'),
  leadership: loadLeadership,
  'leadership-year': loadLeadership,
  clubs: () => import('@/pages/Clubs'),
  events: () => import('@/pages/Events'),
  'event-detail': () => import('@/pages/EventDetail'),
  gallery: () => import('@/pages/Gallery'),
  resources: () => import('@/pages/Resources'),
  news: () => import('@/pages/News'),
  'news-article': () => import('@/pages/NewsArticle'),
  'get-involved': () => import('@/pages/GetInvolved'),
  shop: () => import('@/pages/Shop'),
  contact: () => import('@/pages/Contact'),
  'not-found': () => import('@/pages/NotFound'),
}

const pages = Object.fromEntries(
  Object.entries(loaders).map(([id, load]) => [id, lazy(load)]),
) as Record<RouteId, LazyExoticComponent<ComponentType>>

// Dev-only design-system reference (PRD Phase 2), also in a throwaway `--mode device` build. Both
// `import.meta.env` values are replaced by literals in the production build, so the import is
// removed and the page never reaches `dist` (`check:bundle` fails if it does).
const loadStyleguide: Loader | null =
  import.meta.env.DEV || import.meta.env.MODE === 'device'
    ? () => import('@/pages/Styleguide')
    : null
const Styleguide = loadStyleguide ? lazy(loadStyleguide) : null

const routeMatchers = routes.map((route) => ({ id: route.id, path: route.path }))

/** Starts fetching the code for a location, so the route wipe can wait for it. */
function preloadRoute(location: Location): Promise<unknown> {
  if (loadStyleguide && location.pathname === '/styleguide') return loadStyleguide()
  const match = matchRoutes(routeMatchers, location)?.[0]
  const id = match?.route.id
  return id ? loaders[id]() : Promise.resolve()
}

// Years on /leadership are one page: the year switch is animated by the page itself, not wiped.
const CABINET_PATH = /^\/leadership(\/\d{4})?\/?$/
const pathnameOf = (location: Location) =>
  CABINET_PATH.test(location.pathname) ? '/leadership' : location.pathname

// Declared once, outside the component: PageTransition keeps the old page as it is until the
// wipe has covered it, and only re-renders it when the location it shows actually changes. The
// shell owns the one <main>; pages render their content inside it.
const renderPage = (shown: Location) => (
  <main id="main" tabIndex={-1}>
    <Suspense fallback={<RouteFallback />}>
      <Routes location={shown}>
        {routes.map((route) => {
          const Page = pages[route.id]
          return <Route key={route.id} path={route.path} element={<Page />} />
        })}
        {Styleguide && <Route path="/styleguide" element={<Styleguide />} />}
      </Routes>
    </Suspense>
  </main>
)

/**
 * Keeps the tab title in step with the page. The title text lives in `lib/seo/entries.ts`, loaded
 * on demand so the first visit does not carry the event and news data; the prerendered HTML
 * already holds the right title for a first load.
 */
function useDocumentTitle(pathname: string) {
  useEffect(() => {
    let current = true
    void import('@/lib/seo/entries').then(({ titleForPath }) => {
      const title = titleForPath(pathname)
      if (current && title) document.title = title
    })
    return () => {
      current = false
    }
  }, [pathname])
}

export function App() {
  const location = useLocation()
  useDocumentTitle(location.pathname)
  return (
    <PageShell value={location} keyOf={pathnameOf} beforeSwap={preloadRoute}>
      {renderPage}
    </PageShell>
  )
}
