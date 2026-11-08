/**
 * Cloudflare Pages Function: receives a form submission from the site and emails it to the FETSA
 * inbox. Deploys with the site (Pages picks up `functions/`); it is NOT run by `npm run dev`, which
 * answers forms with a local mock instead. Not type-checked or linted with the app.
 *
 * Needs, in the Pages project settings:
 *   - an Email Routing "send_email" binding named SEND_EMAIL (Settings, Bindings), limited to the
 *     destination address below (it must be a verified Email Routing destination);
 *   - environment variables FORM_TO (the FETSA inbox) and FORM_FROM (an address on the same domain,
 *     for example forms@your-domain);
 *   - VITE_FORM_ENDPOINT=/api/form at build time, so the site knows forms are open.
 * Untested against Cloudflare until it is deployed (PLAN.md, Phase 10).
 */
import {
  contactTopics,
  interestAreas,
  labelOf,
  validateContact,
  validateInterest,
  validateNotify,
  yearsOfStudy,
  type ContactValues,
  type InterestValues,
  type NotifyValues,
} from '../../src/lib/forms/schema'

interface Env {
  SEND_EMAIL?: { send: (message: unknown) => Promise<void> }
  FORM_TO?: string
  FORM_FROM?: string
}

interface Body {
  kind?: unknown
  values?: unknown
  website?: unknown
  elapsedMs?: unknown
}

/** Fewer milliseconds than a person can fill in a form: treated as a bot and quietly dropped. */
const MIN_FILL_MS = 2500
const MAX_BODY = 20000

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

/** Header values may not contain line breaks: that is how header injection works. */
const header = (value: string) => value.replaceAll(/[\r\n]+/g, ' ').trim()

const asStrings = (value: unknown): Record<string, string> | null => {
  if (typeof value !== 'object' || value === null) return null
  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.some(([, item]) => typeof item !== 'string')) return null
  return Object.fromEntries(entries) as Record<string, string>
}

const utf8Base64 = (text: string) => {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function compose(kind: 'interest' | 'contact' | 'notify', values: Record<string, string>) {
  if (kind === 'notify') {
    const v = values as unknown as NotifyValues
    return {
      subject: 'Shop notify request',
      lines: [`Email: ${v.email}`, '', 'Asked to be told when merchandise is listed.'],
    }
  }
  if (kind === 'interest') {
    const v = values as unknown as InterestValues
    return {
      subject: `Interest form: ${labelOf(interestAreas, v.interest)}, ${v.name}`,
      lines: [
        `Name: ${v.name}`,
        `Email: ${v.email}`,
        `Programme: ${v.programme}`,
        `Year of study: ${labelOf(yearsOfStudy, v.yearOfStudy)}`,
        `Interested in: ${labelOf(interestAreas, v.interest)}`,
        '',
        v.message.trim() || '(no message)',
      ],
    }
  }
  const v = values as unknown as ContactValues
  return {
    subject: `Contact form: ${labelOf(contactTopics, v.topic)}, ${v.name}`,
    lines: [
      `Name: ${v.name}`,
      `Email: ${v.email}`,
      `Topic: ${labelOf(contactTopics, v.topic)}`,
      '',
      v.message,
    ],
  }
}

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request
  env: Env
}): Promise<Response> => {
  const text = await request.text()
  if (text.length > MAX_BODY) return json(400, { error: 'too-large' })

  let body: Body
  try {
    body = JSON.parse(text) as Body
  } catch {
    return json(400, { error: 'bad-json' })
  }

  const kind = body.kind
  const values = asStrings(body.values)
  if ((kind !== 'interest' && kind !== 'contact' && kind !== 'notify') || !values)
    return json(400, { error: 'bad-shape' })

  const errors =
    kind === 'interest'
      ? validateInterest(values as unknown as InterestValues)
      : kind === 'notify'
        ? validateNotify(values as unknown as NotifyValues)
        : validateContact(values as unknown as ContactValues)
  if (Object.keys(errors).length > 0) return json(400, { error: 'invalid', fields: errors })

  // Bots: a filled honeypot or an impossibly fast fill gets "sent" and nothing else.
  const elapsed = typeof body.elapsedMs === 'number' ? body.elapsedMs : 0
  if (typeof body.website === 'string' && body.website.trim() !== '') return json(200, { ok: true })
  if (elapsed < MIN_FILL_MS) return json(200, { ok: true })

  if (!env.SEND_EMAIL || !env.FORM_TO || !env.FORM_FROM)
    return json(500, { error: 'not-configured' })

  const { subject, lines } = compose(kind, values)
  const raw = [
    `From: FETSA website <${header(env.FORM_FROM)}>`,
    `To: ${header(env.FORM_TO)}`,
    `Reply-To: ${header(values.email ?? '')}`,
    `Subject: =?UTF-8?B?${utf8Base64(header(subject))}?=`,
    `Message-ID: <${crypto.randomUUID()}@${header(env.FORM_FROM).split('@')[1] ?? 'fetsa'}>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    utf8Base64(lines.join('\n')),
  ].join('\r\n')

  try {
    // Imported here so the validation above can be exercised outside the Workers runtime.
    const { EmailMessage } = (await import(/* @vite-ignore */ 'cloudflare:email')) as {
      EmailMessage: new (from: string, to: string, raw: string) => unknown
    }
    await env.SEND_EMAIL.send(new EmailMessage(env.FORM_FROM, env.FORM_TO, raw))
  } catch {
    return json(502, { error: 'send-failed' })
  }
  return json(200, { ok: true })
}
