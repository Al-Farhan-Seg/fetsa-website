import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { StructureDiagram } from '@/components/sections/about/StructureDiagram'
import { Card } from '@/components/ui/Card'
import { Divider } from '@/components/ui/Divider'
import { EmptyState } from '@/components/ui/EmptyState'
import { PillarIcon } from '@/components/ui/pillar-style'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getAboutCopy } from '@/lib/content/pages'
import { getPillars } from '@/lib/content/pillars'
import { getRoute } from '@/lib/content/routes'

/**
 * Who FETSA is today. Every factual line is a DRAFT from PILLARS.md until the chairman confirms
 * it. Left out on purpose: the paragraph on what the faculty covers (no source for it yet) and
 * any "congress or council" tier (it appears nowhere in the material).
 */
export default function AboutPage() {
  const copy = getAboutCopy()
  const pillars = getPillars()

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('about').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.statement}</p>
      </Section>

      <Section surface="paper" aria-labelledby="about-pillars">
        <SectionHeader id="about-pillars" title={copy.pillars.title} lead={copy.pillars.lead} />
        {pillars.length === 0 ? (
          <EmptyState {...getEmptyState('pillars')} />
        ) : (
          <Reveal as="ol" stagger>
            {pillars.map((pillar, index) => (
              <li key={pillar.id}>
                <Divider />
                <div className="grid gap-4 py-8 md:grid-cols-12 md:gap-block md:py-10">
                  <div className="flex items-center gap-4 md:col-span-3 md:self-start md:pt-3">
                    <span className="font-mono text-label text-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <PillarIcon name={pillar.icon} className="size-6 text-accent" />
                  </div>
                  <div className="flex flex-col gap-3 md:col-span-9">
                    <h3 className="font-display text-h2 text-balance">{pillar.title}</h3>
                    <p className="max-w-prose text-lead text-muted">
                      {pillar.body ?? pillar.summary}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </Reveal>
        )}
      </Section>

      <Section surface="bone" aria-labelledby="about-structure">
        <SectionHeader
          id="about-structure"
          title={copy.structure.title}
          lead={copy.structure.lead}
        />
        <StructureDiagram tiers={copy.structure.tiers} caption={copy.structure.caption} />
      </Section>

      <Section surface="paper" aria-labelledby="about-relationship">
        <div className="grid gap-block lg:grid-cols-12">
          <h2 id="about-relationship" className="font-display text-h2 text-balance lg:col-span-5">
            {copy.relationship.title}
          </h2>
          <Reveal stagger className="flex flex-col gap-5 lg:col-span-7">
            {copy.relationship.paragraphs.map((paragraph) => (
              <p key={paragraph} className="max-w-prose text-lead">
                {paragraph}
              </p>
            ))}
          </Reveal>
        </div>
      </Section>

      <Section surface="obsidian" aria-labelledby="about-direction">
        <SectionHeader id="about-direction" title={copy.direction.title} />
        <Reveal>
          <dl className="grid gap-block lg:grid-cols-2">
            <div className="flex flex-col gap-3">
              <dt className="font-mono text-label text-accent uppercase">
                {copy.direction.visionLabel}
              </dt>
              <dd className="max-w-prose text-lead">{copy.direction.vision}</dd>
            </div>
            <div className="flex flex-col gap-3">
              <dt className="font-mono text-label text-accent uppercase">
                {copy.direction.missionLabel}
              </dt>
              <dd className="max-w-prose text-lead">{copy.direction.mission}</dd>
            </div>
          </dl>
          <div className="mt-block">
            <h3 className="font-mono text-label text-accent uppercase">
              {copy.direction.valuesLabel}
            </h3>
            <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2 font-display text-h2">
              {copy.direction.values.map((value) => (
                <li key={value}>{value}</li>
              ))}
            </ul>
          </div>
        </Reveal>
      </Section>

      <Section surface="bone" aria-labelledby="about-links">
        <SectionHeader id="about-links" title={copy.links.title} />
        <Reveal as="ul" stagger className="grid gap-block md:grid-cols-3">
          {copy.links.items.map((item) => (
            <li key={item.id}>
              <Card
                as="h3"
                title={item.title}
                href={item.href}
                description={item.description}
                className="h-full"
              />
            </li>
          ))}
        </Reveal>
      </Section>
    </>
  )
}
