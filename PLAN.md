# PLAN.md — Plans and decisions

Live file: what is open, what is carried forward, and what comes next. Append new plans and decisions at the bottom as dated entries with a status line, each decision as a numbered question with a recommendation, the alternative and an empty `Answer: _` line. Resolved decisions are pruned when Al-Farhan asks for a cleanup; their outcomes live in `CLAUDE.md`, `docs/PRD.md` and the git history.

Last cleanup: 2026-11-08. The plans, decisions and results of Phases 0 to 9 now live in ARCHIVED_PHASE_PLANS.md (human history; agents do not read it).

---

## Status — 2026-11-08

Phases 0 to 8 are merged into `main` (Phase 8: 2abf19f, 2026-11-08). Phase 9 is done on `phase/9-story-news-shop`, pushed; merge waits for your go-ahead. JS budget now (first visit, gzip, against the 180KB target): entry 111.0KB; Event detail 177.1KB, Events 176.7KB, Gallery 176.3KB (the largest three, each 2.3 to 2.6KB lighter than before the manifest split), News 174.6KB, Shop 173.6KB, News article 173.6KB, Story 172.8KB, Home 163.7KB. Everything a route can reach is at most 225.1KB against the 250KB ceiling. `npm run verify` covers 57 route checks and `verify:supporting` now also runs Our Story, News and Shop. **One gate is red on this machine, and was red on `main` too**: the 4x-CPU route wipe to `/` (see Open items).

| Phase | Name | State |
| --- | --- | --- |
| D | Design | Done outside the build (Claude Design, CONDUIT) |
| 0 | Foundations | **Done**, merged |
| 1 | Assets | **Done**, merged. 19 photos shipped (14 on the site, 5 for Our Story), logo traced and approved, favicon set in |
| 2 | Design system | **Done**, merged. Tokens, 20 components, dev-only `/styleguide`, `check:contrast`, `verify:styleguide`. Photo overlays (none, scrim, duotone) all kept; the choice is made per layout in Phase 7 |
| 3 | Motion foundation (high risk) | **Done**, merged into `main` (9a9403f) |
| 4 | Shell | **Done**, merged |
| 5 | Data layer | **Done**, merged into `main` |
| 6 | Hero sequence (high risk) | **Done**, merged into `main` (f045e8a, 2026-11-07). Real-phone run pending (see Open items) |
| 7 | Core pages | **Done**, merged into `main` (c519ac2). Pillar copy is still a draft |
| 8 | Supporting pages | **Done**, merged into `main` (2abf19f). Forms are proven against a dev mock only (see Open items) |
| 9 | Story, News, Shop | **Done** on `phase/9-story-news-shop`, pushed; merge waits for your go-ahead. Story content is all draft (see Open items) |
| 10 | Hardening and launch | **Next**, in a fresh session (prompt in Next) |

Scope and exit criteria per phase: `docs/PRD.md`, "Build Phases & Milestones". The working agreement is one phase per session: a phase closes with `npm run verify`, a push and results here, then the next phase starts in a new session.

PRD inconsistencies still unresolved:
- The PRD text says "Eight phases", but its table lists D plus phases 0 to 10.
- The PRD's Git section gives the branch example `phase/5-core-pages`, but Core pages is phase 7. `CLAUDE.md` uses `phase/7-core-pages`.

---

## Open items and carried forward

| Item | Owner |
| --- | --- |
| **Chairman verifies the whole build at once** (your note, 2026-11-07). Draft strings to confirm: the six pillars (`src/data/pillars.ts`), and in `src/data/pages.ts` the Home identity statement, the About hero line, the proposed structure (executive, course and year representatives, supporting committees: it is captioned as proposed on the page), the faculty relationship wording, and the vision, mission and values. Also the officer list in `officers.local`. Keep them marked as drafts until then. | You and the chairman |
| **Delete the 12 empty photo files** in `FOSSA_WEB\images` (`DSC_1913`, `1937`, `1974`, `1976`, `1979`, `1985`, `1990`, `1991`, `1992`, `2031`, `2059`, `2060`; all 0 bytes). You asked for this; the shell's permission check blocked the delete, so it is not done. Either allow it and I run it, or delete them yourself. | You |
| Freshers' Gala and FETSA Dinner are still not in `src/data/events.ts` (no dates). The no-photo state is built and checked with the dev fixture (`/events?fixture=events`); add the two events when you give me real dates. | You |
| **Replace the placeholder contacts and footer lines** (`src/data/contacts.ts`, `src/data/site.ts`: made-up handles, an `.example` mailbox, credit and copyright lines). `npm run check:placeholders` fails until every `placeholder: true` is real. | You, before launch (Phase 10 checklist) |
| Menu circle memory and `lg` backdrop blur on a low-end Android (frame times are fine headless) | Phase 10 |
| **Real-phone frame rate of the hero.** Proved only in headless Chromium at 4x CPU. On a mid-range Android: `npm run build:device && npm run preview:device`, open `http://<this PC>:4173/?fps` on the phone, press Run scroll test and paste the JSON. Also touch targets on real pages. | You, before launch (Phase 10 at the latest) |
| Fonts on a real mid-range Android phone. Fallbacks are matched to Arial and Courier New, which Android does not ship, so zero layout shift is proven on Windows only. | Phase 10 |
| The rust-gradient surface is covered by `check:contrast` only; axe cannot sample gradients | Phase 10 (a human pass) |
| Photo removal is built: the Contact "Photos and names" block, a "Photo removal" topic, and an "Ask to remove this photo" link in every lightbox view (it opens the contact form with the photo named, or a prefilled email once the address is real). To act on a request: set that photo's `consent` to `pending` in `scripts/images/manifest.json`, run `npm run images`, redeploy. No response time is promised on the page (your call). | You, when a request arrives |
| **Forms are not connected to anything yet.** The Get Involved and Contact forms POST to `VITE_FORM_ENDPOINT`; the Cloudflare Pages Function that emails the inbox is in `functions/api/form.ts` and its validation paths are smoke-tested, but the email step needs your Cloudflare account. To open the forms: Pages project settings, add an Email Routing `send_email` binding named `SEND_EMAIL` (limited to your inbox, which must be a verified destination), variables `FORM_TO` and `FORM_FROM`, and the build variable `VITE_FORM_ENDPOINT=/api/form` (see `.env.example`). Until then a production build shows "This form is not open yet". `check:placeholders` fails until the endpoint is set. Untested against Cloudflare. | You, then Phase 10 (first real send) |
| **Phase 8 content that does not exist, left out or empty on purpose:** clubs (empty state, with "Start a club"), resource files (empty state), open roles and election dates (empty states on Get Involved), the membership how-to (omitted), role emails, faculty location, static map and office hours on Contact (omitted), venue and write-up for ICT Fest 2025. Give any of them and it is a data edit. The "Why take part" line and the removal wording in `src/data/pages.ts` are drafts until the chairman confirms them. | You and the chairman |
| **JS headroom on the photo pages is thin again** (Event detail 177.1KB, Events 176.7KB, Gallery 176.3KB of 180KB). The manifest split won back 2.3 to 2.6KB (about 3KB was estimated). Levers if Phase 10 needs more: lazy-load more below-the-fold blocks (the pattern used for the Events archive, the event photos, the Shop form and the share buttons), and split the one shared page-copy module per page (done for Story, News and Shop). Rule that keeps it: only the Story page may import `src/lib/content/archivePhotos.ts`, and `getPhoto` does not find archive photos. | Phase 10 |
| **Gallery photos sit in rust duotone and lift to colour only on hover**, as on the Home strip, so on a phone they never show in colour until opened in the lightbox. It is a one-word change per layout (`overlay="none"`) if you would rather the Gallery showed colour. | You |
| Real-device checks for Phase 8: the lightbox swipe and the Web Share button on a real phone, the `.ics` download on iOS and Android, and focus order in the lightbox with a screen reader. | You, before launch (Phase 10) |
| **Our Story is all draft** (`src/data/story.ts`). Four beats built only from what you confirmed on 2026-10-17: the Faculty of Science with FOSA, the rename to the Faculty of Engineering and Technology with FETSA, the seal as drawn, and ICT Fest 2025 (12 April 2025). Three beats carry "Date to confirm" and a Draft label; what drove the rename, the seal's meaning and where FETSA is heading are not known and are left as open lines or omitted. To fill one in: edit the beat (a date in `marker`, `year`, `confirmed: true`). The five photos are ICT Fest 2025 frames with the old FOSSA decor and are captioned that way. They are not FOSA-era pictures: if archive photos turn up, add them to `scripts/images/manifest.json` with `class: archive`. | You and the chairman |
| **Shop notify and form endpoint.** The Shop "Tell me when there is something" form posts to the same `VITE_FORM_ENDPOINT` function (new `notify` kind; the function emails the inbox, nothing is stored). Until the endpoint is set, a production build shows "This form is not open yet", like the other forms. It is not known that FETSA sells anything, so the page says "No merchandise is listed yet". When products exist: add them to `src/data/products.ts` (images as `ImageRef`; there is no photo pipeline for products yet, so none are shown until then), and the order action opens Contact with the topic "Merchandise" and the product named. A prefilled WhatsApp message needs a real number in `contacts.ts`. | You |
| **News has no posts** (empty state; the index, article, share and related list are built and proven with `?fixture=news`). Add a post to `src/data/news.ts` and it ships, no code. | You |
| **The 4x-CPU route-wipe gate (`verify:shell`) is red on this machine**: worst route is `/` at 1.03 to 1.25s against the 1.0s ceiling, over 8 runs. The same run on `main` (Phase 8 only, in a separate worktree) fails the same way (1.08 to 1.25s), and 1x is fine (worst 719 to 774ms against 0.8s). It passed at 0.86 to 0.88s in earlier phases, so this is the machine (load or throttling drift), not Phase 9. Re-run on a quiet machine; if it still fails, the ceiling or Home's deferred chunk needs a decision. | You, then Phase 10 |
| Replace the traced logo if the original vector turns up (`src/assets/logo/`, then `npm run icons`) | Any |
| ESLint is pinned to v9 because `eslint-plugin-jsx-a11y` does not support v10. Revisit when it does. | Any |
| A newer impeccable (v4.6.0; installed 4.5.2) exists. Say so if you want `npx impeccable update`. | You |
| **Lighthouse (mobile, simulated, on this machine, production preview):** About 91, Leadership 94, Home 90 (80 to 90 across seven runs; it varies). Accessibility 100 on all three, CLS 0. SEO 83 on each: no meta description or `robots.txt` yet. A real-phone Lighthouse and the entry chunk (109.6KB, mostly shared) are the next levers. | Phase 10 |
| **About, "what the faculty covers":** the PRD wants a short paragraph; nothing in `PILLARS.md` says what the faculty covers, so it is left out. Give one sentence, or confirm the omission. About's structure also leaves out the PRD's "congress or council" tier, which appears nowhere in the material. | You and the chairman |
| **Home "By the numbers" and the merch teaser** are left out (no real figures, no merchandise). The leadership teaser and gallery strip render nothing while their data is empty. When real numbers exist the section needs building (a `Counter` wrapper exists). | You, when the data exists |
| **Home loads everything after the hero in a deferred chunk** (when the browser is idle; the paper fallback is one screen tall). It kept the route wipe and the first-visit budget inside their limits. Below the fold only; check on a real phone that scrolling straight past the hero does not show a blank paper gap. | Phase 10 (real device) |
| **Year-switch fixture:** `?fixture=cabinets` on a dev server shows synthetic cabinets (2099, 2098). It is not in the production build. Delete `src/data/fixtures/` when the real cabinets are in. | When real cabinets land |
| **Officer names** (14 names and roles) were moved out of the tracked `PILLARS.md` into `officers.local` (git-ignored, never committed). They need the chairman's sign-off before any cabinet year is seeded. | You |
| **Cabinet seed data.** `src/data/cabinets.ts` is empty. Needs: which year the 14 names belong to, officer sign-off to publish names, `course` and `yearOfStudy` per officer if wanted, portraits only with consent (portraits need an image pipeline: `Officer.photo` is an `ImageRef` with width, height and alt). | You |
| **ICT Fest 2025 gaps:** venue, a short summary (optional fields, left out until real). | You |

---

## Next

**Phase 10, Hardening and launch.** Scope (PRD): SEO metadata, sitemap, OG images, structured data, full a11y pass, cross-browser and real-device testing, deploy. Exit: all budgets green, deployed to production, a real-device pass on a mid-range Android. It must also close the launch items in Open items: real contacts and footer lines (`check:placeholders`), the form endpoint and first real send, per-route pre-rendered HTML for the no-JS case, real-phone frame rate and fonts, Lighthouse on every route, and the 4x-CPU wipe gate. Per-route Open Graph, `Event` structured data and the sitemap are Phase 10 by the Phase 8 decision; the data they need is in place.

### Start prompt for the Phase 10 session

Open a new Claude Code session in this folder and paste:

```
Read CLAUDE.md, PLAN.md (Status, Open items and Next), PRODUCT.md and docs/PRD.md ("Performance, Accessibility & SEO Targets", "Motion by page", and the Phase 10 row of "Build Phases & Milestones"). We are on Phase 10: Hardening and launch. Phase 9 should be merged into main by now; confirm that with git log and tell me. If it is not merged, say so before acting (it is on `phase/9-story-news-shop`, pushed, the merge was awaiting my go-ahead).

Say at the start whether superpowers and impeccable are loaded; if superpowers is not, follow the PRD's written procedure by hand and tell me. Do not invent facts, contacts, dates or numbers: anything still placeholder stays a launch blocker listed for me, not filled in. Run npm run check:pillars only if you touch pillar copy.

Cut `phase/10-hardening-launch` from an up-to-date main. Plan first and do not build: use superpowers brainstorming and impeccable `audit` and `polish`, and write the plan into PLAN.md as a dated entry with each decision as a numbered question (recommendation, alternative, empty `Answer: _` line), and keep it short. Include: how per-route metadata, Open Graph images, sitemap, robots.txt and structured data are produced for a Vite SPA on Cloudflare Pages (pre-render versus a build step; a new dependency or third party is my decision), the Lighthouse and real-device plan with the numbers still open in Open items, what to do about the 4x-CPU route-wipe gate that failed on main and on Phase 9 on this machine (re-measure first, on a quiet machine), and a launch checklist split into what only I can supply (contacts, footer lines, domain, Cloudflare bindings, the chairman's sign-off on draft copy) and what you can do. Show me the plan and wait for my answers before building. Always run the dev server and look at every visual change in the in-app browser. When the phase closes, run npm run verify, push the branch, record the results in PLAN.md, and tell me what is left before launch. Do not deploy to production without my go-ahead.
```

---

## 2026-11-08 — Phase 10 plan: hardening and launch

Status: **approved, in build (all seven recommendations taken, 2026-11-08)**. Branch `phase/10-hardening-launch`, cut from `main` at 173c48a. Phase 9 is merged into `main` (merge 173c48a, pushed, 2026-11-08) with your go-ahead, after `npm run verify` failed only the 4x wipe gate. Nothing is built yet. Superpowers and impeccable were both loaded.

### Where things stand (measured today, not assumed)

- **Wipe gate, re-measured:** `verify:shell` three times on this machine: 4x worst 870ms (`/about`, pass), then 1088ms and 1163ms (`/`, fail). 1x always passes (708 to 737ms). The machine was **not quiet**: a Django dev server (`manage.py runserver`), Chrome and the EA app were running. The result swings by 300ms between runs, so one run proves nothing either way.
- **Audit (impeccable `audit`, from evidence on hand; not a fresh Lighthouse):** the impeccable detector on `src` reports no findings. axe: 0 violations on the shell routes at 360 and 1440; `verify:styleguide` axe clean; CLS 0; motion leak checks clean. Known gaps: no per-route `<title>` or meta (one static title in `index.html`), no `robots.txt`, `sitemap.xml`, `_headers`, `_redirects` or CI workflow, Lighthouse SEO 83, Home performance 80 to 90.
- **Polish (impeccable `polish`):** nothing visual to change before SEO and the real-device pass show what is wrong. Planned as one pass after those, on Home, Gallery and the lightbox, plus the contrast pass on the rust gradient that axe cannot sample.

### Decisions

**1. How per-route metadata, sitemap, robots and structured data are produced.**
Recommendation: **a post-build script with no new dependency.** It loads `src/data` through Vite's own `ssrLoadModule`, then writes `dist/<route>/index.html` for every route in the route table, every event and every news slug (plus `404.html`). Each file is the normal shell plus its own `<title>`, description, canonical, Open Graph and Twitter tags, JSON-LD, and a short `<noscript>` text summary from the same data (this is the "no-JS case" item). The same script writes `sitemap.xml` and `robots.txt`. A small client hook keeps `document.title` right while navigating. Nothing is server-rendered, so no hydration mismatch with GSAP and Lenis, and no layout shift. Structured data only from confirmed fields: `Organization` (Home; `sameAs` only real profiles, so none until the placeholders are replaced), `BreadcrumbList` on nested routes, `Event` only for an event that has a venue (ICT Fest 2025 has none yet, so it is skipped until you give one).
Alternative: `vite-react-ssg` (or `vite-plugin-ssg`) for full HTML per route. New dependency, and real risk with the hero, pinning and the route wipe (hydration, flashes). Or a Pages Function that injects tags at the edge: no build step, but runtime code that duplicates the data.
Answer: Take the recommendation (2026-11-08).

**2. Open Graph images.**
Recommendation: **one branded default (seal and name, 1200x630) plus, for events and news, the post's own photo cropped to 1200x630, all generated at build, each under 250KB.** Some link-preview crawlers handle WebP unreliably, so I would make these **JPEG** and record that as a documented exception to "all shipped images are WebP" (OG images only). I would check it with a real WhatsApp share before launch. Needs your OK on the exception.
Alternative: keep WebP everywhere and accept some previews without an image; or one shared image for every route.
Answer: Take the recommendation (2026-11-08).

**3. Indexing before the chairman signs off.**
The site is unofficial until FETSA adopts it, and the pillars, the Home and About lines and all of Our Story are still draft. Recommendation: **ship with `noindex` (a `robots.txt` that disallows everything, plus `X-Robots-Tag` in `_headers`) until the chairman's sign-off and a real domain, then flip one build variable (`VITE_INDEXABLE=true`).** Canonical and sitemap URLs come from `VITE_SITE_URL`, so no domain is guessed.
Alternative: index from day one on the `pages.dev` address (faster discovery, but draft copy is public and search results would carry the temporary address).
Answer: Take the recommendation (2026-11-08).

**4. The 4x-CPU route-wipe gate.**
Recommendation: **first, you quiet the machine (close the Django server, the EA app and extra Chrome windows; plugged in, nothing else running) and I re-run `verify:shell` eight times. If it passes at or under 1.0s, change nothing.** If it is still red or flaky: make the gate report the **median of three runs per route** instead of the worst single sample (the PRD limit is 0.8s at normal speed, which always passes; 4x is our own stress proxy), keep the 1.0s ceiling, and only then look at Home's deferred chunk.
Alternative: raise the 4x ceiling to 1.2s now (hides a real regression), or optimise Home's chunk first (spends the phase on noise we have not ruled out).
Answer: Take the recommendation (2026-11-08).

**5. Lighthouse and real-device plan.**
Recommendation: after the SEO step, Lighthouse mobile (simulated 4G, throttled CPU) on the production preview for **all 14 routes plus one event and one news fixture**, three runs each, median recorded here. Targets from the PRD: performance 90 (hard floor 85), accessibility 95 or better (it is 100 now), CLS 0, LCP under 2.0s; SEO should move from 83 to the high 90s with meta and `robots.txt`. A second run on the **live URL** after deploy. The real-device pass is yours, on a mid-range Android: hero frame rate (`build:device`, `/?fps`), fonts and fallback shift, menu and lightbox touch, lightbox swipe, Web Share, `.ics` download, the blank gap below Home's hero, and Lighthouse over USB or on mobile data. I will write the one-page script and the JSON to paste back. Open numbers it closes: Home's 80 to 90 spread, the 109.6KB entry chunk, the three photo pages at 176 to 177KB of 180KB.
Question: **which phone, and can you run it before launch?** (A third-party tester such as PageSpeed Insights is read-only and optional; I will not use one unless you say so.)
Answer: Take the recommendation (2026-11-08).

**6. Headers, redirects, CSP and CI.**
Recommendation: add `public/_headers` (immutable cache on `/assets/*`, short on HTML, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a **Content-Security-Policy in report-only first**, enforced after a clean pass). `_redirects` is not needed once every route has its own HTML and `404.html` exists (unknown paths get a real 404). Add a minimal GitHub Actions workflow (typecheck, lint, build). No Vercel mirror until needed.
Alternative: also add a Vercel preview mirror (PRD option; a second platform to maintain).
Answer: Take the recommendation (2026-11-08).

**7. Analytics.**
Recommendation: **Cloudflare Web Analytics, enabled from the Pages dashboard** (no cookies, no banner, no code). The PRD launch checklist needs it "confirmed receiving data".
Alternative: none at launch.
Answer: Take the recommendation (2026-11-08).

### Launch checklist

**Only you can supply or do**
- Real contacts and footer lines: `src/data/contacts.ts` (email, WhatsApp and four social handles) and `src/data/site.ts` (credit and copyright). `check:placeholders` lists 7 entries.
- The domain, and www or apex (one canonical host, the other redirects).
- Cloudflare: the Pages project, the `SEND_EMAIL` Email Routing binding (limited to a verified inbox), `FORM_TO`, `FORM_FROM`, `VITE_FORM_ENDPOINT=/api/form`, `VITE_SITE_URL`, Web Analytics on, the custom domain.
- The chairman's sign-off on draft copy: six pillars, the Home identity statement, About hero, proposed structure, faculty wording, vision, mission and values, "Why take part" and removal wording, and every Our Story beat (dates, the rename, seal and direction lines). Also officer names before any cabinet year is seeded.
- The real-phone pass (decision 5), and the first real form send and a real WhatsApp share after deploy.
- Dates for Freshers' Gala and FETSA Dinner, a venue for ICT Fest, any news posts, clubs, resources, products, officer portraits with consent: all stay designed empty states if not given.
- Delete the 12 empty photo files in `FOSSA_WEB\images` (blocked by the shell last time).
- Your go-ahead before any production deploy.

**What I can do**
- Per-route metadata, sitemap, `robots.txt`, `404.html`, structured data, OG images and the `document.title` hook (decisions 1 to 3), plus a check that fails the build if a route lacks a title, description or canonical.
- `_headers`, the CI workflow, CSP report-only (decision 6).
- Re-measure and settle the wipe gate (decision 4).
- Lighthouse on every route against the production preview, with fixes for anything under budget; JS headroom work on the photo pages if needed.
- Keyboard, reduced-motion and 360px passes; cross-browser in Chromium, Firefox and WebKit through Playwright (real Safari and Samsung Internet are yours).
- The contrast pass on the rust gradient and one `polish` pass.
- `npm run verify`, push, results in this file, and the list of what is left before launch.

### Not doing without a decision
Any new dependency, any third party (analytics, testers), any production deploy, any placeholder filled in, and any change to a gate.

---

## 2026-11-08 — Phase 10 results so far, and what is blocked on you

Status: **built and verified except the items below; not closed, not deployed.** Branch `phase/10-hardening-launch`.

### Built (decisions 1 to 7 as recommended)

- Prerender step (`scripts/prerender.mjs`, no new dependency): per-route HTML for the 13 pages, event and news slugs and cabinet years from data, plus `404.html`; title, description, canonical, Open Graph, Twitter, JSON-LD, noscript text, sitemap, robots, headers. Noindex until `VITE_INDEXABLE=true`; canonical, sitemap and JSON-LD need `VITE_SITE_URL`. Event JSON-LD only with a confirmed venue (ICT Fest 2025 has none).
- Share images (`npm run og`, JPEG, committed in `public/og`, under 250KB, the one WebP exception); `check:images` allows them.
- `public/_headers` (cache, security, CSP in report-only), `.github/workflows/ci.yml`, tab-title hook.
- Gates: `check:seo` (inside `build`), `verify:seo` (indexable mode and synthetic records, inside `verify`), `check:placeholders` now also lists the missing `VITE_SITE_URL` and `VITE_INDEXABLE`.
- Performance: each page preloads its own chunks, the stylesheet is inlined, long photo grids fetch a photo when it is within 300px of the screen (gallery and event pages went from 1.3 to 1.4MB to 570 to 640KB), heading order fixed on event and news pages. `check:bundle` ignores the injected preloads (entry 111.3KB, largest route 177.9KB of 180KB).
- Tools: `npm run lighthouse` (pinned Lighthouse 13.6.0 fetched with npx, served like Pages by `scripts/pages-server.mjs`, median of 3), `npm run verify:browsers` (Chromium, Firefox, WebKit smoke on every route).

### Measured

Lighthouse 13.6.0, mobile, simulated slow 4G and 4x CPU, median of 3, built site served like Cloudflare Pages. Accessibility 100, best practices 100, CLS 0 on every route; SEO 100 (the 404 page is 66 on purpose: noindex).

| Route | Perf | LCP | | Route | Perf | LCP |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 89 | 3.3s | | Gallery | 71 | 5.3s |
| About | 86 | 3.3s | | Resources | 88 | 3.2s |
| Story | 88 | 3.7s | | News | 86 | 3.4s |
| Leadership | 89 | 3.2s | | Get Involved | 89 | 3.3s |
| Clubs | 88 | 3.4s | | Shop | 83 | 4.3s |
| Events | 78 | 4.6s | | Contact | 92 | 3.2s |
| Event detail | 73 | 4.9s | | 404 | 91 | 3.2s |

The earlier "Home 90" (80 to 90) was an older Lighthouse; on 13.6.0 the same build was 72 to 77 before this phase's changes, so the two are not comparable. Nine of 14 routes are at or above the 85 floor; none reach LCP 2.0s (target) or 2.5s (ceiling). Cause: the page is an empty shell until JavaScript runs, so the largest image is not in the first HTML and decorative ring text (Events, Shop empty states) paints only after the page chunk and its reveal. Chromium smoke (14 routes, 360 and 1440): clean.

`npm run verify`: lint, build, bundle, SEO, 57 route checks, style guide, supporting pages and motion leak checks all pass. **One gate is red: the 4x-CPU wipe to `/`, 1129ms against the 1000ms ceiling** (1x passes, worst 715ms). This machine was not quiet (33 Chrome processes, VS Code, a Django server, the EA app, about 2.5GB free), so decision 4's re-measure has not happened yet. Main before this phase failed the same way (1.08 to 1.25s).

### Blocked on you, or needs a decision

**8. Wipe gate re-measure (decision 4).** Close the Django server, the EA app, extra Chrome windows and anything heavy, plug in, and tell me; I run `verify:shell` eight times. Pass at or under 1.0s: no change. Still red: the median-of-three change from decision 4.
Answer: _

**9. Firefox and WebKit.** The installed Playwright browsers are older than Playwright 1.64 wants, so `verify:browsers` cannot start them. `npx playwright install firefox webkit` downloads about 200 to 300MB (size estimated, from Playwright's own servers). Recommendation: yes. Alternative: skip, and treat real Safari and Firefox as your device pass.
Answer: _

**10. Slow routes (Events 78, Event detail 73, Gallery 71, Shop 83).** Recommendation: add an early image preload to the prerendered HTML for event, news and gallery pages (small, about 0.3s), then judge the rest on real-phone numbers, since Lighthouse's slow-4G and 4x CPU setting is harsher than the PRD's "4G" wording. Alternative: put a static first screen in the Home HTML (a visible seal and name before JavaScript runs). It would lift LCP most, but it departs from the decision-1 empty shell and needs a hydration-safe swap with the hero, so it is your call.
Answer: _

### Still to do in Phase 10

Wipe re-measure (8), Firefox and WebKit (9), the image preload (10), the contrast pass on the rust gradient and one `polish` pass, keyboard and reduced-motion passes on event, gallery and the changed pages, then a final `npm run verify`.

### Launch list: only you (unchanged from the plan above)

Real contacts and footer lines (`check:placeholders` lists them), the domain and www or apex, Cloudflare (Pages project, `SEND_EMAIL` binding, `FORM_TO`, `FORM_FROM`, `VITE_FORM_ENDPOINT`, `VITE_SITE_URL`, then `VITE_INDEXABLE=true` after sign-off, Web Analytics), the chairman's sign-off on draft copy, the real-phone pass (which phone?), a real form send and a real WhatsApp share after deploy, dates and venues, the 12 empty photo files, and your go-ahead before any production deploy.

### 2026-11-08, later: decision 8 (wipe gate) outcome

Answer to 8: you closed one Django process; the machine was still not fully quiet (Chrome and one Django process left). Eight single-sample runs at 4x CPU: 3 pass, 5 fail, worst route 861, 936, 980, 1001, 1027, 1044, 1108, 1130ms (median about 1.01s, `/` in six of eight). 1x always passed (719 to 766ms). Per decision 4's fallback, `verify:shell` now gates on the median of three measurements per route, ceiling unchanged at 1.0s. Four runs of that: 861, 924, 966 pass, 1031ms (`/`) fail. Better, not deterministic: `/` sits at 0.86 to 1.03s on this machine. Not a Phase 10 regression (`main` was 1.08 to 1.25s). If you want it green every time, the next lever is Home's deferred chunk; say so and I will take it.

### 2026-11-08, later: decision 9 (Firefox and WebKit) outcome

Answer to 9: yes. Downloaded Firefox 157 (123.8MiB) and WebKit 27.2 (60.2MiB) from Playwright's CDN. `npm run verify:browsers`: Chromium, Firefox and WebKit all pass on 14 routes at 360 and 1440 (no console errors, failed requests, sideways overflow, missing h1 or wrong titles). This is the engine, not a real iPhone or Samsung Internet: those stay in your device pass.

---

## 2026-11-08 — Phase 10 close-out: what is done, what is left before launch

Status: **built and verified except one red gate; not deployed; waiting on you for the items below.** Branch `phase/10-hardening-launch`, pushed.

### Final verification (`npm run verify`, one clean pass)

Passes: lint, build (tokens, contrast, images, typecheck, vite build, prerender, `check:seo`), `check:bundle` (entry 111.3KB, largest route 177.9KB of 180KB), `verify:seo` (indexable build and synthetic records), 57 route checks, style guide, supporting pages, motion leak checks, shell checks except the one below. `verify:browsers`: Chromium, Firefox, WebKit clean on 14 routes at 360 and 1440.
**Red: the 4x-CPU wipe on `/`: 1113ms against 1000ms** (median of three). 1x passes (worst 707ms). Across all runs this session `/` at 4x sat between 0.86 and 1.13s, and `main` before this phase was 1.08 to 1.25s. Not a Phase 10 regression and not a PRD rule (the PRD's 0.8s is the 1x figure, which passes). Open choice, not mine to make silently: (a) accept it as a known stress-proxy miss, (b) I take Home's deferred chunk, (c) raise the 4x ceiling to 1.2s.
Answer: (a) Accept the miss (2026-11-08). The gate and its 1.0s ceiling are unchanged, so `npm run verify` will keep reporting this one check red on a loaded machine until Home's chunk is taken or the ceiling is revisited. Everything else it checks is green.

Also fixed in passing: the dev-server "Outdated Optimize Dep" 504 in `verify:styleguide` (the new Vite scripts now use their own cache folder).

### Performance, honestly

Lighthouse 13.6.0, mobile, simulated slow 4G and 4x CPU, median of 3 (table above in this file): 9 of 14 routes at 86 to 92; Events 78, Event detail 73, Gallery 71, Shop 83. LCP 3.2 to 5.3s on every route against the PRD's 2.0s target and 2.5s ceiling. Accessibility, best practices 100, CLS 0 and SEO 100 everywhere (404 is 66 on purpose). The image preload (decision 10) is in but changed nothing measurable. The remaining cause is the empty shell: nothing is painted until JavaScript runs. **The PRD budget (LCP under 2.5s, Lighthouse 85 floor on every route) is therefore not fully met on this tool and setting.** The one lever left that moves it is a static first screen in the Home HTML (and the equivalent on photo pages), which departs from decision 1's empty shell. Real-phone numbers will show whether it is needed (Lighthouse's slow-4G and 4x CPU is harsher than the PRD's "4G").
**11. Static first screen: do it now, or wait for real-phone numbers?** Recommendation: wait for the real-phone pass, then decide. Alternative: I build it now (a visible seal and name in the Home HTML, swapped out by the app on mount, checked for layout shift and the hero's timing).
Answer: _

### Before launch: only you

1. Real contacts and footer lines in `src/data/contacts.ts` and `src/data/site.ts` (`npm run check:placeholders` lists them).
2. The domain, and www or apex (one canonical host, the other redirects).
3. Cloudflare Pages: connect the repo, Node 22, build `npm run build`, output `dist`; Email Routing `send_email` binding `SEND_EMAIL` (verified inbox), variables `FORM_TO`, `FORM_FROM`, build variables `VITE_FORM_ENDPOINT=/api/form` and `VITE_SITE_URL`; Web Analytics on; the custom domain. Then, only after the chairman's sign-off, `VITE_INDEXABLE=true`.
4. The chairman's sign-off on the draft copy (pillars, Home identity statement, About lines, proposed structure, faculty wording, vision, mission and values, "Why take part", removal wording, every Our Story beat), and officer names before any cabinet year is seeded.
5. The real-phone pass on a mid-range Android: `npm run build:device && npm run preview:device`, `http://<this PC>:4173/?fps`, Run scroll test and paste the JSON; fonts and fallback shift; menu and lightbox touch; lightbox swipe; Web Share; `.ics` download; the blank gap below Home's hero; Lighthouse on the phone. Plus real iPhone Safari and Samsung Internet if you can.
6. After deploy: a real form send, a real WhatsApp share of an event link (checks the JPEG share image), Lighthouse on the live URL, 404 on the live site, analytics receiving.
7. Dates for Freshers' Gala and FETSA Dinner, a venue for ICT Fest, news posts, clubs, resources, products, officer portraits with consent: all stay designed empty states until given.
8. Delete the 12 empty photo files in `FOSSA_WEB\images`.
9. Your go-ahead before any production deploy, and your go-ahead to merge this branch into `main`.

### What I can still do on request

Take Home's deferred chunk for the wipe gate (a above); build the static first screen (11); run Lighthouse on the live URL after you deploy; update the Open items table at the next cleanup.

## 2026-11-09 Remove the CI workflow

Status: done

`.github/workflows/ci.yml` was added in Phase 10 as part of decision 6 and was not raised as its own decision. Al-Farhan asked for it to be removed. Lint, typecheck and build stay available as npm scripts.
