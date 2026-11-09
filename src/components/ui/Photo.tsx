import { useNearViewport } from '@/hooks/useNearViewport'
import { getPhotoUrl } from '@/lib/content/photos'
import { cn } from '@/lib/utils/cn'
import type { PhotoRecord } from '@/types/photo'

import { aspectClasses, type Aspect } from './aspect'

export type PhotoOverlay = 'none' | 'scrim' | 'duotone'

interface PhotoProps {
  photo: PhotoRecord
  /** The `sizes` attribute: how wide the image renders, so the browser picks the right file. */
  sizes: string
  aspect?: Aspect
  /**
   * `scrim` darkens the foot of the frame so text can sit on it; `duotone` greys the photo and
   * tints it rust (a CSS blend, nothing is baked into the files) and lifts to full colour when the
   * card is hovered. The old FOSSA decor in many
   * frames clashes with the palette; which one a layout uses is decided per layout.
   */
  overlay?: PhotoOverlay
  /** Above-the-fold images load at once and with high priority; everything else is lazy. */
  priority?: boolean
  /**
   * Fetch the file only when the frame is within 300px of the screen, not at the browser's own
   * (much longer) lazy distance. For long grids on a phone, where it saves most of the photo bytes
   * of a visit that never scrolls that far. The frame keeps its shape and blur meanwhile.
   */
  defer?: boolean
  className?: string
}

const overlays: Record<PhotoOverlay, string> = {
  none: '',
  scrim: 'bg-linear-to-t from-obsidian/75 via-obsidian/10 to-transparent',
  duotone:
    'bg-rust-600 mix-blend-color motion-safe:transition-opacity motion-safe:dur-quick motion-safe:group-hover/card:opacity-0',
}

/**
 * A photograph from the manifest: the WebP ladder as srcset, a blurred placeholder behind it, a
 * fixed aspect ratio so nothing shifts, and a crop that keeps the focal point in frame. The
 * caller's Card or layout supplies `group/card` if the image should lift on hover.
 */
export function Photo({
  photo,
  sizes,
  aspect = 'native',
  overlay = 'none',
  priority = false,
  defer = false,
  className,
}: PhotoProps) {
  const [frameRef, near] = useNearViewport<HTMLDivElement>('300px')
  const show = !defer || near
  const { sm, md, lg } = photo.variants
  const [x = 0.5, y = 0.5] = photo.focal
  const srcSet = [sm, md, lg].map((v) => `${getPhotoUrl(v.file)} ${String(v.width)}w`).join(', ')

  return (
    <div
      ref={frameRef}
      className={cn(
        'relative isolate overflow-hidden bg-cover bg-center',
        aspectClasses[aspect],
        className,
      )}
      style={{ backgroundImage: `url(${photo.blur})` }}
    >
      {show && (
        <img
          src={getPhotoUrl(md.file)}
          srcSet={srcSet}
          sizes={sizes}
          alt={photo.alt}
          width={lg.width}
          height={lg.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          style={{ objectPosition: `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%` }}
          className={cn(
            'size-full object-cover motion-safe:transition-transform motion-safe:dur-slow motion-safe:ease-out motion-safe:group-hover/card:scale-105',
            overlay === 'duotone' && 'grayscale motion-safe:group-hover/card:grayscale-0',
          )}
        />
      )}
      {/* Until the file is fetched, the alt text still names the frame for a screen reader. */}
      {!show && <span className="sr-only">{photo.alt}</span>}
      {overlay !== 'none' && (
        <span aria-hidden className={cn('absolute inset-0', overlays[overlay])} />
      )}
    </div>
  )
}
