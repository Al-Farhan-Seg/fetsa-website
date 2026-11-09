import { Section } from '@/components/layout/Section'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { PhotoGallery, type GalleryGroup } from '@/components/sections/gallery/PhotoGallery'
import { TextLink } from '@/components/ui/TextLink'
import { getGalleryGroups } from '@/lib/content/gallery'
import { getGalleryCopy } from '@/lib/content/pages'
import { getPhoto } from '@/lib/content/photos'
import { getRoute } from '@/lib/content/routes'

/**
 * Photos grouped by event or year, opening in a lightbox. The heaviest page on the site, so every
 * image is the manifest's WebP ladder, lazy, with its size known up front; the lightbox itself is a
 * separate chunk that loads on first use. Motion is the grid's entrance and the lightbox opening.
 */
export default function GalleryPage() {
  const copy = getGalleryCopy()
  const groups: GalleryGroup[] = getGalleryGroups().map((group) => ({
    id: group.id,
    title: group.title,
    ...(group.meta ? { meta: group.meta } : {}),
    frames: group.items.map((item) => ({
      id: item.id,
      photo: getPhoto(item.photo),
      label: group.label,
    })),
  }))

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('gallery').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
        <p className="mt-4">
          <TextLink href="/contact?topic=photo-removal#contact-form" arrow>
            Ask for a photo to be removed
          </TextLink>
        </p>
      </Section>
      <Section surface="obsidian" aria-label="Photos">
        <PhotoGallery groups={groups} eagerCount={3} />
      </Section>
    </>
  )
}
