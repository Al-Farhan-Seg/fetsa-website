// Phase 8 and 9 checks for the supporting pages, in headless Chromium against the dev server (the forms
// mock and the content fixtures exist only there):
//   lightbox   opens from a thumbnail, focus moves in and is trapped, arrows and swipes move (and
//              wrap), Escape and a click on empty space close, focus returns to the thumbnail, the
//              page unlocks; with reduced motion too
//   forms      inline errors and focus, a bad email, sending, success, a server failure, a network
//              failure (answers kept, same button again), the honeypot (nothing is sent), prefill
//   fixtures   Events (filters, calendar file, no calendar on a past event), Clubs (filter,
//              expand in place), Resources (search, size before the download)
//   empty      Events, Clubs and Resources with no data show a designed empty state with a way on
//   phase 9    Our Story (pinned stage, one beat at a time, the spine drawing, phone and reduced
//              motion as a plain list, Draft labels), News (empty, fixture, filter, article, share,
//              related), Shop (empty, notify form, fixture catalogue, order link into Contact)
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

  // ---- Phase 9: Our Story, News, Shop
  {
    // Story, desktop with motion: the stage is pinned, one beat shows at a time, the spine draws.
    const { context, page, problems } = await newPage(browser)
    await go(page, '/story')
    const beatCount = await page.locator('main ol > li').count()
    check(beatCount === 4, 'story: every beat is in the page', `found ${beatCount}`)
    check(
      (await page
        .locator('main section[data-surface=obsidian]')
        .evaluate((el) => getComputedStyle(el).position)) === 'sticky',
      'story: desktop stage is pinned (sticky)',
    )
    const atProgress = async (fraction) => {
      await page.evaluate((f) => {
        const track = document.getElementById('story-timeline').nextElementSibling
        const top = track.getBoundingClientRect().top + window.scrollY
        window.scrollTo(0, top + (track.offsetHeight - window.innerHeight) * f)
      }, fraction)
      await page.waitForTimeout(1500)
      return page.evaluate(() => ({
        opacities: [...document.querySelectorAll('main ol > li')].map((li) =>
          Number(getComputedStyle(li).opacity),
        ),
        drawn: (() => {
          const path = document.querySelector('main svg path')
          const total = path.getTotalLength()
          const visible = Number.parseFloat(getComputedStyle(path).strokeDasharray)
          return total > 0 && Number.isFinite(visible) ? Math.min(1, visible / total) : 0
        })(),
      }))
    }
    const start = await atProgress(0)
    check(
      start.opacities[0] > 0.9 && start.opacities.slice(1).every((o) => o < 0.1),
      'story: first beat alone at the start',
      JSON.stringify(start),
    )
    const mid = await atProgress(0.34)
    check(
      mid.opacities[1] > 0.9 && mid.opacities[0] < 0.1 && mid.drawn > 0.2 && mid.drawn < 0.5,
      'story: second beat and a third of the spine at a third of the way',
      JSON.stringify(mid),
    )
    const end = await atProgress(1)
    check(
      end.opacities[3] > 0.9 && end.opacities.slice(0, 3).every((o) => o < 0.1) && end.drawn > 0.95,
      'story: last beat and the full spine at the end',
      JSON.stringify(end),
    )
    check(
      (await page.locator('main img[alt*="balloon"], main img[alt*="banner"]').count()) >= 5,
      'story: the five archive photographs load with alt text',
    )
    const drafts = await page.getByText('Draft', { exact: true }).count()
    check(drafts === 3, 'story: unconfirmed beats are labelled Draft', String(drafts))
    check((await page.getByText('Date to confirm').count()) >= 3, 'story: unknown dates say so')
    check(problems.length === 0, 'story: no console errors', problems.join('\n       '))
    await context.close()
  }
  for (const [tag, options] of [
    ['phone', { viewport: { width: 360, height: 800 } }],
    ['reduced motion', { reducedMotion: 'reduce' }],
  ]) {
    const { context, page, problems } = await newPage(browser, options)
    await go(page, '/story')
    await scrollThrough(page)
    check(
      (await page
        .locator('main section[data-surface=obsidian]')
        .evaluate((el) => getComputedStyle(el).position)) !== 'sticky',
      `story (${tag}): no pinned stage`,
    )
    const visible = await page.evaluate(() =>
      [...document.querySelectorAll('main ol > li h2')].map((h) => {
        const r = h.getBoundingClientRect()
        return r.width > 0 && r.height > 0 ? Number(getComputedStyle(h.parentElement).opacity) : 0
      }),
    )
    check(
      visible.length === 4 && visible.every((o) => o > 0.9),
      `story (${tag}): every beat is readable`,
      JSON.stringify(visible),
    )
    const bar = await page.locator('div.fixed.top-0 div.bg-ember').count()
    if (tag === 'reduced motion') check(bar === 0, 'story (reduced motion): no progress line')
    else check(bar === 1, 'story (phone): progress line is drawn')
    check(problems.length === 0, `story (${tag}): no console errors`, problems.join('\n       '))
    await context.close()
  }

  {
    const { context, page, problems } = await newPage(browser)
    await go(page, '/news')
    check(
      (await page.getByRole('heading', { name: 'No news yet' }).count()) === 1,
      'news: empty state when there are no posts',
    )
    await go(page, '/news/no-such-post')
    check(
      (await text(page, 'h1')).includes('Post not found') &&
        (await page.getByRole('link', { name: 'All news' }).count()) === 1,
      'news: an unknown post says so and links back',
    )
    await go(page, '/news?fixture=news')
    await scrollThrough(page)
    check(
      (await page.locator('main a[href^="/news/"]').count()) === 4,
      'news fixture: lead and list link to posts',
    )
    check(
      (await page.getByRole('group', { name: 'Category' }).count()) === 1,
      'news fixture: category filter appears with two categories',
    )
    await page.getByRole('button', { name: 'Academics', exact: true }).click()
    await page.waitForTimeout(500)
    check(
      (await page.locator('main section').last().locator('li').count()) === 2,
      'news fixture: filter narrows the list',
    )
    await go(page, '/news/sample-post-one?fixture=news')
    const measure = await page
      .locator('article.max-w-prose')
      .evaluate((el) => el.getBoundingClientRect().width)
    check(
      measure <= 700,
      'news article: reading column is no wider than about 70 characters',
      String(measure),
    )
    check(
      (await page.getByRole('button', { name: 'Copy link' }).count()) === 1 &&
        (await page.getByRole('link', { name: 'Send on WhatsApp' }).count()) === 1,
      'news article: share actions',
    )
    check(
      (await page.locator('main section').last().locator('a[href^="/news/"]').count()) === 3,
      'news article: three related posts',
    )
    check(problems.length === 0, 'news: no console errors', problems.join('\n       '))
    await context.close()
  }

  {
    const { context, page, problems } = await newPage(browser)
    await go(page, '/shop')
    check(
      (await page.getByRole('heading', { name: 'Nothing in the shop yet' }).count()) === 1,
      'shop: empty state when nothing is listed',
    )
    check(!/coming soon/i.test(await page.content()), 'shop: never says "coming soon"')
    await page.getByRole('button', { name: 'Tell me', exact: true }).click()
    await page.waitForTimeout(300)
    check(
      (await page.locator('[aria-invalid="true"]').count()) === 1,
      'shop notify: empty submit shows an inline error',
    )
    await page.locator('input[name=email]').fill('student@example.com')
    await page.getByRole('button', { name: 'Tell me', exact: true }).click()
    await page.locator('[role=status]', { hasText: 'Noted' }).waitFor({ timeout: 6000 })
    check(true, 'shop notify: success is announced')
    await go(page, '/shop?fixture=products')
    check((await page.locator('main ul > li').count()) === 3, 'shop fixture: three products')
    check((await page.getByText('UGX 10,000').count()) === 1, 'shop fixture: price in UGX')
    check(
      (await page.getByText('Not available now').count()) === 1 &&
        (await page.getByRole('link', { name: 'Ask about this' }).count()) === 2,
      'shop fixture: an unavailable product has no order action',
    )
    check(
      (await page.locator('a[href="/events/ict-fest-2025"]').count()) === 1,
      'shop fixture: links to the event it was made for',
    )
    const order = page.getByRole('link', { name: 'Ask about this' }).first()
    await order.scrollIntoViewIfNeeded()
    await page.waitForTimeout(600)
    await order.click()
    await page.waitForSelector('textarea[name=message]')
    check(
      (await page.locator('select[name=topic]').inputValue()) === 'merchandise' &&
        (await page.locator('textarea[name=message]').inputValue()).includes('Sample product one'),
      'shop: ordering opens Contact with the topic and the product named',
    )
    check(problems.length === 0, 'shop: no console errors', problems.join('\n       '))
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
    '/story',
    '/news',
    '/news?fixture=news',
    '/news/sample-post-one?fixture=news',
    '/news/no-such-post',
    '/shop',
    '/shop?fixture=products',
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
