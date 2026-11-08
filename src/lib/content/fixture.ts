/**
 * Dev-only fixtures: `?fixture=events,clubs` in the first URL of a dev server swaps in synthetic
 * records so filters, expand-in-place and no-photo states can be seen before real content exists.
 * Callers guard with `import.meta.env.DEV &&` first, which is a literal `false` in the production
 * build, so the fixture modules are dropped from it (checked by `verify:routes`).
 */
export function fixtureOn(name: string): boolean {
  const wanted = (new URLSearchParams(window.location.search).get('fixture') ?? '').split(',')
  return wanted.includes(name) || wanted.includes('all')
}
