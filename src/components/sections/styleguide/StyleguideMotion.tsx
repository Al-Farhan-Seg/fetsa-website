import { useState, type ReactNode } from 'react'

import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Counter } from '@/components/motion/Counter'
import { MagneticButton } from '@/components/motion/MagneticButton'
import { Marquee } from '@/components/motion/Marquee'
import { Parallax } from '@/components/motion/Parallax'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { Button } from '@/components/ui/Button'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Checkbox } from '@/components/ui/Checkbox'
import { Photo } from '@/components/ui/Photo'
import { motionDemos, motionSamples, sampleNotice, type MotionDemo } from '@/data/styleguide'
import { MotionModeOverride } from '@/hooks/useMotionMode'
import { getPhoto } from '@/lib/content/photos'

const revealPhoto = getPhoto(motionSamples.photos.reveal)
const parallaxPhoto = getPhoto(motionSamples.photos.parallax)
const parallaxSubtlePhoto = getPhoto(motionSamples.photos.parallaxSubtle)

const tile = 'flex min-h-32 flex-col justify-end gap-1 rounded-md border border-edge p-6'

function Tile({ name, note }: { name: string; note: string }) {
  return (
    <>
      <p className="font-display text-h3">{name}</p>
      <p className="text-small text-muted">{note}</p>
    </>
  )
}

function RevealDemo() {
  return (
    <div className="flex flex-col gap-block">
      <div className="grid gap-4 md:grid-cols-2">
        <Reveal variant="rise" className={tile}>
          <Tile name="rise" note="Travels distance.rise and fades in." />
        </Reveal>
        <Reveal variant="fade" className={tile}>
          <Tile name="fade" note="Opacity only." />
        </Reveal>
        <Reveal variant="mask" className="rounded-md border border-edge">
          <div className="flex min-h-32 flex-col justify-end gap-1 p-6">
            <Tile name="mask" note="Rises from behind an invisible edge." />
          </div>
        </Reveal>
        <Reveal variant="scale" className="rounded-md">
          <Photo photo={revealPhoto} sizes="(min-width: 768px) 45vw, 100vw" aspect="landscape" />
        </Reveal>
      </div>
      <Reveal stagger as="ul" className="grid gap-4 md:grid-cols-3">
        {['First', 'Second', 'Third'].map((name) => (
          <li key={name} className={tile}>
            <Tile name={name} note="Children enter one after another at stagger.base." />
          </li>
        ))}
      </Reveal>
    </div>
  )
}

function SplitHeadingDemo() {
  return (
    <div className="flex flex-col gap-block">
      <SplitHeading as="h3" by="lines" className="font-display text-h1 text-balance">
        {motionSamples.statement}
      </SplitHeading>
      <SplitHeading as="h3" by="words" className="font-display text-h2 text-balance">
        {motionSamples.words}
      </SplitHeading>
      <SplitHeading as="h3" by="chars" className="font-display text-display">
        {motionSamples.chars}
      </SplitHeading>
    </div>
  )
}

function ParallaxDemo() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-2">
        <Parallax range="drift" className="aspect-4/5 rounded-md">
          <Photo
            photo={parallaxPhoto}
            sizes="(min-width: 768px) 45vw, 100vw"
            className="size-full"
          />
        </Parallax>
        <p className="font-mono text-label text-muted uppercase">drift · 120px</p>
      </div>
      <div className="flex flex-col gap-2">
        <Parallax range="subtle" className="aspect-4/5 rounded-md">
          <Photo
            photo={parallaxSubtlePhoto}
            sizes="(min-width: 768px) 45vw, 100vw"
            className="size-full"
          />
        </Parallax>
        <p className="font-mono text-label text-muted uppercase">subtle · 60px</p>
      </div>
    </div>
  )
}

function CounterDemo() {
  return (
    <ul className="grid gap-block md:grid-cols-3">
      {motionSamples.counters.map((counter) => (
        <li key={counter.label} className="flex flex-col gap-2">
          <Counter
            to={counter.to}
            prefix={counter.prefix}
            suffix={counter.suffix}
            decimals={'decimals' in counter ? counter.decimals : 0}
            grouping={'grouping' in counter ? counter.grouping : true}
            className="font-display text-h1"
          />
          <p className="text-small text-muted">{counter.label}</p>
        </li>
      ))}
    </ul>
  )
}

function MarqueeDemo() {
  return (
    <div className="flex flex-col gap-block">
      <Marquee speed="calm">
        {motionSamples.strip.map((word) => (
          <span key={word} className="font-display text-h2 whitespace-nowrap">
            {word}
          </span>
        ))}
      </Marquee>
      <Marquee speed="brisk" direction="right">
        {motionSamples.strip.map((word) => (
          <span key={word} className="font-mono text-label whitespace-nowrap uppercase">
            {word}
          </span>
        ))}
      </Marquee>
    </div>
  )
}

function MagneticDemo() {
  return (
    <div className="flex flex-wrap items-center gap-block">
      <MagneticButton strength="subtle">
        <Button>Subtle</Button>
      </MagneticButton>
      <MagneticButton strength="base">
        <Button variant="secondary">Base</Button>
      </MagneticButton>
    </div>
  )
}

function WipeDemo() {
  return (
    <ButtonLink href="/about" arrow>
      Run the wipe
    </ButtonLink>
  )
}

const demos: Record<string, () => ReactNode> = {
  reveal: RevealDemo,
  'split-heading': SplitHeadingDemo,
  parallax: ParallaxDemo,
  counter: CounterDemo,
  marquee: MarqueeDemo,
  magnetic: MagneticDemo,
  'page-transition': WipeDemo,
}

interface DemoProps {
  demo: MotionDemo
  children: ReactNode
  replays: number
  onReplay: () => void
}

function MotionDemoSection({ demo, children, replays, onReplay }: DemoProps) {
  const titleId = `${demo.id}-title`
  return (
    <Section surface={demo.surface} id={demo.id} aria-labelledby={titleId}>
      <SectionHeader
        id={titleId}
        title={demo.title}
        lead={demo.lead}
        action={
          <Button variant="secondary" size="sm" onClick={onReplay}>
            Replay
          </Button>
        }
      />
      <div className="mb-block flex flex-col gap-1">
        <p className="font-mono text-label text-muted">{demo.props}</p>
        <p className="text-small text-muted">Reduced motion: {demo.reduced}</p>
      </div>
      {/* Replay remounts the demo, so `once` triggers and mount animations run again. */}
      <div key={replays}>{children}</div>
    </Section>
  )
}

/**
 * Every motion wrapper, live. The switch previews the reduced state without touching the OS
 * setting; the real setting is honoured as well. Smooth scroll follows the OS setting only.
 */
export function StyleguideMotion() {
  const [reduced, setReduced] = useState(false)
  const [replays, setReplays] = useState<Record<string, number>>({})

  return (
    <MotionModeOverride.Provider value={reduced ? 'reduced' : null}>
      <div id="motion">
        <Section surface="obsidian" rhythm="tight" aria-labelledby="motion-title">
          <SectionHeader
            id="motion-title"
            title="Motion"
            lead="The wrapper library every page composes. Scroll down to trigger each one; Replay runs it again."
          />
          <div className="flex flex-col gap-3">
            <Checkbox
              label="Preview reduced motion"
              hint="Overrides the demos below. The real OS setting is honoured as well."
              checked={reduced}
              onChange={(event) => {
                setReduced(event.target.checked)
              }}
            />
            <p className="max-w-prose text-small text-muted">{sampleNotice}</p>
          </div>
        </Section>
        {motionDemos.map((demo) => {
          const Demo = demos[demo.id]
          return (
            <MotionDemoSection
              key={demo.id}
              demo={demo}
              replays={replays[demo.id] ?? 0}
              onReplay={() => {
                setReplays((current) => ({ ...current, [demo.id]: (current[demo.id] ?? 0) + 1 }))
              }}
            >
              {Demo ? <Demo /> : null}
            </MotionDemoSection>
          )
        })}
      </div>
    </MotionModeOverride.Provider>
  )
}
