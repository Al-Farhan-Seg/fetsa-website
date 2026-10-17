import { useRef, type ReactNode } from 'react'

import { useMotionMode } from '@/hooks/useMotionMode'
import { easeOut } from '@/lib/easing'
import { gsap, useGSAP } from '@/lib/gsap'
import { dur, magnet } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'

interface MagneticButtonProps {
  strength?: keyof typeof magnet
  /** An existing Button or ButtonLink. The wrapper moves it; it does not restyle it. */
  children: ReactNode
  className?: string
}

/**
 * Pulls its button toward a fine pointer a little way. It does nothing for touch, for keyboard
 * focus, or under reduced motion: the child is simply rendered in place.
 */
export function MagneticButton({ strength = 'base', children, className }: MagneticButtonProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const mode = useMotionMode()

  useGSAP(
    () => {
      const el = ref.current
      if (!el || mode === 'reduced') return
      const media = gsap.matchMedia()
      media.add('(hover: hover) and (pointer: fine)', () => {
        const toX = gsap.quickTo(el, 'x', { duration: dur.quick, ease: easeOut })
        const toY = gsap.quickTo(el, 'y', { duration: dur.quick, ease: easeOut })
        let rect = el.getBoundingClientRect()
        const enter = () => {
          rect = el.getBoundingClientRect()
        }
        const move = (event: PointerEvent) => {
          toX((event.clientX - (rect.left + rect.width / 2)) * magnet[strength])
          toY((event.clientY - (rect.top + rect.height / 2)) * magnet[strength])
        }
        const leave = () => {
          toX(0)
          toY(0)
        }
        el.addEventListener('pointerenter', enter)
        el.addEventListener('pointermove', move)
        el.addEventListener('pointerleave', leave)
        return () => {
          el.removeEventListener('pointerenter', enter)
          el.removeEventListener('pointermove', move)
          el.removeEventListener('pointerleave', leave)
          gsap.set(el, { clearProps: 'transform' })
        }
      })
      return () => {
        media.revert()
      }
    },
    { scope: ref, dependencies: [mode, strength], revertOnUpdate: true },
  )

  return (
    <span ref={ref} className={cn('inline-flex', className)}>
      {children}
    </span>
  )
}
