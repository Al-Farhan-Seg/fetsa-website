/** Fails loudly at load time when a data edit repeats a key, so a mistake never reaches a page. */
export function assertUnique(kind: string, keys: readonly (string | number)[]): void {
  const seen = new Set<string | number>()
  for (const key of keys) {
    if (seen.has(key)) throw new Error(`Duplicate ${kind}: ${String(key)}`)
    seen.add(key)
  }
}
