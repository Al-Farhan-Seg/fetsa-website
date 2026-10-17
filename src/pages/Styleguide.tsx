import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { StyleguideFoundations } from '@/components/sections/styleguide/StyleguideFoundations'
import { StyleguideKit } from '@/components/sections/styleguide/StyleguideKit'
import { StyleguideMotion } from '@/components/sections/styleguide/StyleguideMotion'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { sampleNotice, surfaceInfo } from '@/data/styleguide'

/**
 * Dev-only reference for the design system (PRD Phase 2). App.tsx registers the route only when
 * `import.meta.env.DEV` is true, so this page and everything it imports stay out of production.
 */
export default function Styleguide() {
  return (
    <>
      <Section
        surface="obsidian"
        rhythm="tight"
        underHeader
        id="top"
        aria-labelledby="styleguide-title"
      >
        <SectionHeader
          id="styleguide-title"
          as="h1"
          size="h1"
          title="Style guide"
          lead="Every primitive on every surface, with every state drawn. Dev only: it is not in the production build."
        />
        <div className="flex flex-col gap-6">
          <p className="max-w-prose text-small text-muted">{sampleNotice}</p>
          <nav aria-label="Style guide sections" className="flex flex-wrap gap-3">
            <ButtonLink href="#foundations" variant="secondary" size="sm">
              Foundations
            </ButtonLink>
            {surfaceInfo.map((info) => (
              <ButtonLink
                key={info.surface}
                href={`#${info.surface}`}
                variant="secondary"
                size="sm"
              >
                {info.title}
              </ButtonLink>
            ))}
            <ButtonLink href="#motion" variant="secondary" size="sm">
              Motion
            </ButtonLink>
          </nav>
        </div>
      </Section>
      <StyleguideFoundations />
      {surfaceInfo.map((info) => (
        <StyleguideKit key={info.surface} info={info} />
      ))}
      <StyleguideMotion />
    </>
  )
}
