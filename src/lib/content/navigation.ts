import {
  callToAction,
  footerColumns,
  notFoundNav,
  primaryNav,
  secondaryNav,
  type NavColumn,
  type NavEntry,
} from '@/data/navigation'
import { getRoute } from '@/lib/content/routes'

export interface NavLinkItem {
  href: string
  label: string
}

export interface NavColumnItem {
  title: string
  links: readonly NavLinkItem[]
}

/** Data-access seam: components read navigation through here, never from src/data directly. */
function resolve(entry: NavEntry): NavLinkItem {
  const route = getRoute(entry.route)
  return { href: route.path, label: entry.label ?? route.title }
}

const resolveColumn = (column: NavColumn): NavColumnItem => ({
  title: column.title,
  links: column.links.map(resolve),
})

export const getPrimaryNav = (): readonly NavLinkItem[] => primaryNav.map(resolve)
export const getCallToAction = (): NavLinkItem => resolve(callToAction)
export const getSecondaryNav = (): readonly NavLinkItem[] => secondaryNav.map(resolve)
export const getFooterColumns = (): readonly NavColumnItem[] => footerColumns.map(resolveColumn)
export const getNotFoundNav = (): readonly NavLinkItem[] => notFoundNav.map(resolve)
