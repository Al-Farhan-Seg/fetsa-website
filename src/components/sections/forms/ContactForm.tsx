import { useMemo } from 'react'

import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { getContactCopy } from '@/lib/content/pages'
import { contactTopics, limits, validateContact, type ContactValues } from '@/lib/forms/schema'

import { FormFrame } from './FormFrame'
import { useFormController } from './useFormController'

interface ContactFormProps {
  /** Preselects the topic, for example "photo-removal" from a gallery link. */
  initialTopic?: string
  /** The slug of a photo the visitor wants removed; it goes into the message. */
  photo?: string
  /** The name of a product the visitor is asking about; it goes into the message. */
  product?: string
}

/** The Contact form: name, email, topic, message. */
export function ContactForm({ initialTopic = '', photo, product }: ContactFormProps) {
  const copy = getContactCopy().form
  const initial = useMemo<ContactValues>(
    () => ({
      name: '',
      email: '',
      topic: contactTopics.some((topic) => topic.value === initialTopic) ? initialTopic : 'general',
      message: photo
        ? `Please remove this photo from the site: ${photo}\n`
        : product
          ? `I would like to ask about: ${product}\n`
          : '',
    }),
    [initialTopic, photo, product],
  )
  const form = useFormController('contact', initial, validateContact)
  const { values, errors, set } = form

  return (
    <FormFrame controller={form} submitLabel={copy.submit} notice={copy.notice}>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Name" required error={errors.name}>
          {(control) => (
            <Input
              name="name"
              autoComplete="name"
              maxLength={limits.name}
              value={values.name}
              onChange={(event) => {
                set('name', event.target.value)
              }}
              {...control}
            />
          )}
        </Field>
        <Field label="Email" required error={errors.email}>
          {(control) => (
            <Input
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={values.email}
              onChange={(event) => {
                set('email', event.target.value)
              }}
              {...control}
            />
          )}
        </Field>
      </div>
      <Field label="Topic" required error={errors.topic}>
        {(control) => (
          <Select
            name="topic"
            value={values.topic}
            onChange={(event) => {
              set('topic', event.target.value)
            }}
            {...control}
          >
            {contactTopics.map((topic) => (
              <option key={topic.value} value={topic.value}>
                {topic.label}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Message" required error={errors.message}>
        {(control) => (
          <Textarea
            name="message"
            maxLength={limits.message}
            value={values.message}
            onChange={(event) => {
              set('message', event.target.value)
            }}
            {...control}
          />
        )}
      </Field>
    </FormFrame>
  )
}
