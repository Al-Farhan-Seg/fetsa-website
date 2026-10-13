/** Shown while a route chunk loads. Same landmark and height as a page, so nothing shifts. */
export function RouteFallback() {
  return <main id="main" aria-busy="true" className="min-h-dvh" />
}
