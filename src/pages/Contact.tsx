import { useSearchParams } from 'react-router-dom'

import { ContactList } from '@/components/layout/ContactList'
import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { ContactForm } from '@/components/sections/forms/ContactForm'
import { TextLink } from '@/components/ui/TextLink'
import { getContactCopy } from '@/lib/content/pages'
import { getRoute } from '@/lib/content/routes'

// A photo slug in the address is only ever echoed into the message box; keep it to a slug's shape.
const SLUG = /^[a-z0-9-]{1,120}$/

/**
 * Contact: the form, the channels (email and socials from the contact data, placeholders until
 * real) and the photo and name removal route. Role emails, the faculty's location and map and
 * office hours are left out until they exist; each can be added from data. Light motion.
 */
export default function ContactPage() {
  const copy = getContactCopy()
  const [params] = useSearchParams()
  const photo = params.get('photo') ?? ''
  const product = (params.get('product') ?? '').slice(0, 100)

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('contact').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
      </Section>

      <Section surface="paper" id="contact-form" aria-labelledby="form-title">
        <div className="grid gap-block lg:grid-cols-3">
          <div className="flex flex-col gap-block lg:col-span-1">
            <SectionHeader
              id="form-title"
              title={copy.form.title}
              lead={copy.form.lead}
              className="mb-0"
            />
            <div className="flex flex-col gap-3">
              <h2 className="font-display text-h3">{copy.channels.title}</h2>
              <ContactList />
            </div>
          </div>
          <div className="lg:col-span-2">
            <ContactForm
              initialTopic={params.get('topic') ?? ''}
              {...(SLUG.test(photo) ? { photo } : {})}
              {...(product ? { product } : {})}
            />
          </div>
        </div>
      </Section>

      <Section surface="bone" aria-labelledby="photos-title">
        <SectionHeader id="photos-title" title={copy.photos.title} className="mb-6" />
        <div className="flex max-w-prose flex-col gap-4 text-body">
          <p>{copy.photos.body}</p>
          <p className="text-muted">
            {copy.photos.galleryLink}{' '}
            <TextLink href="/gallery" arrow className="whitespace-nowrap">
              Open the gallery
            </TextLink>
          </p>
        </div>
      </Section>
    </>
  )
}
