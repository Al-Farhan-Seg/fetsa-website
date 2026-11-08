import type { SubmitResult } from './submit'

/**
 * DEV ONLY: stands in for the endpoint on a dev server. `?formmock=fail` answers with a server
 * error, `?formmock=offline` with a network failure, `?formmock=slow` takes four seconds; anything
 * else succeeds after a short wait. Dropped from the production build with its only importer.
 */
export async function mockSubmit(): Promise<SubmitResult> {
  const mode = new URLSearchParams(window.location.search).get('formmock')
  await new Promise((resolve) => setTimeout(resolve, mode === 'slow' ? 4000 : 700))
  if (mode === 'fail') return { ok: false, reason: 'server' }
  if (mode === 'offline') return { ok: false, reason: 'network' }
  return { ok: true }
}
