import { Section } from '@/components/layout/Section'
import { MagneticButton } from '@/components/motion/MagneticButton'
import { Parallax } from '@/components/motion/Parallax'
import { Reveal } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Photo } from '@/components/ui/Photo'
import { getGalleryItems } from '@/lib/content/gallery'
import { getHomeCopy } from '@/lib/content/pages'
import { getPhoto } from '@/lib/content/photos'

/** The full-bleed rust call to action. A duotone photograph sits faintly behind it and drifts on desktop. */
export function CtaBand() {
  const copy = getHomeCopy().cta
  const backdrop = getGalleryItems()[1]

  return (
    <Section
      surface="rust"
      aria-labelledby="cta-title"
      className="relative isolate overflow-hidden"
    >
      {backdrop && (
        <div aria-hidden className="absolute inset-0">
          <Parallax range="subtle" className="h-full opacity-50">
            <div className="h-full">
              <Photo
                photo={getPhoto(backdrop.photo)}
                sizes="100vw"
                overlay="duotone"
                className="aspect-auto h-full"
              />
            </div>
          </Parallax>
          {/* The text sits on the left: the scrim keeps it at the brand's white-on-rust contrast. */}
          <span className="absolute inset-0 bg-linear-to-r from-rust-900 via-rust-900/80 to-transparent" />
        </div>
      )}
      <Reveal className="relative flex max-w-3xl flex-col items-start gap-6">
        <h2 id="cta-title" className="font-display text-h1 text-balance">
          {copy.title}
        </h2>
        <p className="max-w-prose text-lead">{copy.lead}</p>
        <MagneticButton>
          <ButtonLink href="/get-involved" arrow>
            {copy.action}
          </ButtonLink>
        </MagneticButton>
      </Reveal>
    </Section>
  )
}
