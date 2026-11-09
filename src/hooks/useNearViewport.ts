import { useEffect, useRef, useState, type RefObject } from 'react'

/**
 * True once the element has come within `margin` of the viewport, and it stays true. Used to hold
 * back heavy below-the-fold content (a photo grid) so it does not compete with the first screen
 * for a phone's bandwidth. Without IntersectionObserver the content simply loads at once.
 */
export function useNearViewport<T extends Element>(
  margin = '400px',
): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (near || !element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true)
          observer.disconnect()
        }
      },
      { rootMargin: margin },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [near, margin])

  return [ref, near]
}
