import { CtaBand } from '@/components/sections/home/CtaBand'
import { EventsSection } from '@/components/sections/home/EventsSection'
import { GalleryStrip } from '@/components/sections/home/GalleryStrip'
import { IdentityStatement } from '@/components/sections/home/IdentityStatement'
import { LeadershipTeaser } from '@/components/sections/home/LeadershipTeaser'
import { PillarsSection } from '@/components/sections/home/PillarsSection'

/**
 * Everything after the hero, in one chunk the Home page loads right after it first renders. It
 * is all below the fold, so it stays out of the route's initial JS (the 180KB budget). It carries
 * the photo manifest, the events and the cabinet access layer with it.
 */
export function LowerHome() {
  return (
    <>
      <IdentityStatement />
      <PillarsSection />
      <EventsSection />
      <LeadershipTeaser />
      <GalleryStrip />
      <CtaBand />
    </>
  )
}
