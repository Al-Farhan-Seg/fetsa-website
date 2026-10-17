import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { NoPhoto } from '@/components/ui/NoPhoto'
import { Photo } from '@/components/ui/Photo'
import { crops, overlays, photoSlugs, radii, rhythmSteps, typeSteps } from '@/data/styleguide'
import { getPhoto } from '@/lib/content/photos'

import { StyleguideBlock } from './StyleguideBlock'

/** Type, rhythm, radii, depth and photography: the parts of the system that do not change by surface. */
export function StyleguideFoundations() {
  const overlayPhoto = getPhoto(photoSlugs.overlay)
  const cropPhoto = getPhoto(photoSlugs.crops)

  return (
    <Section surface="paper" id="foundations" aria-labelledby="foundations-title">
      <SectionHeader
        id="foundations-title"
        title="Foundations"
        lead="Type, rhythm, radii and photography. These do not change with the surface."
      />
      <div className="flex flex-col gap-section-tight">
        <StyleguideBlock
          title="Type scale"
          note="Eight named steps, fluid between 360 and 1440px. Resize the window to watch them move."
        >
          <ul className="flex flex-col divide-y divide-line">
            {typeSteps.map((step) => (
              <li key={step.step} className="flex flex-col gap-3 py-6 first:pt-0">
                <p className="font-mono text-label text-muted uppercase">
                  {step.step} · {step.spec}
                </p>
                <p className={step.className}>{step.sample}</p>
              </li>
            ))}
          </ul>
        </StyleguideBlock>

        <StyleguideBlock
          title="Rhythm"
          note="Fluid steps on top of Tailwind's 4px scale. Each bar is the token's height at this width."
        >
          <ul className="flex flex-col gap-4">
            {rhythmSteps.map((step) => (
              <li key={step.token} className="flex flex-col gap-2">
                <p className="font-mono text-label text-muted uppercase">
                  {step.token} · {step.spec}
                </p>
                <div aria-hidden className={`${step.className} w-full rounded-sm bg-line`} />
              </li>
            ))}
          </ul>
        </StyleguideBlock>

        <StyleguideBlock
          title="Radii and depth"
          note="Flat and hairline-drawn. The only shadow is for layers that float above the page."
        >
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {radii.map((radius) => (
              <li key={radius.token} className="flex flex-col gap-2">
                <div aria-hidden className={`h-20 border border-edge ${radius.className}`} />
                <p className="font-mono text-label text-muted uppercase">
                  {radius.token} · {radius.spec}
                </p>
              </li>
            ))}
            <li className="flex flex-col gap-2">
              <div aria-hidden className="h-20 rounded-md bg-surface shadow-float" />
              <p className="font-mono text-label text-muted uppercase">shadow-float · menus</p>
            </li>
          </ul>
        </StyleguideBlock>

        <StyleguideBlock
          title="Photography and overlays"
          note="The same frame three ways. Overlays are CSS only; nothing is baked into the files. Many frames carry the old yellow and green decor, so the duotone is worth a look."
        >
          <ul className="grid gap-block md:grid-cols-3">
            {overlays.map((option) => (
              <li key={option.overlay} className="flex flex-col gap-3">
                <div className="relative">
                  <Photo
                    photo={overlayPhoto}
                    sizes="(min-width: 768px) 30vw, 100vw"
                    aspect="landscape"
                    overlay={option.overlay}
                    className="rounded-md"
                  />
                  {option.overlay === 'scrim' && (
                    <p className="absolute bottom-0 left-0 p-4 font-display text-h3 text-white">
                      Sample caption
                    </p>
                  )}
                </div>
                <p className="font-mono text-label text-muted uppercase">
                  {option.label} · {option.note}
                </p>
              </li>
            ))}
          </ul>
        </StyleguideBlock>

        <StyleguideBlock
          title="Crops"
          note="Crops are deliberate and keep the subject in frame through the focal point in the manifest."
        >
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {crops.map((crop) => (
              <li key={crop.aspect} className="flex flex-col gap-2">
                <Photo
                  photo={cropPhoto}
                  sizes="(min-width: 768px) 22vw, 50vw"
                  aspect={crop.aspect}
                  className="rounded-md"
                />
                <p className="font-mono text-label text-muted uppercase">{crop.label}</p>
              </li>
            ))}
          </ul>
        </StyleguideBlock>

        <StyleguideBlock
          title="No photograph"
          note="Events, clubs and story beats without photography get the seal ring on the brand surface."
        >
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {crops.slice(0, 2).map((crop) => (
              <li key={crop.aspect} className="flex flex-col gap-2">
                <NoPhoto ringLabel="Photo to come" aspect={crop.aspect} className="rounded-md">
                  2026
                </NoPhoto>
                <p className="font-mono text-label text-muted uppercase">{crop.label}</p>
              </li>
            ))}
          </ul>
        </StyleguideBlock>
      </div>
    </Section>
  )
}
