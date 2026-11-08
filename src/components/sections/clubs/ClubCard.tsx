import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'

import { initialsOf } from '@/components/sections/leadership/OfficerCard'
import { NoPhoto } from '@/components/ui/NoPhoto'
import { SmartLink } from '@/components/ui/SmartLink'
import { Tag } from '@/components/ui/Tag'
import { getClubsCopy } from '@/lib/content/pages'
import { cn } from '@/lib/utils/cn'
import type { Club } from '@/types/content'

/**
 * One club or committee: its logo, or the seal's ring round its initials when there is none, the
 * type, name and purpose. A card with a contact or links has a details button that opens them in
 * place (the PRD's expand-in-place: no route of its own and no dialog); a card with nothing more
 * to show has no button.
 */
export function ClubCard({ club }: { club: Club }) {
  const copy = getClubsCopy()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const hasDetails =
    club.contact !== undefined || (club.socials !== undefined && club.socials.length > 0)
  const type = copy.categoryLabels[club.category] ?? club.category

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-md border border-line">
      {club.logo ? (
        <img
          src={club.logo.src}
          width={club.logo.width}
          height={club.logo.height}
          alt={club.logo.alt}
          loading="lazy"
          decoding="async"
          className="aspect-video w-full object-contain p-6"
        />
      ) : (
        <NoPhoto ringLabel={type} aspect="landscape">
          {initialsOf(club.name)}
        </NoPhoto>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <Tag>{type}</Tag>
        </div>
        <h3 className="font-display text-h3 text-balance">{club.name}</h3>
        <p className="text-body text-muted">{club.purpose}</p>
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
            <div id={panelId} hidden={!open}>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-small">
                {club.contact && (
                  <li>
                    <SmartLink
                      href={club.contact.includes('@') ? `mailto:${club.contact}` : club.contact}
                      className="underline underline-offset-4"
                    >
                      {club.contact}
                    </SmartLink>
                  </li>
                )}
                {club.socials?.map((social) => (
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
