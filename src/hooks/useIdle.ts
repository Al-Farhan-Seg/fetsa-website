import { useEffect, useState } from 'react'

/**
 * False until the browser is idle after the first paint (or `timeoutMs` has passed), then true for
 * good. Gate below-the-fold code on it so its download does not compete with what the visitor
 * sees first.
 */
export function useIdle(timeoutMs = 2000): boolean {
  const [idle, setIdle] = useState(false)

  useEffect(() => {
    const done = () => {
      setIdle(true)
    }
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(done, { timeout: timeoutMs })
      return () => {
        window.cancelIdleCallback(id)
      }
    }
    const id = window.setTimeout(done, Math.min(timeoutMs, 1500))
    return () => {
      window.clearTimeout(id)
    }
  }, [timeoutMs])

  return idle
}
