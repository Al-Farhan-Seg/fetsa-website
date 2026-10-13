export type RoutePriority = 'P0' | 'P1' | 'P2'

export interface RouteEntry {
  id: string
  path: string
  title: string
  priority: RoutePriority
}
