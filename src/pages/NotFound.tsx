import { useLocation } from 'react-router-dom'

import { Section } from '@/components/layout/Section'
import { LampRing } from '@/components/motion/LampRing'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { getNotFoundNav } from '@/lib/content/navigation'
import { getNotFoundCopy } from '@/lib/content/site'
import { getRoute } from '@/lib/content/routes'

/** Longest stretch of the missing address worth echoing back. */
const MAX_PATH = 40

export default function NotFoundPage() {
  const { pathname } = useLocation()
  const copy = getNotFoundCopy()
  const links = getNotFoundNav()
  const missing = pathname.length > MAX_PATH ? `${pathname.slice(0, MAX_PATH - 1)}…` : pathname

  return (
    <Section
      surface="obsidian"
      underHeader
      className="min-h-dvh bg-linear-to-b from-rust-900 via-obsidian via-45% to-obsidian"
    >
      {/* The 404 is decoration: the heading below is what a screen reader gets. */}
      <div aria-hidden className="flex items-center justify-center font-display text-giant text-fg">
        <span>4</span>
        <LampRing label={copy.ring} className="mx-1 shrink-0" />
        <span>4</span>
      </div>

      <div className="mt-block flex flex-col items-center text-center">
        <SplitHeading as="h1" on="mount" className="font-display text-h1 text-balance">
          {getRoute('not-found').title}
        </SplitHeading>
        <Reveal className="mt-4">
          <p className="max-w-prose text-lead text-muted">
            {copy.line}{' '}
            <span className="font-mono text-body wrap-anywhere text-accent">{missing}</span>.{' '}
            {copy.hint}
          </p>
        </Reveal>
        <Reveal className="mt-block">
          <ul className="flex flex-wrap justify-center gap-3">
            {links.map((link, index) => (
              <li key={link.href}>
                <ButtonLink href={link.href} variant={index === 0 ? 'primary' : 'secondary'}>
                  {link.label}
                </ButtonLink>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  )
}
