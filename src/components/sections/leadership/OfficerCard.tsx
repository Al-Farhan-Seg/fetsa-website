import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'

import { NoPhoto } from '@/components/ui/NoPhoto'
import { SmartLink } from '@/components/ui/SmartLink'
import { getLeadershipCopy } from '@/lib/content/pages'
import { cn } from '@/lib/utils/cn'
import type { Officer } from '@/types/content'

interface OfficerCardProps {
  officer: Officer
  /** Cards with a bio, an email or socials get a details button that opens them in place. */
  expandable?: boolean
}

/** First letter of the first and last word of a name: "Sample President" gives "SP". */
export function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter((word) => word.length > 0)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

/**
 * One officer: portrait, or the seal's ring around their initials when there is none (never a
 * grey silhouette), then role, name, course and year of study. Detail opens in place, so there is
 * no dialog to trap focus in; a card with nothing to show has no button at all.
 */
export function OfficerCard({ officer, expandable = false }: OfficerCardProps) {
  const copy = getLeadershipCopy()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const hasDetails =
    expandable &&
    (officer.bio !== undefined ||
      officer.email !== undefined ||
      (officer.socials !== undefined && officer.socials.length > 0))
  const study = [officer.course, officer.yearOfStudy].filter(Boolean).join(' · ')

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-md border border-line">
      {officer.photo ? (
        <img
          src={officer.photo.src}
          width={officer.photo.width}
          height={officer.photo.height}
          alt={officer.photo.alt}
          loading="lazy"
          decoding="async"
          className="aspect-4/5 w-full object-cover max-sm:aspect-square"
        />
      ) : (
        <NoPhoto
          ringLabel={`${copy.monogramRing} ${String(officer.year)}`}
          aspect="portrait"
          className="max-sm:aspect-square"
        >
          {initialsOf(officer.name)}
        </NoPhoto>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="font-mono text-label text-muted uppercase">{officer.role}</p>
        <h3 className="font-display text-h3 text-balance">{officer.name}</h3>
        {study && <p className="text-small text-muted">{study}</p>}
        {hasDetails && (
          <>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => {
                setOpen((value) => !value)
              }}
              className="mt-auto inline-flex min-h-11 items-center gap-2 self-start rounded-pill font-display font-bold text-accent outline-offset-3 focus-visible:outline-2 focus-visible:outline-ring"
            >
              {copy.detailsLabel}
              <ChevronDown
                aria-hidden
                className={cn(
                  'size-5 transition-transform dur-quick ease-out',
                  open && 'rotate-180',
                )}
              />
            </button>
            <div id={panelId} hidden={!open} className="flex flex-col gap-3 text-body">
              {officer.bio && <p>{officer.bio}</p>}
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-small">
                {officer.email && (
                  <li>
                    <SmartLink
                      href={`mailto:${officer.email}`}
                      className="underline underline-offset-4"
                    >
                      {officer.email}
                    </SmartLink>
                  </li>
                )}
                {officer.socials?.map((social) => (
                  <li key={social.href}>
                    <SmartLink href={social.href} className="underline underline-offset-4">
                      {social.platform}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </article>
  )
}
