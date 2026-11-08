import { Section } from '@/components/layout/Section'
import { MagneticButton } from '@/components/motion/MagneticButton'
import { Reveal } from '@/components/motion/Reveal'
import { ScrollProgress } from '@/components/motion/ScrollProgress'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { StoryTimeline } from '@/components/motion/StoryTimeline'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { getStoryCopy } from '@/lib/content/storyCopy'
import { getRoute } from '@/lib/content/routes'
import { getStoryBeats } from '@/lib/content/story'

/**
 * Our Story: a scroll-driven timeline (the page's one pinned sequence on desktop). Every beat is a
 * DRAFT built from what is on record; a beat without a confirmed date says so instead of guessing.
 * The five archive photographs are ICT Fest 2025 frames and are captioned as exactly that.
 */
export default function StoryPage() {
  const copy = getStoryCopy()
  const beats = getStoryBeats()

  return (
    <>
      <ScrollProgress />
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('story').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
        <p className="mt-4 max-w-prose font-mono text-label">{copy.draftNote}</p>
      </Section>

      <h2 id="story-timeline" className="sr-only">
        {copy.timeline.title}
      </h2>
      <StoryTimeline beats={beats} labelledBy="story-timeline" />

      <Section surface="bone" aria-labelledby="story-contribute">
        <Reveal className="flex max-w-3xl flex-col items-start gap-6">
          <h2 id="story-contribute" className="font-display text-h1 text-balance">
            {copy.contribute.title}
          </h2>
          <p className="max-w-prose text-lead">{copy.contribute.lead}</p>
          <MagneticButton>
            <ButtonLink href="/contact?topic=cabinet-records" arrow>
              {copy.contribute.action}
            </ButtonLink>
          </MagneticButton>
        </Reveal>
      </Section>
    </>
  )
}
