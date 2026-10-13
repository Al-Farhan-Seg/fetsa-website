import { Link, useParams } from 'react-router-dom'

import type { RouteId } from '@/data/routes'
import { getLinkableRoutes, getRoute } from '@/lib/content/routes'
import { getScaffoldCopy } from '@/lib/content/scaffold'
import { cn } from '@/lib/utils/cn'

interface PlaceholderPageProps {
  routeId: RouteId
}

/**
 * Stand-in for every route until its real page lands (Phase 7 onwards).
 * The page index doubles as navigation until the Header ships in Phase 4.
 */
export function PlaceholderPage({ routeId }: PlaceholderPageProps) {
  const route = getRoute(routeId)
  const copy = getScaffoldCopy()
  // The catch-all route reports the unmatched URL as a parameter named "*"; that is not worth showing.
  const params = Object.entries(useParams()).filter(([key]) => key !== '*')
  const pages = getLinkableRoutes()

  return (
    <div
      data-surface="dark"
      className="flex min-h-dvh flex-col bg-obsidian bg-linear-to-b from-rust-900 via-obsidian via-45% to-obsidian text-bone"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 sm:px-10">
        <header className="py-6 sm:py-8">
          <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">
            FETSA
          </Link>
        </header>

        <main id="main" tabIndex={-1} className="pt-16 pb-14 sm:pt-24 md:pt-32">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-balance wrap-break-word sm:text-7xl lg:text-8xl">
            {route.title}
          </h1>
          <p className="mt-6 max-w-prose text-lg text-stone-300 sm:text-xl">
            {routeId === 'not-found' ? copy.missing : copy.building}
          </p>
          {params.length > 0 && (
            <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm text-stone-500">
              {params.map(([key, value]) => (
                <div key={key} className="flex gap-2">
                  <dt>{key}</dt>
                  <dd className="text-ember">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </main>

        <nav aria-labelledby="page-index" className="pb-16">
          <h2 id="page-index" className="text-lg font-semibold text-stone-300">
            {copy.indexTitle}
          </h2>
          <ul className="mt-4 grid gap-x-12 md:grid-cols-2">
            {pages.map((page) => {
              const current = page.id === routeId
              return (
                <li key={page.id} className="border-b border-bark-800">
                  <Link
                    to={page.path}
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      'group flex items-baseline justify-between gap-6 py-4 transition-colors dur-instant ease-out hover:text-ember',
                      current && 'text-ember',
                    )}
                  >
                    <span className="font-display text-xl font-bold transition-transform dur-instant ease-out group-hover:translate-x-1">
                      {page.title}
                    </span>
                    <span
                      className={cn(
                        'font-mono text-sm transition-colors dur-instant ease-out group-hover:text-ember',
                        current ? 'text-ember' : 'text-stone-500',
                      )}
                    >
                      {page.path}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      <footer className="border-t border-bark-800">
        <p className="mx-auto w-full max-w-5xl px-6 py-8 text-sm text-stone-500 sm:px-10">
          {copy.affiliation}
        </p>
      </footer>
    </div>
  )
}
