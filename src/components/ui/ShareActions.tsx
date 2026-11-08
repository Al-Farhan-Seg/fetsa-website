import { Check, Link2, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { getEventsCopy } from '@/lib/content/pages'
import { whatsappUrl } from '@/lib/utils/calendar'

const COPIED_MS = 2500

interface ShareActionsProps {
  /** What is shared: the event's or the post's title. */
  title: string
  /** The label of the native share button, for example "Share this post". */
  nativeLabel: string
  /** The heading level: 3 under an h2, 2 where the section has no heading of its own. */
  headingAs?: 'h2' | 'h3'
}

/**
 * Share: the phone's own share sheet where there is one, a copy-link button, and a WhatsApp link
 * (the place event pages are most likely to be shared). No script, no tracking. Used by event
 * detail and news articles.
 */
export function ShareActions({ title, nativeLabel, headingAs: Heading = 'h3' }: ShareActionsProps) {
  const copy = getEventsCopy().detail
  const pageUrl = window.location.href
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const canShare = typeof navigator.share === 'function'

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
    },
    [],
  )

  const copyLink = () => {
    void navigator.clipboard.writeText(pageUrl).then(() => {
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setCopied(false)
      }, COPIED_MS)
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <Heading className="font-display text-h3">{copy.share}</Heading>
      <div className="flex flex-wrap gap-3">
        {canShare && (
          <Button
            variant="secondary"
            onClick={() => {
              void navigator.share({ title: title, url: pageUrl }).catch(() => undefined)
            }}
          >
            <Share2 aria-hidden className="size-5" />
            {nativeLabel}
          </Button>
        )}
        <Button variant="secondary" onClick={copyLink}>
          {copied ? (
            <Check aria-hidden className="size-5" />
          ) : (
            <Link2 aria-hidden className="size-5" />
          )}
          {copy.copyLink}
        </Button>
        <ButtonLink href={whatsappUrl(title, pageUrl)} variant="secondary" target="_blank">
          {copy.whatsapp}
        </ButtonLink>
      </div>
      <p role="status" className="min-h-6 text-small text-muted">
        {copied ? copy.linkCopied : ''}
      </p>
    </div>
  )
}
