// Phase 8 checks for the supporting pages, in headless Chromium against the dev server (the forms
// mock and the content fixtures exist only there):
//   lightbox   opens from a thumbnail, focus moves in and is trapped, arrows and swipes move (and
//              wrap), Escape and a click on empty space close, focus returns to the thumbnail, the
//              page unlocks; with reduced motion too
//   forms      inline errors and focus, a bad email, sending, success, a server failure, a network
//              failure (answers kept, same button again), the honeypot (nothing is sent), prefill
//   fixtures   Events (filters, calendar file, no calendar on a past event), Clubs (filter,
//              expand in place), Resources (search, size before the download)
//   empty      Events, Clubs and Resources with no data show a designed empty state with a way on
//   axe        WCAG 2.2 A/AA on every page and state, at 360 and 1440px
//
//   npm run verify:supporting
//
// Starts and stops `vite` (dev) itself.
import AxeBuilder from '@axe-core/playwright'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { freePort } from './free-port.mjs'

const PORT = await freePort(5174)
const BASE = `http://localhost:${PORT}`
const WIDTHS = [360, 1440]

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort'],
  { stdio: 'ignore' },
)
const waitForServer = async () => {
  for (let i = 0; i < 80; i += 1) {
    try {
      await fetch(BASE)
      return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw new Error(`Dev server did not start on ${BASE}`)
}

let failures = 0
const report = (ok, label, details = []) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`)
  for (const line of details) console.log(`       ${line}`)
  if (!ok) failures += 1
}
const check = (ok, label, detail) =>
  report(Boolean(ok), label, ok || detail === undefined ? [] : [String(detail)])

const newPage = async (browser, options = {}) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options })
  const page = await context.newPage()
  const problems = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning')
      problems.push(`console.${m.type()}: ${m.text()}`)
  })
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
  return { context, page, problems }
}
const go = async (page, url) => {
  await page.goto(BASE + url, { waitUntil: 'networkidle' })
  await page.waitForSelector('h1')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(900) // the route wipe and the heading finish
}
const scrollThrough = async (page) => {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y <= height; y += 500) {
    await page.evaluate((top) => window.scrollTo(0, top), y)
    await page.waitForTimeout(60)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(400)
}
const axe = async (page, label) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  report(
    violations.length === 0,
    `axe ${label}`,
    violations.map(
      (v) =>
        `${v.id} (${v.impact}): ${v.nodes.length} node(s), e.g. ${v.nodes[0]?.target.join(' ')}`,
    ),
  )
}
const text = (page, selector) => page.locator(selector).innerText()

let browser
try {
  await waitForServer()
  browser = await chromium.launch()

  // ---- lightbox, normal and reduced motion
  for (const reduced of [false, true]) {
    const tag = reduced ? 'lightbox (reduced motion)' : 'lightbox'
    const { context, page, problems } = await newPage(browser, {
      reducedMotion: reduced ? 'reduce' : 'no-preference',
    })
    await go(page, '/gallery')
    const thumbs = page.locator('main ul button[aria-haspopup="dialog"]')
    const total = await thumbs.count()
    check(total > 1, `${tag}: thumbnails are buttons`, `found ${total}`)
    const second = thumbs.nth(1)
    await second.scrollIntoViewIfNeeded()
    await second.focus()
    await page.keyboard.press('Enter')
    await page.waitForSelector('dialog[open]')
    await page.waitForTimeout(900)
    const counter = () => text(page, 'dialog [role=status]')
    check(
      (await counter()).startsWith('2 /'),
      `${tag}: opens on the clicked photo`,
      await counter(),
    )
    check(
      await page.evaluate(() => document.activeElement?.closest('dialog') !== null),
      `${tag}: focus moves into the dialog`,
    )
    const removeHref = await page.locator('dialog a[href*="photo-removal"]').getAttribute('href')
    check(
      removeHref?.startsWith('/contact?topic=photo-removal&photo='),
      `${tag}: each photo has a removal link`,
      removeHref,
    )
    if (!reduced) await axe(page, 'lightbox open')

    await page.keyboard.press('ArrowRight')
    check((await counter()).startsWith('3 /'), `${tag}: ArrowRight moves on`, await counter())
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    check(
      (await counter()).startsWith(`${total} /`),
      `${tag}: wraps from the first to the last`,
      await counter(),
    )

    // A leftward drag on the photo area moves to the next photo.
    await page.evaluate(() => {
      const area = document.querySelector('dialog img')?.parentElement
      const fire = (type, x) =>
        area?.dispatchEvent(
          new PointerEvent(type, { bubbles: true, pointerId: 7, clientX: x, clientY: 400 }),
        )
      fire('pointerdown', 700)
      fire('pointerup', 500)
    })
    await page.waitForTimeout(200)
    check(
      (await counter()).startsWith('1 /'),
      `${tag}: a swipe left moves on (wrapping)`,
      await counter(),
    )

    let trapped = true
    for (let i = 0; i < 9; i += 1) {
      await page.keyboard.press('Tab')
      trapped &&= await page.evaluate(() => document.activeElement?.closest('dialog') !== null)
    }
    check(trapped, `${tag}: Tab never leaves the dialog`)
    for (let i = 0; i < 9; i += 1) {
      await page.keyboard.press('Shift+Tab')
      trapped &&= await page.evaluate(() => document.activeElement?.closest('dialog') !== null)
    }
    check(trapped, `${tag}: Shift+Tab never leaves the dialog`)

    await page.keyboard.press('Escape')
    await page.waitForTimeout(300)
    check((await page.locator('dialog').count()) === 0, `${tag}: Escape closes`)
    check(
      await page.evaluate(
        () => document.activeElement?.matches('main ul button[aria-haspopup="dialog"]') === true,
      ),
      `${tag}: focus returns to a thumbnail`,
    )
    check(
      await page.evaluate(() => !document.documentElement.classList.contains('scroll-locked')),
      `${tag}: the page scrolls again`,
    )
    await thumbs.nth(0).click()
    await page.waitForSelector('dialog[open]')
    await page.mouse.click(720, 450 - 380) // empty space above the photo, inside the dialog
    await page.waitForTimeout(300)
    check((await page.locator('dialog').count()) === 0, `${tag}: a click on empty space closes`)
    check(problems.length === 0, `${tag}: no console errors`, problems.join('\n       '))
    await context.close()
  }

  // ---- forms
  {
    const { context, page, problems } = await newPage(browser)
    const submitInterest = () => page.getByRole('button', { name: 'Send', exact: true }).click()
    await go(page, '/get-involved')
    await submitInterest()
    await page.waitForTimeout(300)
    check(
      (await page.locator('[aria-invalid="true"]').count()) >= 4,
      'forms: empty submit shows inline errors',
    )
    check(
      await page.evaluate(() => document.activeElement?.getAttribute('name') === 'name'),
      'forms: focus goes to the first field with an error',
    )
    await axe(page, 'interest form with errors')
    await page.locator('input[name=name]').fill('Test Person')
    await page.locator('input[name=email]').fill('not-an-email')
    await page.locator('input[name=programme]').fill('BSc Test')
    await page.locator('select[name=yearOfStudy]').selectOption('year-2')
    await page.locator('label', { hasText: /^Join$/ }).click()
    await submitInterest()
    await page.waitForTimeout(300)
    check(
      (await page.locator('[aria-invalid="true"]').count()) === 1,
      'forms: a bad email is the one remaining error',
    )
    await page.locator('input[name=email]').fill('test@example.com')
    await submitInterest()
    await page.waitForTimeout(150)
    check(
      (await page.locator('form').getAttribute('aria-busy')) === 'true',
      'forms: shows a sending state',
    )
    const sent = page.locator('[role=status]', { hasText: 'Sent' })
    await sent.waitFor({ timeout: 6000 })
    check(
      await page.evaluate(() => document.activeElement?.getAttribute('role') === 'status'),
      'forms: success is announced and takes focus',
    )
    await axe(page, 'interest form sent')
    await page.getByRole('button', { name: 'Send another' }).click()
    check(
      (await page.locator('input[name=name]').inputValue()) === '',
      'forms: "Send another" gives a clean form',
    )

    for (const [mode, expect] of [
      ['fail', 'on our side'],
      ['offline', 'connection dropped'],
    ]) {
      await go(page, `/contact?formmock=${mode}`)
      await page.locator('input[name=name]').fill('Test Person')
      await page.locator('input[name=email]').fill('test@example.com')
      await page.locator('textarea[name=message]').fill('Hello there')
      await page.getByRole('button', { name: 'Send message' }).click()
      await page.waitForSelector('[role=alert]')
      const alert = await text(page, '[role=alert]')
      check(alert.includes(expect), `forms: ${mode} failure says what happened`, alert)
      check(
        (await page.locator('textarea[name=message]').inputValue()) === 'Hello there',
        `forms: ${mode} failure keeps the answers`,
      )
      check(
        (await page.locator('button[type=submit]').innerText()).trim() === 'Try again',
        `forms: ${mode} failure offers the button again`,
      )
      if (mode === 'fail') await axe(page, 'contact form after a failure')
    }

    // The honeypot: a filled hidden field looks sent and posts nothing.
    let posted = 0
    await page.route('**/api/**', (route) => {
      posted += 1
      void route.abort()
    })
    await go(page, '/contact')
    await page.locator('input[name=name]').fill('Bot')
    await page.locator('input[name=email]').fill('bot@example.com')
    await page.locator('textarea[name=message]').fill('buy now')
    await page.evaluate(() => {
      const input = document.querySelector('input[name=website]')
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      set.call(input, 'http://spam.example')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await page.getByRole('button', { name: 'Send message' }).click()
    await page.locator('[role=status]', { hasText: 'Sent' }).waitFor()
    check(posted === 0, 'forms: a filled honeypot sends nothing', `${posted} request(s)`)
    check(
      await page.evaluate(
        () =>
          document.querySelector('input[name=website]')?.closest('[aria-hidden="true"]') !== null,
      ),
      'forms: the honeypot is hidden from assistive technology',
    )

    await go(page, '/contact?topic=photo-removal&photo=ict-fest-2025-audience')
    check(
      (await page.locator('select[name=topic]').inputValue()) === 'photo-removal' &&
        (await page.locator('textarea[name=message]').inputValue()).includes(
          'ict-fest-2025-audience',
        ),
      'forms: the gallery link prefills topic and photo',
    )
    await go(page, '/get-involved?interest=start-a-club')
    check(
      await page.locator('input[name=interest][value=start-a-club]').isChecked(),
      'forms: "start a club" preselects the interest',
    )
    check(problems.length === 0, 'forms: no console errors', problems.join('\n       '))
    await context.close()
  }

  // ---- fixtures: Events
  {
    const { context, page, problems } = await newPage(browser)
    await go(page, '/events?fixture=events')
    check(
      (await page.locator('#upcoming-title ~ ul > li, section ul > li').count()) > 0,
      'events: fixture lists events',
    )
    const archive = page.locator('#archive')
    const cardsIn = () => archive.locator('ul > li').count()
    check((await cardsIn()) === 2, 'events: the archive lists the two past events', await cardsIn())
    check(
      (await archive.getByRole('group', { name: 'Year' }).count()) === 1 &&
        (await archive.getByRole('group', { name: 'Category' }).count()) === 1,
      'events: year and category filters appear with two or more of each',
    )
    await archive.getByRole('button', { name: '2023', exact: true }).click()
    await page.waitForTimeout(500)
    check((await cardsIn()) === 1, 'events: the year filter narrows the archive', await cardsIn())
    await archive.getByRole('button', { name: 'workshop', exact: true }).click()
    await page.waitForTimeout(500)
    check(
      (await archive.getByRole('button', { name: 'Show all events' }).count()) === 1,
      'events: a filter with no match says so and offers a way out',
    )
    await archive.getByRole('button', { name: 'Show all events' }).click()
    await page.waitForTimeout(500)
    check((await cardsIn()) === 2, 'events: clearing restores the archive')

    await go(page, '/events/sample-open-day?fixture=events')
    check(
      (await page.getByRole('button', { name: /Download \.ics/ }).count()) === 1,
      'events: an upcoming event offers add to calendar',
    )
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Download \.ics/ }).click(),
    ])
    const ics = readFileSync(await download.path(), 'utf8')
    check(
      ics.includes('BEGIN:VCALENDAR') &&
        ics.includes('DTSTART;VALUE=DATE:20990314') &&
        ics.includes('DTEND;VALUE=DATE:20990315') &&
        ics.includes('SUMMARY:Sample open day (fixture)'),
      'events: the .ics is an all-day entry for the right dates',
      ics.split('\r\n').slice(0, 14).join(' | '),
    )
    const google = await page.getByRole('link', { name: /Google Calendar/ }).getAttribute('href')
    check(
      google?.includes('dates=20990314%2F20990315') === true,
      'events: the Google Calendar link carries the same dates',
      google,
    )
    check(
      (await page.getByRole('link', { name: /WhatsApp/ }).count()) === 1,
      'events: a WhatsApp share link is there',
    )
    await go(page, '/events/ict-fest-2025')
    check(
      (await page.getByRole('button', { name: /Download \.ics/ }).count()) === 0,
      'events: a past event has no add to calendar',
    )
    check(problems.length === 0, 'events: no console errors', problems.join('\n       '))
    await context.close()
  }

  // ---- fixtures: Clubs
  {
    const { context, page, problems } = await newPage(browser)
    await go(page, '/clubs?fixture=clubs')
    const cards = () => page.locator('main article').count()
    check((await cards()) === 4, 'clubs: fixture lists four cards', await cards())
    await page.getByRole('button', { name: 'Committee', exact: true }).click()
    await page.waitForTimeout(500)
    check((await cards()) === 1, 'clubs: the type filter narrows the grid', await cards())
    await page.getByRole('button', { name: 'All', exact: true }).click()
    await page.waitForTimeout(500)
    const details = page.getByRole('button', { name: /Details/ }).first()
    check((await details.getAttribute('aria-expanded')) === 'false', 'clubs: details start closed')
    await details.click()
    check((await details.getAttribute('aria-expanded')) === 'true', 'clubs: details open in place')
    check(
      (await page.locator('main article ul a[href^="mailto:"]').first().isVisible()) === true,
      'clubs: the opened details show the contact',
    )
    check(
      (await page.getByRole('link', { name: 'Start a club' }).getAttribute('href')) ===
        '/get-involved?interest=start-a-club#interest',
      'clubs: "Start a club" links to Get Involved with the interest chosen',
    )
    check(problems.length === 0, 'clubs: no console errors', problems.join('\n       '))
    await context.close()
  }

  // ---- fixtures: Resources
  {
    const { context, page, problems } = await newPage(browser)
    await go(page, '/resources?fixture=resources')
    const rows = () => page.locator('main li:has(a[download])').count()
    check((await rows()) === 9, 'resources: fixture lists nine files', await rows())
    const link = page.locator('a[download]').first()
    const label = await link.getAttribute('aria-label')
    check(
      /^Download \d.* (KB|MB), .+, (PDF|DOCX)$/.test(label ?? '') &&
        /\d (KB|MB)$/.test((await link.innerText()).trim()),
      'resources: the size is in the button text and the accessible name',
      label,
    )
    await page.locator('input[type=search]').fill('handbook')
    await page.waitForTimeout(500)
    check((await rows()) === 3, 'resources: search narrows the list', await rows())
    await page.locator('input[type=search]').fill('zzz')
    await page.waitForTimeout(500)
    check(
      (await rows()) === 0 && (await page.getByText('Nothing matches that').count()) === 1,
      'resources: no match is a designed state',
    )
    await page.locator('input[type=search]').fill('')
    await page.getByRole('button', { name: 'Past papers', exact: true }).click()
    await page.waitForTimeout(500)
    check((await rows()) === 3, 'resources: the category filter narrows the list', await rows())
    check(problems.length === 0, 'resources: no console errors', problems.join('\n       '))
    await context.close()
  }

  // ---- empty states, no fixtures
  {
    const { context, page, problems } = await newPage(browser)
    await go(page, '/events')
    check(
      (await page.getByText('No upcoming events listed').count()) === 1,
      'empty: Events says nothing is scheduled',
    )
    check(
      (await page.getByRole('link', { name: 'See the archive' }).count()) === 1,
      'empty: Events points to the archive',
    )
    await go(page, '/clubs')
    check(
      (await page.getByText('No clubs listed yet').count()) === 1 &&
        (await page.getByRole('link', { name: 'Start a club' }).count()) === 1,
      'empty: Clubs has a designed empty state and a way to start one',
    )
    await go(page, '/resources')
    check(
      (await page.getByRole('heading', { name: 'No files yet' }).count()) === 1,
      'empty: Resources has a designed empty state',
    )
    await go(page, '/events/no-such-event')
    check(
      (await text(page, 'h1')).includes('Event not found') &&
        (await page.getByRole('link', { name: 'All events' }).count()) === 1,
      'empty: an unknown event says so and links back',
    )
    check(problems.length === 0, 'empty: no console errors', problems.join('\n       '))
    await context.close()
  }

  // ---- axe on every page and state
  const states = [
    '/events',
    '/events?fixture=events',
    '/events/ict-fest-2025',
    '/events/sample-open-day?fixture=events',
    '/gallery',
    '/clubs',
    '/clubs?fixture=clubs',
    '/resources',
    '/resources?fixture=resources',
    '/get-involved',
    '/contact',
  ]
  for (const width of WIDTHS) {
    const { context, page, problems } = await newPage(browser, { viewport: { width, height: 800 } })
    for (const url of states) {
      await go(page, url)
      await scrollThrough(page)
      await axe(page, `${url} at ${width}px`)
    }
    check(
      problems.length === 0,
      `axe pages at ${width}px: no console errors`,
      problems.join('\n       '),
    )
    await context.close()
  }
} finally {
  await browser?.close()
  server.kill()
}

console.log(failures === 0 ? '\nAll supporting-page checks passed.' : `\n${failures} problem(s).`)
process.exit(failures === 0 ? 0 : 1)
