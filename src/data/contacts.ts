/**
 * Where FETSA can be reached. EVERY ENTRY HERE IS A PLACEHOLDER (Al-Farhan's call, 2026-10-17,
 * Phase 4): made-up handles and a mailbox on the reserved `.example` domain, so the footer and
 * the mobile menu look finished. None of them exists. An entry without `href` renders as plain
 * text that leads nowhere. To go live, replace the entry with the real one and set
 * `placeholder: false` (and add `href`). `npm run check:placeholders` fails while any remain.
 */
export interface ContactEntry {
  id: string
  /** The platform or channel, as people say it. */
  label: string
  /** What is shown: a handle or an address. */
  value: string
  /** Where it goes. Omit while it is a placeholder. */
  href?: string
  placeholder: boolean
}

export const contactEmail: ContactEntry = {
  id: 'email',
  label: 'Email',
  value: 'hello@fetsa.example',
  placeholder: true,
}

export const socials: readonly ContactEntry[] = [
  { id: 'instagram', label: 'Instagram', value: '@fetsa_iuiu', placeholder: true },
  { id: 'x', label: 'X', value: '@fetsa_iuiu', placeholder: true },
  { id: 'tiktok', label: 'TikTok', value: '@fetsa.iuiu', placeholder: true },
  { id: 'youtube', label: 'YouTube', value: '@fetsaiuiu', placeholder: true },
]
