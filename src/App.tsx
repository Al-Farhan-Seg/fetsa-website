import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react'
import { Route, Routes } from 'react-router-dom'

import { RouteFallback } from '@/components/layout/RouteFallback'
import { routes, type RouteId } from '@/data/routes'

const Leadership = lazy(() => import('@/pages/Leadership'))

const pages: Record<RouteId, LazyExoticComponent<ComponentType>> = {
  home: lazy(() => import('@/pages/Home')),
  about: lazy(() => import('@/pages/About')),
  story: lazy(() => import('@/pages/Story')),
  leadership: Leadership,
  'leadership-year': Leadership,
  clubs: lazy(() => import('@/pages/Clubs')),
  events: lazy(() => import('@/pages/Events')),
  'event-detail': lazy(() => import('@/pages/EventDetail')),
  gallery: lazy(() => import('@/pages/Gallery')),
  resources: lazy(() => import('@/pages/Resources')),
  news: lazy(() => import('@/pages/News')),
  'news-article': lazy(() => import('@/pages/NewsArticle')),
  'get-involved': lazy(() => import('@/pages/GetInvolved')),
  shop: lazy(() => import('@/pages/Shop')),
  contact: lazy(() => import('@/pages/Contact')),
  'not-found': lazy(() => import('@/pages/NotFound')),
}

// Dev-only design-system reference (PRD Phase 2). `import.meta.env.DEV` is replaced by `false` in
// the production build, so the import is removed and the page never reaches `dist`.
const Styleguide = import.meta.env.DEV ? lazy(() => import('@/pages/Styleguide')) : null

export function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {routes.map((route) => {
          const Page = pages[route.id]
          return <Route key={route.id} path={route.path} element={<Page />} />
        })}
        {Styleguide && <Route path="/styleguide" element={<Styleguide />} />}
      </Routes>
    </Suspense>
  )
}
