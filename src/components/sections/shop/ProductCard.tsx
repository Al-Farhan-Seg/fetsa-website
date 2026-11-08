import { Card } from '@/components/ui/Card'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { NoPhoto } from '@/components/ui/NoPhoto'
import { Tag } from '@/components/ui/Tag'
import { TextLink } from '@/components/ui/TextLink'
import { getEvent } from '@/lib/content/events'
import { getShopCopy } from '@/lib/content/shopCopy'
import { formatUGX } from '@/lib/utils/format'
import type { Product } from '@/types/content'

/**
 * A product: its picture (the seal's ring when there is none), name, price in UGX and variants,
 * the event it was made for when there is one, and the order action. Orders go through the
 * contact form with the product named; there is no cart and no payment.
 */
export function ProductCard({ product }: { product: Product }) {
  const copy = getShopCopy().catalogue
  const event = product.eventSlug ? getEvent(product.eventSlug) : undefined
  const image = product.images[0]
  const meta = [formatUGX(product.priceUGX), product.variants?.join(', ')]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="flex h-full flex-col gap-4">
      <Card
        as="h3"
        title={product.name}
        media={
          image ? (
            <img
              src={image.src}
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className="aspect-4/5 size-full object-cover"
            />
          ) : (
            <NoPhoto ringLabel="FETSA" aspect="portrait" />
          )
        }
        tags={product.available ? undefined : <Tag>{copy.unavailable}</Tag>}
        meta={meta}
        className="flex-1"
      />
      {event && (
        <p className="text-small text-muted">
          {copy.forEvent} <TextLink href={`/events/${event.slug}`}>{event.title}</TextLink>
        </p>
      )}
      {product.available && (
        <div>
          <ButtonLink
            href={`/contact?topic=merchandise&product=${encodeURIComponent(product.name)}`}
            variant="secondary"
          >
            {copy.order}
          </ButtonLink>
        </div>
      )}
    </div>
  )
}
