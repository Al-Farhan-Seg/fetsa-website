/** The OS reduced-motion preference, readable outside React (Lenis and GSAP setup need it). */
const QUERY = '(prefers-reduced-motion: reduce)'

export function prefersReducedMotion(): boolean {
  return window.matchMedia(QUERY).matches
}

export function subscribeReducedMotion(listener: () => void): () => void {
  const query = window.matchMedia(QUERY)
  query.addEventListener('change', listener)
  return () => {
    query.removeEventListener('change', listener)
  }
}
