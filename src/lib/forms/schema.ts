/**
 * The two forms, as plain data and pure validation. Shared by the browser and by the Cloudflare
 * Pages Function in `functions/api/form.ts`, so both sides agree on what a valid submission is.
 * No imports: the function bundles this file by relative path.
 */

export type FormKind = 'interest' | 'contact' | 'notify'

export interface Choice {
  value: string
  label: string
}

/** What someone wants to do (decision 2: not the draft pillars). */
export const interestAreas: readonly Choice[] = [
  { value: 'join', label: 'Join' },
  { value: 'volunteer', label: 'Volunteer' },
  { value: 'run-for-office', label: 'Run for office' },
  { value: 'start-a-club', label: 'Start a club' },
  { value: 'other', label: 'Something else' },
]

export const yearsOfStudy: readonly Choice[] = [
  { value: 'year-1', label: 'Year 1' },
  { value: 'year-2', label: 'Year 2' },
  { value: 'year-3', label: 'Year 3' },
  { value: 'year-4', label: 'Year 4' },
  { value: 'year-5', label: 'Year 5' },
  { value: 'other', label: 'Other' },
]

export const contactTopics: readonly Choice[] = [
  { value: 'general', label: 'General' },
  { value: 'photo-removal', label: 'Photo removal' },
  { value: 'cabinet-records', label: 'Cabinet records' },
  { value: 'merchandise', label: 'Merchandise' },
  { value: 'other', label: 'Something else' },
]

export interface InterestValues {
  name: string
  email: string
  programme: string
  yearOfStudy: string
  interest: string
  message: string
}

export interface ContactValues {
  name: string
  email: string
  topic: string
  message: string
}

/** The Shop's "tell me when there is something" form: an address and nothing else. */
export interface NotifyValues {
  email: string
}

export interface FormValues {
  interest: InterestValues
  contact: ContactValues
  notify: NotifyValues
}
export type FieldErrors<T> = Partial<Record<keyof T, string>>

export const limits = { name: 100, email: 254, programme: 120, message: 2000 } as const

// One "@", something on each side, a dot in the domain, no spaces. Deliberately loose: the only real
// test of an address is whether a reply arrives.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const isChoice = (choices: readonly Choice[], value: string) =>
  choices.some((choice) => choice.value === value)

function checkText(
  value: string,
  max: number,
  missing: string,
  tooLong: string,
  required = true,
): string | undefined {
  const trimmed = value.trim()
  if (required && trimmed.length === 0) return missing
  if (trimmed.length > max) return tooLong
  return undefined
}

function checkEmail(value: string): string | undefined {
  const trimmed = value.trim()
  if (trimmed.length === 0) return 'Enter an email address, so we can reply.'
  if (trimmed.length > limits.email || !EMAIL.test(trimmed))
    return 'Check the email address. It should look like name@example.com.'
  return undefined
}

function compact<T extends object>(errors: Partial<Record<keyof T, string | undefined>>) {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined),
  ) as FieldErrors<T>
}

export function validateInterest(values: InterestValues): FieldErrors<InterestValues> {
  return compact<InterestValues>({
    name: checkText(
      values.name,
      limits.name,
      'Enter your name.',
      `Keep your name under ${String(limits.name)} characters.`,
    ),
    email: checkEmail(values.email),
    programme: checkText(
      values.programme,
      limits.programme,
      'Enter your programme, for example the course you study.',
      `Keep this under ${String(limits.programme)} characters.`,
    ),
    yearOfStudy: isChoice(yearsOfStudy, values.yearOfStudy)
      ? undefined
      : 'Choose your year of study.',
    interest: isChoice(interestAreas, values.interest) ? undefined : 'Choose what you are keen on.',
    message: checkText(
      values.message,
      limits.message,
      '',
      `Keep your message under ${String(limits.message)} characters.`,
      false,
    ),
  })
}

export function validateContact(values: ContactValues): FieldErrors<ContactValues> {
  return compact<ContactValues>({
    name: checkText(
      values.name,
      limits.name,
      'Enter your name.',
      `Keep your name under ${String(limits.name)} characters.`,
    ),
    email: checkEmail(values.email),
    topic: isChoice(contactTopics, values.topic) ? undefined : 'Choose what this is about.',
    message: checkText(
      values.message,
      limits.message,
      'Write a message, so we know what you need.',
      `Keep your message under ${String(limits.message)} characters.`,
    ),
  })
}

export function validateNotify(values: NotifyValues): FieldErrors<NotifyValues> {
  return compact<NotifyValues>({ email: checkEmail(values.email) })
}

/** The label for a stored choice value, falling back to the value itself. */
export function labelOf(choices: readonly Choice[], value: string): string {
  return choices.find((choice) => choice.value === value)?.label ?? value
}
