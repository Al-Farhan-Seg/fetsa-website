import type { CabinetYear } from '@/types/content'

/**
 * One object per cabinet year. To add a year, append a `CabinetYear` here with its officers; the year
 * selector, routes, ordering and archive follow with no code change. Empty until real records are
 * supplied and an officer has signed off on publishing names and portraits (PRD, "Consent and privacy").
 */
export const cabinets: readonly CabinetYear[] = []
