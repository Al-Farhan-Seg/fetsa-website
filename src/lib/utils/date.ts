const formatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** Parses a `YYYY-MM-DD` string as a calendar date, free of any timezone shift. */
function parseIsoDate(iso: string): Date {
  const match = ISO_DATE.exec(iso)
  if (!match) throw new Error(`Not an ISO date (YYYY-MM-DD): ${iso}`)
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
}

/** The one place dates are formatted: "12 April 2025". */
export function formatDate(iso: string): string {
  return formatter.format(parseIsoDate(iso))
}

/** The calendar year of an ISO date. */
export function yearOf(iso: string): number {
  return parseIsoDate(iso).getUTCFullYear()
}

/** Today as `YYYY-MM-DD` in the visitor's local calendar. */
export function todayIso(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${String(now.getFullYear())}-${month}-${day}`
}
