import { useParams } from 'react-router-dom'

import type { RouteId } from '@/data/routes'
import { getRoute } from '@/lib/content/routes'

interface PlaceholderPageProps {
  routeId: RouteId
}

/** Phase 0 stand-in for every route. Replaced page by page from Phase 7 onwards. */
export function PlaceholderPage({ routeId }: PlaceholderPageProps) {
  const route = getRoute(routeId)
  const params = Object.entries(useParams())

  return (
    <main
      id="main"
      tabIndex={-1}
      className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-4 px-6 py-16"
    >
      <p className="font-mono text-sm text-graphite">{route.path}</p>
      <h1 className="font-display text-4xl font-extrabold tracking-tight wrap-break-word text-rust-700 sm:text-5xl md:text-7xl">
        {route.title}
      </h1>
      {params.length > 0 && (
        <ul className="font-mono text-sm text-graphite">
          {params.map(([key, value]) => (
            <li key={key}>
              {key}: {value}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
