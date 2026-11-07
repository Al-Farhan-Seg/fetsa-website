import { cabinets as realCabinets } from '@/data/cabinets'
import { cabinetsFixture } from '@/data/fixtures/cabinets.fixture'
import type { CabinetYear, Officer } from '@/types/content'

import { assertUnique } from './validate'

function byRank(a: Officer, b: Officer): number {
  return a.rank - b.rank || a.name.localeCompare(b.name)
}

function validate(years: readonly CabinetYear[]): void {
  assertUnique(
    'cabinet year',
    years.map((entry) => entry.year),
  )
  assertUnique(
    'officer id',
    years.flatMap((entry) => entry.officers.map((officer) => officer.id)),
  )
  for (const entry of years) {
    for (const officer of entry.officers) {
      if (officer.year !== entry.year) {
        throw new Error(
          `Officer ${officer.id} says year ${String(officer.year)} but sits in the ${String(entry.year)} cabinet`,
        )
      }
    }
  }
}

// Dev only: `?fixture=cabinets` in the first URL swaps in synthetic cabinets so the year switch can be
// seen before real records exist. `import.meta.env.DEV` is a literal false in the production build, so
// the branch and the fixture module are dropped from it.
const cabinets: readonly CabinetYear[] =
  import.meta.env.DEV && new URLSearchParams(window.location.search).get('fixture') === 'cabinets'
    ? cabinetsFixture
    : realCabinets

validate(cabinets)

// Newest year first, officers by rank, never by array position. Computed once; the data decides everything.
const sorted: readonly CabinetYear[] = [...cabinets]
  .sort((a, b) => b.year - a.year)
  .map((entry) => ({ ...entry, officers: [...entry.officers].sort(byRank) }))

/** Data-access seam for cabinets: pages read through here, never from src/data directly. */
export function getCabinetYears(): readonly CabinetYear[] {
  return sorted
}

/** The years that have records, newest first. This is the year selector's whole input. */
export function getCabinetYearNumbers(): readonly number[] {
  return sorted.map((entry) => entry.year)
}

/** The cabinet for a year, or `undefined` when there are no records (the page shows its empty state). */
export function getCabinetYear(year: number): CabinetYear | undefined {
  return sorted.find((entry) => entry.year === year)
}

/** The newest year in the data, or `undefined` while there is none. Nothing is hardcoded. */
export function getCurrentCabinetYear(): CabinetYear | undefined {
  return sorted[0]
}

/** Reads the `:year` route parameter: a four-digit year, or `undefined` for anything else. */
export function parseYearParam(param: string | undefined): number | undefined {
  return param !== undefined && /^\d{4}$/.test(param) ? Number(param) : undefined
}

/** The first officers of the newest cabinet by rank, for the Home teaser. */
export function getCurrentOfficers(limit?: number): readonly Officer[] {
  const officers = sorted[0]?.officers ?? []
  return limit === undefined ? officers : officers.slice(0, limit)
}
