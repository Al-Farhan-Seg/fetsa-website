import { useEffect, useRef, type RefObject } from 'react'

import { lockScroll, unlockScroll } from '@/lib/scroll'

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface ModalOptions {
  /** True from the moment the modal opens until it starts to close. */
  active: boolean
  /** The modal's root: Tab stays inside it. */
  containerRef: RefObject<HTMLElement | null>
  /** Gets focus when the modal closes. */
  returnFocusRef: RefObject<HTMLElement | null>
  onClose: () => void
}

/**
 * What a modal owes the keyboard (PRD accessibility): scroll frozen, focus moved in, Tab wrapping
 * at both ends, Escape to close, focus handed back to the opener. The rest of the page is made
 * `inert` by the caller. Used by the mobile menu; the gallery lightbox will reuse it.
 */
export function useModalBehaviour({ active, containerRef, returnFocusRef, onClose }: ModalOptions) {
  // The latest close handler, so callers can pass an inline function without re-running the effect.
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    if (!active) return
    const container = containerRef.current
    if (!container) return
    const returnTo = returnFocusRef.current

    lockScroll()
    const start = container.querySelector<HTMLElement>('[data-autofocus]')
    ;(start ?? container.querySelector<HTMLElement>(FOCUSABLE))?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const stops = [...container.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = stops[0]
      const last = stops[stops.length - 1]
      if (!first || !last) return
      const current = document.activeElement
      if (event.shiftKey && (current === first || !container.contains(current))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (current === last || !container.contains(current))) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      unlockScroll()
      returnTo?.focus({ preventScroll: true })
    }
  }, [active, containerRef, returnFocusRef])
}
