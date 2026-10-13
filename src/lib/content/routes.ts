import { routes, type RouteId } from '@/data/routes'
import type { RouteEntry } from '@/types/route'

/** Data-access seam: pages and components read routes through here, never from src/data directly. */
export function getRoutes(): readonly RouteEntry[] {
  return routes
}

export function getRoute(id: RouteId): RouteEntry {
  const entry = routes.find((route) => route.id === id)
  if (!entry) throw new Error(`Unknown route id: ${id}`)
  return entry
}

/** Routes that can be linked to as they are: no URL parameters and not the catch-all. */
export function getLinkableRoutes(): readonly RouteEntry[] {
  return routes.filter((route) => !route.path.includes(':') && route.path !== '*')
}
