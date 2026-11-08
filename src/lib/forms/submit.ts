import type { FormKind, FormValues } from './schema'

/**
 * Where a form goes (Phase 8 decision 1): one JSON POST to `VITE_FORM_ENDPOINT`, which in production
 * is the Cloudflare Pages Function in `functions/api/form.ts`. No third-party form service and no
 * dependency. On a dev server with no endpoint set, a local mock answers instead, so every state can
 * be run. A production build with no endpoint has no way to send: the forms say so (`formsOpen`).
 */

const endpoint = (import.meta.env.VITE_FORM_ENDPOINT ?? '').trim()

/** True when a submission can go somewhere: an endpoint is set, or this is a dev server (mock). */
export const formsOpen: boolean = endpoint.length > 0 || import.meta.env.DEV

export type SubmitResult =
  | { ok: true }
  /** `invalid`: the server rejected the content. `network`: nothing came back. `server`: it failed. */
  | { ok: false; reason: 'invalid' | 'network' | 'server' }

export interface SubmitMeta {
  /** The hidden honeypot field: a person leaves it empty. */
  website: string
  /** Milliseconds between the form appearing and the send. The server can judge a bot by it. */
  elapsedMs: number
}

const TIMEOUT_MS = 15000

export async function submitForm<K extends FormKind>(
  kind: K,
  values: FormValues[K],
  meta: SubmitMeta,
): Promise<SubmitResult> {
  // A filled honeypot is a bot: say "sent" and send nothing, so it learns nothing.
  if (meta.website.trim().length > 0) return { ok: true }

  if (endpoint.length === 0) {
    if (import.meta.env.DEV) {
      const { mockSubmit } = await import('./mock')
      return mockSubmit()
    }
    return { ok: false, reason: 'server' }
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => {
    controller.abort()
  }, TIMEOUT_MS)
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, values, website: meta.website, elapsedMs: meta.elapsedMs }),
      signal: controller.signal,
    })
    if (response.ok) return { ok: true }
    return { ok: false, reason: response.status === 400 ? 'invalid' : 'server' }
  } catch {
    return { ok: false, reason: 'network' }
  } finally {
    window.clearTimeout(timer)
  }
}
