import { animate } from 'motion/mini'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'

import { SmartLink } from '@/components/ui/SmartLink'
import { useMotionMode } from '@/hooks/useMotionMode'
import { getPhotoUrl } from '@/lib/content/photos'
import { dur, ease } from '@/lib/motion'
import { lockScroll, unlockScroll } from '@/lib/scroll'
import type { PhotoRecord } from '@/types/photo'

export interface LightboxFrame {
  id: string
  photo: PhotoRecord
  /** Shown under the photo: the event and year. Never a claim beyond the data. */
  label: string
  /** Where "ask to remove this photo" goes. */
  removeHref: string
}

export interface LightboxLabels {
  label: string
  close: string
  previous: string
  next: string
  remove: string
}

interface LightboxProps {
  frames: readonly LightboxFrame[]
  index: number
  /** The thumbnail that was opened, so the photo can grow out of it. */
  origin: HTMLElement | null
  labels: LightboxLabels
  onIndexChange: (index: number) => void
  onClose: () => void
}

/** A horizontal drag this long, and mostly sideways, is a swipe. */
const SWIPE_PX = 50
const SWIPE_RATIO = 1.5

function srcSetOf(photo: PhotoRecord): string {
  const { sm, md, lg } = photo.variants
  return [sm, md, lg].map((v) => `${getPhotoUrl(v.file)} ${String(v.width)}w`).join(', ')
}

/**
 * The gallery lightbox (PRD: keyboard navigable, swipeable, focus-trapped, opens from the
 * thumbnail). It is a native `<dialog>` opened with `showModal()`: the browser traps focus, makes
 * the page behind it inert, puts it above everything and closes on Escape (handled here so focus
 * returns to the thumbnail). Arrow keys and swipes move through the photos, wrapping at the ends.
 * Loaded on first use, not with the Gallery page. Motion owns the opening: the photo grows out of
 * its thumbnail with a FLIP; under reduced motion it is a 0.2s fade. Only transform and opacity move.
 */
export function Lightbox({ frames, index, origin, labels, onIndexChange, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  // The photo that was opened, and whether anyone has moved on from it: only the first view grows
  // out of its thumbnail (a ref, not a flag set by the effect, so StrictMode's second run still plays it).
  const initialIndex = useRef(index)
  const navigated = useRef(false)
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null)
  const reduced = useMotionMode() === 'reduced'
  const frame = frames[index]
  const count = frames.length

  // Open as a modal once, and freeze the page behind it.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    lockScroll()
    return () => {
      unlockScroll()
      if (dialog.open) dialog.close()
    }
  }, [])

  // The opening grows the photo out of its thumbnail; moving to another photo is a short fade.
  useLayoutEffect(() => {
    const image = imageRef.current
    const dialog = dialogRef.current
    if (!image || !dialog) return
    const firstOpen = !navigated.current && index === initialIndex.current

    if (reduced || !firstOpen || !origin?.isConnected) {
      const controls = animate(image, { opacity: [0, 1] }, { duration: dur.fade, ease: 'linear' })
      return () => {
        controls.cancel()
      }
    }

    const from = origin.getBoundingClientRect()
    const to = image.getBoundingClientRect()
    if (to.width === 0 || from.width === 0) return
    const scale = from.width / to.width
    const dx = from.left - to.left
    const dy = from.top - to.top
    image.style.transformOrigin = '0 0'
    const grow = animate(
      image,
      {
        transform: [
          `translate(${String(dx)}px, ${String(dy)}px) scale(${String(scale)})`,
          'translate(0px, 0px) scale(1)',
        ],
      },
      { duration: dur.base, ease: ease.out },
    )
    const fade = animate(dialog, { opacity: [0, 1] }, { duration: dur.quick, ease: 'linear' })
    return () => {
      grow.cancel()
      fade.cancel()
      image.style.transform = ''
      dialog.style.opacity = ''
    }
  }, [index, origin, reduced])

  // Keep the next and previous photos warm, so a swipe never waits.
  useEffect(() => {
    for (const offset of [1, -1]) {
      const near = frames[(index + offset + count) % count]
      if (!near || near === frame) continue
      const preload = new Image()
      preload.sizes = '100vw'
      preload.srcset = srcSetOf(near.photo)
    }
  }, [index, count, frames, frame])

  if (!frame) return null

  const step = (by: number) => {
    navigated.current = true
    onIndexChange((index + by + count) % count)
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    swipe.current = { x: event.clientX, y: event.clientY, id: event.pointerId }
  }
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipe.current
    swipe.current = null
    if (start?.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * SWIPE_RATIO) step(dx < 0 ? 1 : -1)
  }

  const { lg, md } = frame.photo.variants

  return (
    <dialog
      ref={dialogRef}
      aria-label={labels.label}
      data-surface="obsidian"
      onCancel={(event) => {
        // Escape: close through the parent, so focus goes back to the thumbnail.
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          step(1)
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault()
          step(-1)
        } else if (event.key === 'Tab') {
          // Wrap inside the dialog, so focus never leaves for the browser's own chrome.
          const stops = [...event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]')]
          const first = stops[0]
          const last = stops[stops.length - 1]
          if (!first || !last) return
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }
      }}
      className="m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden bg-surface p-0 text-fg backdrop:bg-surface"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-gutter pt-4">
          <p role="status" className="font-mono text-label text-muted uppercase">
            {String(index + 1)} / {String(count)}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="grid size-11 place-items-center rounded-pill border border-edge outline-offset-3 transition-colors dur-quick ease-out hover:border-fg hover:bg-line focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X aria-hidden className="size-6" />
          </button>
        </div>

        {/* The photo area: a click on empty space closes, a sideways drag moves on. */}
        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- the close button is the keyboard route; this is the pointer shortcut */}
        <div
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            swipe.current = null
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
          className="flex min-h-0 flex-1 touch-pan-y items-center justify-center px-gutter py-4"
        >
          <img
            key={frame.id}
            ref={imageRef}
            src={getPhotoUrl(md.file)}
            srcSet={srcSetOf(frame.photo)}
            sizes="100vw"
            alt={frame.photo.alt}
            width={lg.width}
            height={lg.height}
            decoding="async"
            draggable={false}
            className="max-h-full max-w-full rounded-sm object-contain select-none"
          />
        </div>

        <div className="flex items-center justify-between gap-4 px-gutter pb-6">
          <button
            type="button"
            onClick={() => {
              step(-1)
            }}
            aria-label={labels.previous}
            className="grid size-11 shrink-0 place-items-center rounded-pill border border-edge outline-offset-3 transition-colors dur-quick ease-out hover:border-fg hover:bg-line focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ChevronLeft aria-hidden className="size-6" />
          </button>
          <div className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
            <p className="font-mono text-label text-muted uppercase">{frame.label}</p>
            <SmartLink
              href={frame.removeHref}
              className="min-h-6 text-small text-muted underline underline-offset-4 outline-offset-3 hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              {labels.remove}
            </SmartLink>
          </div>
          <button
            type="button"
            onClick={() => {
              step(1)
            }}
            aria-label={labels.next}
            className="grid size-11 shrink-0 place-items-center rounded-pill border border-edge outline-offset-3 transition-colors dur-quick ease-out hover:border-fg hover:bg-line focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ChevronRight aria-hidden className="size-6" />
          </button>
        </div>
      </div>
    </dialog>
  )
}
