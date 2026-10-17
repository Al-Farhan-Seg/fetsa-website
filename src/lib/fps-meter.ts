import { countLenisInstances } from '@/lib/scroll'

/*
 * Dev-only frame-rate meter for measuring on a real phone (PRD: 60fps on a mid-range Android).
 * Open any URL with `?fps`. It is built from plain DOM, not React, so it adds no render work to
 * the page it measures, and it is imported only behind the dev flag in src/main.tsx.
 *
 * It samples requestAnimationFrame. "Run scroll test" scrolls the Motion section top to bottom and
 * back at a fixed pace so runs are comparable; "Record 20s" is for scrolling by thumb. The result
 * is one line of JSON to paste back, with a verdict against the proposed bar:
 *   median frame <= 17ms, 95th percentile <= 20ms, jank (frames over 25ms) < 5%, and no frame
 *   over 50ms after the first second. A 90 or 120Hz screen is held to the same 60fps bar.
 */

const WARMUP_MS = 1000
const JANK_MS = 25
const STALL_MS = 50
const MEDIAN_MAX = 17
const P95_MAX = 20
const JANK_MAX = 0.05
const SCROLL_SPEED = 1200
const MANUAL_MS = 20_000
const COMMON_RATES = [30, 48, 50, 60, 72, 90, 120, 144]

interface LoafEntry extends PerformanceEntry {
  blockingDuration?: number
}

interface Result {
  kind: 'scroll-test' | 'thumb-scroll'
  verdict: 'PASS' | 'MARGINAL' | 'FAIL'
  frames: number
  refreshHz: number
  medianMs: number
  p95Ms: number
  worstMs: number
  jankPct: number
  stalls: number
  longAnimationFrames: number | null
  worstLongAnimationFrameMs: number | null
  build: string
  lenis: number
  pointer: string
  viewport: string
  dpr: number
  userAgent: string
}

const percentile = (sorted: readonly number[], fraction: number) =>
  sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))] ?? 0

const nearestRate = (medianMs: number) => {
  const hz = 1000 / medianMs
  return COMMON_RATES.reduce((best, rate) =>
    Math.abs(rate - hz) < Math.abs(best - hz) ? rate : best,
  )
}

function summarize(
  deltas: readonly number[],
  kind: Result['kind'],
  loaf: readonly LoafEntry[],
  supportsLoaf: boolean,
): Result {
  const sorted = [...deltas].sort((a, b) => a - b)
  const median = percentile(sorted, 0.5)
  const p95 = percentile(sorted, 0.95)
  const worst = sorted[sorted.length - 1] ?? 0
  const jank = deltas.filter((delta) => delta > JANK_MS).length / Math.max(deltas.length, 1)
  const stalls = deltas.filter((delta) => delta > STALL_MS).length
  const passes = [median <= MEDIAN_MAX, p95 <= P95_MAX, jank < JANK_MAX, stalls === 0]
  const failed = passes.filter((ok) => !ok).length
  return {
    kind,
    verdict: failed === 0 ? 'PASS' : failed === 1 && median <= MEDIAN_MAX ? 'MARGINAL' : 'FAIL',
    frames: deltas.length,
    refreshHz: nearestRate(Math.max(median, 1)),
    medianMs: Number(median.toFixed(1)),
    p95Ms: Number(p95.toFixed(1)),
    worstMs: Number(worst.toFixed(1)),
    jankPct: Number((jank * 100).toFixed(1)),
    stalls,
    longAnimationFrames: supportsLoaf ? loaf.length : null,
    worstLongAnimationFrameMs: supportsLoaf
      ? Number(Math.max(0, ...loaf.map((entry) => entry.duration)).toFixed(0))
      : null,
    build: import.meta.env.MODE,
    lenis: countLenisInstances(),
    pointer: matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse',
    viewport: `${String(innerWidth)}x${String(innerHeight)}`,
    dpr: devicePixelRatio,
    userAgent: navigator.userAgent,
  }
}

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  style: Partial<CSSStyleDeclaration> = {},
  text?: string,
) => {
  const node = document.createElement(tag)
  Object.assign(node.style, style)
  if (text !== undefined) node.textContent = text
  return node
}

function copyText(text: string) {
  if ('clipboard' in navigator && window.isSecureContext) {
    void navigator.clipboard.writeText(text)
    return
  }
  // A phone on the LAN is an insecure origin, where the async clipboard API does not exist.
  const area = el('textarea', { position: 'fixed', opacity: '0' })
  area.value = text
  document.body.append(area)
  area.select()
  // Deprecated, but the only copy that works on an insecure origin such as a LAN address.
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  document.execCommand('copy')
  area.remove()
}

export function mountFpsMeter() {
  const supportsLoaf = PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')
  const loaf: LoafEntry[] = []
  if (supportsLoaf) {
    new PerformanceObserver((list) => {
      loaf.push(...list.getEntries())
    }).observe({ type: 'long-animation-frame', buffered: false })
  }

  const panel = el('div', {
    position: 'fixed',
    insetInline: '0',
    bottom: '0',
    zIndex: 'var(--layer-cursor)',
    background: 'var(--color-obsidian)',
    color: 'var(--color-bone)',
    borderTop: '1px solid var(--color-bark-700)',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    lineHeight: '1.35',
    padding: '6px 10px',
  })
  panel.dataset.fpsMeter = ''
  const live = el('div', { whiteSpace: 'pre-wrap' })
  const verdict = el('div', {
    whiteSpace: 'pre-wrap',
    marginTop: '4px',
    color: 'var(--color-ember)',
  })
  const buttons = el('div', { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' })
  const output = el('textarea', {
    width: '100%',
    height: '56px',
    marginTop: '8px',
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
    border: '1px solid var(--color-bark-700)',
    display: 'none',
  })
  output.readOnly = true

  const button = (label: string, onClick: () => void) => {
    const b = el(
      'button',
      {
        minHeight: '40px',
        padding: '0 12px',
        background: 'var(--color-ember)',
        color: 'var(--color-obsidian)',
        border: '0',
        borderRadius: '999px',
        font: 'inherit',
        fontWeight: '600',
      },
      label,
    )
    b.type = 'button'
    b.addEventListener('click', onClick)
    buttons.append(b)
    return b
  }

  // Frames since the page loaded, for the live readout; and the recording in progress, if any.
  const recent: number[] = []
  let recording: number[] | null = null
  let recordingKind: Result['kind'] = 'scroll-test'
  let recordingStart = 0
  let onDone: (() => void) | null = null
  let lastResult = ''
  let collapseRef: (collapsed: boolean) => void = () => undefined
  let last = performance.now()

  const finish = () => {
    if (!recording) return
    const loafDuring = loaf.filter((entry) => entry.startTime >= recordingStart)
    const result = summarize(recording, recordingKind, loafDuring, supportsLoaf)
    recording = null
    collapseRef(false)
    onDone?.()
    onDone = null
    const line = JSON.stringify(result)
    output.value = line
    output.style.display = 'block'
    lastResult = line
    verdict.textContent = `${result.verdict} (${result.kind}): median ${String(result.medianMs)}ms, p95 ${String(result.p95Ms)}ms, worst ${String(result.worstMs)}ms, jank ${String(result.jankPct)}%, frames over ${String(STALL_MS)}ms: ${String(result.stalls)}, ${String(result.refreshHz)}Hz screen`
  }

  const frame = (now: number) => {
    const delta = now - last
    last = now
    recent.push(delta)
    if (recent.length > 120) recent.shift()
    if (recording && now - recordingStart > WARMUP_MS) recording.push(delta)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)

  const start = (kind: Result['kind'], done: (() => void) | null = null) => {
    recording = []
    recordingKind = kind
    recordingStart = performance.now()
    onDone = done
    collapseRef(true)
    verdict.textContent =
      kind === 'scroll-test'
        ? 'Scroll test running...'
        : 'Recording: scroll by thumb for 20 seconds...'
  }

  const runScrollTest = () => {
    if (recording) return
    const region = document.getElementById('motion')
    const from = region ? region.getBoundingClientRect().top + scrollY : 0
    const to = region
      ? from + region.offsetHeight - innerHeight
      : document.documentElement.scrollHeight - innerHeight
    window.scrollTo(0, from)
    let leg: 'down' | 'up' = 'down'
    let y = from
    let previous = performance.now()
    // Wait out the warm-up inside the recording, then walk the page at a fixed pace.
    start('scroll-test')
    const step = (now: number) => {
      const seconds = (now - previous) / 1000
      previous = now
      if (now - recordingStart > WARMUP_MS) {
        y += (leg === 'down' ? 1 : -1) * SCROLL_SPEED * seconds
        if (leg === 'down' && y >= to) leg = 'up'
        else if (leg === 'up' && y <= from) {
          window.scrollTo(0, from)
          finish()
          return
        }
        window.scrollTo(0, y)
      }
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  button('Run scroll test', runScrollTest)
  button('Record 20s thumb scroll', () => {
    if (recording) return
    start('thumb-scroll')
    setTimeout(finish, MANUAL_MS + WARMUP_MS)
  })
  const copy = button('Copy result', () => {
    if (!lastResult) return
    copyText(lastResult)
    copy.textContent = 'Copied'
    setTimeout(() => {
      copy.textContent = 'Copy result'
    }, 1500)
  })

  setInterval(() => {
    const sorted = [...recent].sort((a, b) => a - b)
    const median = percentile(sorted, 0.5)
    const fps = 1000 / Math.max(median, 1)
    live.textContent = `${fps.toFixed(0)} fps now | median ${median.toFixed(1)}ms | p95 ${percentile(sorted, 0.95).toFixed(1)}ms | worst ${(sorted[sorted.length - 1] ?? 0).toFixed(0)}ms | ~${String(nearestRate(Math.max(median, 1)))}Hz | long frames ${supportsLoaf ? String(loaf.length) : 'n/a'} | ${import.meta.env.MODE}`
  }, 250)

  // While a test runs only the live line shows, so the page being measured stays visible.
  const details = el('div')
  details.append(verdict, buttons, output)
  const setCollapsed = (collapsed: boolean) => {
    details.style.display = collapsed ? 'none' : 'block'
  }
  collapseRef = setCollapsed

  panel.append(live, details)
  document.body.append(panel)
}
