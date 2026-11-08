import { Reveal } from '@/components/motion/Reveal'
import { Photo } from '@/components/ui/Photo'
import { Seal } from '@/components/ui/Seal'
import { Tag } from '@/components/ui/Tag'
import type { StoryBeatView } from '@/lib/content/story'
import { cn } from '@/lib/utils/cn'

interface StoryBeatContentProps {
  beat: StoryBeatView
  /** 1-based position, shown in mono. */
  number: number
  /** The stacked stage on desktop: the photos sit smaller so a beat fits one screen. */
  staged?: boolean
}

/** One beat's text and picture. The same markup serves the pinned stage and the stacked list. */
export function StoryBeatContent({ beat, number, staged = false }: StoryBeatContentProps) {
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-label text-muted">{String(number).padStart(2, '0')}</span>
        <span className="font-mono text-label text-accent">{beat.marker}</span>
        {!beat.confirmed && <Tag>Draft</Tag>}
      </div>
      <h2 className="font-display text-h1 text-balance">{beat.title}</h2>
      <p className="max-w-prose text-lead">{beat.body}</p>
      {beat.open && <p className="max-w-prose text-body text-muted">{beat.open}</p>}
      {beat.visual === 'seal' && <Seal size={staged ? 120 : 140} className="mt-2" />}
      {beat.visual === 'photos' && beat.photoRecords.length > 0 && (
        <Reveal
          as="ul"
          stagger
          className={cn(
            'mt-2 grid grid-cols-2 gap-3',
            staged ? 'lg:grid-cols-5' : 'sm:grid-cols-3 lg:grid-cols-5',
          )}
        >
          {beat.photoRecords.map((photo) => (
            <li key={photo.slug}>
              <Photo
                photo={photo}
                sizes="(min-width: 1024px) 16vw, (min-width: 640px) 30vw, 45vw"
                className="rounded-sm"
              />
            </li>
          ))}
        </Reveal>
      )}
    </div>
  )
}
