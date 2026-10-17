import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react'
import { matchRoutes, Route, Routes, useLocation, type Location } from 'react-router-dom'

import { RouteFallback } from '@/components/layout/RouteFallback'
import { PageTransition } from '@/components/motion/PageTransition'
import { routes, type RouteId } from '@/data/routes'
import { devTools } from '@/lib/dev'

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

// Dev-only design-system reference (PRD Phase 2). `devTools` folds to `false` in the production
// build, so the import is removed and the page never reaches `dist`.
const loadStyleguide: Loader | null = devTools ? () => import('@/pages/Styleguide') : null
const Styleguide = loadStyleguide ? lazy(loadStyleguide) : null

const routeMatchers = routes.map((route) => ({ id: route.id, path: route.path }))

/** Starts fetching the code for a location, so the route wipe can wait for it. */
function preloadRoute(location: Location): Promise<unknown> {
  if (loadStyleguide && location.pathname === '/styleguide') return loadStyleguide()
  const match = matchRoutes(routeMatchers, location)?.[0]
  const id = match?.route.id
  return id ? loaders[id]() : Promise.resolve()
}

const pathnameOf = (location: Location) => location.pathname

export function App() {
  const location = useLocation()
  return (
    <PageTransition value={location} keyOf={pathnameOf} beforeSwap={preloadRoute}>
      {(shown) => (
        <Suspense fallback={<RouteFallback />}>
          <Routes location={shown}>
            {routes.map((route) => {
              const Page = pages[route.id]
              return <Route key={route.id} path={route.path} element={<Page />} />
            })}
            {Styleguide && <Route path="/styleguide" element={<Styleguide />} />}
          </Routes>
        </Suspense>
      )}
    </PageTransition>
  )
}
