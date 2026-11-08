import { useMemo } from 'react'

import { ChoiceGroup } from '@/components/ui/ChoiceGroup'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Radio } from '@/components/ui/Radio'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { getGetInvolvedCopy } from '@/lib/content/pages'
import {
  interestAreas,
  limits,
  validateInterest,
  yearsOfStudy,
  type InterestValues,
} from '@/lib/forms/schema'

import { FormFrame } from './FormFrame'
import { useFormController } from './useFormController'

interface InterestFormProps {
  /** Preselects what the visitor is keen on, for example from "Start a club". */
  initialInterest?: string
}

/** The Get Involved interest form: name, email, programme, year, what they are keen on, a message. */
export function InterestForm({ initialInterest = '' }: InterestFormProps) {
  const copy = getGetInvolvedCopy().form
  const initial = useMemo<InterestValues>(
    () => ({
      name: '',
      email: '',
      programme: '',
      yearOfStudy: '',
      interest: interestAreas.some((area) => area.value === initialInterest) ? initialInterest : '',
      message: '',
    }),
    [initialInterest],
  )
  const form = useFormController('interest', initial, validateInterest)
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
        <Field label="Programme" required error={errors.programme}>
          {(control) => (
            <Input
              name="programme"
              maxLength={limits.programme}
              value={values.programme}
              onChange={(event) => {
                set('programme', event.target.value)
              }}
              {...control}
            />
          )}
        </Field>
        <Field label="Year of study" required error={errors.yearOfStudy}>
          {(control) => (
            <Select
              name="yearOfStudy"
              value={values.yearOfStudy}
              onChange={(event) => {
                set('yearOfStudy', event.target.value)
              }}
              {...control}
            >
              <option value="">Choose a year</option>
              {yearsOfStudy.map((year) => (
                <option key={year.value} value={year.value}>
                  {year.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <ChoiceGroup legend="What are you keen on?" required error={errors.interest}>
        {interestAreas.map((area, index) => (
          <Radio
            key={area.value}
            name="interest"
            value={area.value}
            label={area.label}
            checked={values.interest === area.value}
            aria-invalid={errors.interest && index === 0 ? true : undefined}
            onChange={() => {
              set('interest', area.value)
            }}
          />
        ))}
      </ChoiceGroup>

      <Field label="Message (optional)" error={errors.message}>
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
