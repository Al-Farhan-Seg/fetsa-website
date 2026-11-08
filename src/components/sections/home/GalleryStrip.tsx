import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Marquee } from '@/components/motion/Marquee'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Photo } from '@/components/ui/Photo'
import { getGalleryItems } from '@/lib/content/gallery'
import { getHomeCopy } from '@/lib/content/pages'
import { getPhoto } from '@/lib/content/photos'

/**
 * A band of curated frames that drifts sideways and reverses with the scroll. Duotone (rust) at
 * rest because many frames carry the old FOSSA decor; each lifts to colour on hover. Omitted
 * while the gallery data is empty.
 */
export function GalleryStrip() {
  const items = getGalleryItems(8)
  if (items.length === 0) return null
  const copy = getHomeCopy().gallery

  return (
    <Section surface="obsidian" aria-labelledby="gallery-title" className="overflow-hidden">
      <SectionHeader
        id="gallery-title"
        title={copy.title}
        lead={copy.lead}
        action={
          <ButtonLink href="/gallery" variant="secondary" arrow>
            {copy.action}
          </ButtonLink>
        }
      />
      <Marquee speed="calm" className="-mx-gutter">
        {items.map((item) => (
          <figure key={item.id} className="group/card w-72 shrink-0 sm:w-96">
            <Photo
              photo={getPhoto(item.photo)}
              sizes="(min-width: 640px) 24rem, 18rem"
              aspect="native"
              overlay="duotone"
              className="rounded-md"
            />
          </figure>
        ))}
      </Marquee>
    </Section>
  )
}
