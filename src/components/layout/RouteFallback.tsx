/** Shown while a route chunk loads. Same height as a page, so nothing shifts. */
export function RouteFallback() {
  return <div aria-busy="true" className="min-h-dvh" />
}
