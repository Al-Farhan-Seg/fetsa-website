import { Section } from '@/components/layout/Section'
import { HeroSequence } from '@/components/motion/HeroSequence'
import { getHeroCopy, getSiteCopy } from '@/lib/content/site'
import { getScaffoldCopy } from '@/lib/content/scaffold'

/**
 * Phase 6 lands the hero. The rest of Home (identity statement, pillars, events, leadership,
 * gallery, call to action) is Phase 7; the paper section below is scaffolding that stands in for
 * the identity statement the hero hands off to.
 */
export default function HomePage() {
  const hero = getHeroCopy()
  return (
    <>
      <HeroSequence
        name={getSiteCopy().name}
        fullName={hero.fullName}
        ring={hero.ring}
        cue={hero.cue}
      />
      <Section surface="paper" className="min-h-dvh">
        <p className="max-w-prose text-lead text-muted">{getScaffoldCopy().building}</p>
      </Section>
    </>
  )
}
