import { lazy, Suspense } from 'react'

import { HeroSequence } from '@/components/motion/HeroSequence'
import { useIdle } from '@/hooks/useIdle'
import { getHeroCopy, getSiteCopy } from '@/lib/content/site'

// Below the fold: fetched once the browser is idle after the first paint, and not part of the
// route's initial JS, so it does not compete with the hero for bandwidth.
const LowerHome = lazy(() =>
  import('@/components/sections/home/LowerHome').then((module) => ({ default: module.LowerHome })),
)

/**
 * The PRD's Home, in order: hero, then (deferred) identity statement, pillars, events, leadership teaser, gallery
 * strip, call to action. Left out on purpose: "By the numbers" (no real figures exist) and the
 * merch teaser (no merchandise exists). The leadership teaser and the gallery strip render
 * nothing while their data is empty, so a data edit brings them back.
 */
export default function HomePage() {
  const hero = getHeroCopy()
  const idle = useIdle()
  return (
    <>
      <HeroSequence
        name={getSiteCopy().name}
        fullName={hero.fullName}
        ring={hero.ring}
        cue={hero.cue}
      />
      {idle ? (
        <Suspense fallback={<div aria-hidden data-surface="paper" className="min-h-svh" />}>
          <LowerHome />
        </Suspense>
      ) : (
        <div aria-hidden data-surface="paper" className="min-h-svh" />
      )}
    </>
  )
}
