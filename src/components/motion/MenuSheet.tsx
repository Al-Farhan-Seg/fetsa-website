import { animate } from 'motion/mini'
import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'

import { useMotionMode } from '@/hooks/useMotionMode'
import { dur, distance, ease, stagger } from '@/lib/motion'

/** How many menu rows take part in the stagger; later rows share the last step. */
const MAX_STEPS = 5
/** The links start this long after the circle does, so the circle reads first. */
const ITEMS_DELAY = 0.15

interface MenuSheetProps {
  /** True while the menu is open; false starts the exit, after which `onExited` is called. */
  open: boolean
  /** The button the circle grows from and shrinks back to. */
  originRef: RefObject<HTMLElement | null>
  onExited: () => void
  id: string
  label: string
  children: ReactNode
}

type Controls = ReturnType<typeof animate>

/**
 * The mobile menu's full-screen sheet and its motion (PRD): an obsidian circle grows from the
 * trigger until it covers the viewport, then the rows marked `data-menu-item` rise in one after
 * another. Closing is faster: the rows fade together and the circle shrinks back. Everything is
 * transform and opacity. Reduced motion has no circle and no travel: the sheet fades over 0.2s.
 * Behaviour (focus, Escape, scroll lock) belongs to `useModalBehaviour`, not here.
 */
export function MenuSheet({ open, originRef, onExited, id, label, children }: MenuSheetProps) {
  const mode = useMotionMode()
  const sheetRef = useRef<HTMLDivElement>(null)
  const discRef = useRef<HTMLDivElement>(null)
  const running = useRef<Controls[]>([])
  const exited = useRef(onExited)
  const geometry = useRef({ startScale: 0 })

  useEffect(() => {
    exited.current = onExited
  })

  // Put the disc on the trigger before the first paint, so there is no frame without it.
  useLayoutEffect(() => {
    const disc = discRef.current
    const origin = originRef.current
    if (!disc || !origin) return
    const box = origin.getBoundingClientRect()
    disc.style.left = `${String(box.left + box.width / 2)}px`
    disc.style.top = `${String(box.top + box.height / 2)}px`
    // The disc's radius is 1.415 of the viewport's longer side (menu-disc in shell.css).
    const radius = 1.415 * Math.max(window.innerWidth, window.innerHeight)
    geometry.current.startScale = box.width / 2 / radius
  }, [originRef])

  useLayoutEffect(() => {
    const sheet = sheetRef.current
    const disc = discRef.current
    if (!sheet || !disc) return
    const items = [...sheet.querySelectorAll<HTMLElement>('[data-menu-item]')]
    const reduced = mode === 'reduced'
    const { startScale } = geometry.current
    let alive = true
    const play = (controls: Controls) => {
      running.current.push(controls)
      return controls
    }
    const stopAll = () => {
      for (const controls of running.current) controls.stop()
      running.current = []
    }

    if (open) {
      if (reduced) {
        disc.style.transform = 'scale(1)'
        sheet.style.opacity = '0'
        void play(animate(sheet, { opacity: [0, 1] }, { duration: dur.fade, ease: 'linear' }))
      } else {
        disc.style.willChange = 'transform'
        disc.style.transform = `scale(${String(startScale)})`
        for (const item of items) item.style.opacity = '0'
        void play(
          animate(
            disc,
            { transform: [`scale(${String(startScale)})`, 'scale(1)'] },
            { duration: dur.base, ease: ease.out },
          ),
        ).then(() => {
          if (!alive) return
          disc.style.willChange = ''
          disc.style.transform = 'scale(1)'
        })
        items.forEach((item, index) => {
          void play(
            animate(
              item,
              {
                opacity: [0, 1],
                transform: [`translateY(${String(distance.rise)}px)`, 'translateY(0px)'],
              },
              {
                duration: dur.quick,
                delay: ITEMS_DELAY + Math.min(index, MAX_STEPS) * stagger.base,
                ease: ease.out,
              },
            ),
          )
        })
      }
    } else {
      const done = () => {
        if (alive) exited.current()
      }
      if (reduced) {
        void play(animate(sheet, { opacity: 0 }, { duration: dur.fade, ease: 'linear' })).then(done)
      } else {
        disc.style.willChange = 'transform'
        for (const item of items) {
          void play(animate(item, { opacity: 0 }, { duration: dur.instant, ease: 'linear' }))
        }
        void play(
          animate(
            disc,
            { transform: `scale(${String(startScale)})` },
            { duration: dur.quick, ease: ease.inOut },
          ),
        ).then(done)
      }
    }

    return () => {
      alive = false
      stopAll()
    }
  }, [open, mode])

  return (
    <div
      ref={sheetRef}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      data-surface="obsidian"
      className="fixed inset-0 z-overlay overflow-hidden bg-transparent text-fg"
    >
      <div ref={discRef} aria-hidden className="absolute menu-disc rounded-pill bg-obsidian" />
      <div data-lenis-prevent className="relative h-full overflow-y-auto overscroll-contain">
        {children}
      </div>
    </div>
  )
}
