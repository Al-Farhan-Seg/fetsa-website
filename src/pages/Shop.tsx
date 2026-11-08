import { lazy, Suspense } from 'react'

import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { ProductCard } from '@/components/sections/shop/ProductCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getShopCopy } from '@/lib/content/shopCopy'
import { getProducts } from '@/lib/content/products'
import { getRoute } from '@/lib/content/routes'

// The form kit is below the first screen's text, so it loads right after the page: the first visit
// stays inside the JS budget.
const NotifyForm = lazy(() =>
  import('@/components/sections/forms/NotifyForm').then((m) => ({ default: m.NotifyForm })),
)

/**
 * Merchandise, catalogue only (no cart, no payment). It is not known that FETSA sells anything, so
 * the page says "nothing listed yet" (never "coming soon") and offers a one-field "tell me when
 * there is something". The catalogue is built behind it and proven with the dev-only
 * `?fixture=products`. Quiet motion: a card stagger.
 */
export default function ShopPage() {
  const copy = getShopCopy()
  const products = getProducts()

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('shop').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
      </Section>

      {products.length === 0 ? (
        <Section surface="bone" aria-labelledby="notify-title">
          <div className="grid gap-block lg:grid-cols-2">
            <EmptyState {...getEmptyState('shop')} as="h2" />
            <div className="flex flex-col gap-6">
              <SectionHeader
                id="notify-title"
                title={copy.notify.title}
                lead={copy.notify.lead}
                className="mb-0"
              />
              <Suspense fallback={<div className="min-h-48" />}>
                <NotifyForm />
              </Suspense>
            </div>
          </div>
        </Section>
      ) : (
        <Section surface="paper" aria-labelledby="catalogue-title">
          <SectionHeader
            id="catalogue-title"
            title={copy.catalogue.title}
            lead={`${copy.catalogue.priceNote} ${copy.catalogue.orderNote}`}
          />
          <Reveal as="ul" stagger className="grid gap-block sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </Reveal>
        </Section>
      )}
    </>
  )
}
