# PLAN.md — Plans and decisions

Live file: what is open, what is carried forward, and what comes next. Append new plans and decisions at the bottom as dated entries with a status line, each decision as a numbered question with a recommendation, the alternative and an empty `Answer: _` line. Resolved decisions are pruned when Al-Farhan asks for a cleanup; their outcomes live in `CLAUDE.md`, `docs/PRD.md` and the git history.

Last cleanup: 2026-10-17. The plans, decisions and results of Phases 0 to 4 now live in ARCHIVED_PHASE_PLANS.md (human history; agents do not read it).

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

## 2026-11-07 Phase 5: data layer

Status: done on `phase/5-data-layer`. You answered "use all the recommended answers", so decisions 1 to 6 went as recommended.

Built: `src/types/content.ts` (all 9 PRD types plus `ImageRef`, `EventView`, `EmptyStateCopy`); `src/data/{cabinets,pillars,events,news,clubs,resources,gallery,products,emptyStates}.ts`; `src/lib/content/*` access functions for each; `src/lib/utils/date.ts` (the one date formatter). `events.ts` has ICT Fest 2025 (2025-04-12, flagship, 14 gallery photos) and `pillars.ts` has the six draft pillars (decision 5 was overridden after your `PILLARS.md` answers: `check:pillars` passes with the "no officer has confirmed" warning). Everything else is an empty typed array with designed empty-state copy (`getEmptyState`). Duplicate years, slugs, ids, an officer whose `year` differs from its cabinet, and unknown photo slugs all throw at load, so a data typo cannot reach a page.

Cabinet-year test: a throwaway fixture with two years (2025, 2027) listed out of order returned years newest first, officers by `rank`, 2026 absent, `current` = 2027, with no code change. Event status flipped upcoming, ongoing, past across 11 to 13 April 2025, and Home falls back to recent events when none are upcoming.

Deviations from the PRD types, for your attention:
- `EventItem.venue` and `summary` are optional (decision 4: omit rather than guess); `status` is not stored, it is `EventView.status`, derived at runtime (the PRD's own rule).
- `GalleryItem` holds a photo slug instead of `src, alt, width, height`, and event `cover`/`gallery` are slugs: dimensions and alt come from the photo manifest, since built URLs are hashed.
- `Pillar.accent` is optional (the six pillars carry none and no icon until Phase 7 fixes the accent set); `EventItem.category` is a plain string until the real categories are known.

Verification: typecheck, lint (0 warnings), build, `check:bundle` (first visit 157.8KB, unchanged: nothing imports the new modules yet), 54 route checks, style guide and motion leak checks all pass. `verify:shell` fails one check, the pre-existing route-wipe ceiling (see Open items). No pages changed, so there is nothing new to screenshot.

---

## 2026-11-07 Phase 6: hero sequence

Status: done on `phase/6-hero-sequence` (pushed, not merged). You answered "Do recommendation for all", so decisions 1 to 8 went as recommended; deviations are listed below.

Built: `components/motion/HeroSequence.tsx` (all timeline code; `hero` tokens in `lib/motion.ts`; geometry in `styles/hero.css`; copy in `data/site.ts` `heroCopy`). Home renders it with a paper scaffold section after it. Load beat: ring hairlines draw (DrawSVG), seal fades up, headline rises by line (SplitText), lamp lights, cue arrives. Desktop (1024px and up): the hero sticks for 1.5 screens while the seal slides to the centre and grows about its bulb, the ring turns and fades, and the bulb's window outgrows the screen into the paper section (no seam). Phones: no pin; seal and ring scale and fade as the hero leaves. Reduced motion: no pin, no scrub, no turn, one 0.2s fade. Headline is "FETSA" plus the full name inside the `h1`, no tagline. A `<noscript>` block is in `index.html`.

Deviations from the plan, for your attention:
- Desktop uses CSS `position: sticky` in a tall track with a scrubbed ScrollTrigger, not a ScrollTrigger pin: the pin added about 160ms (at 4x CPU) to the route wipe to `/`; sticky did not.
- No separate paper disc: the seal itself scales until its window fills the screen (it re-rasterises sharply; `will-change` on it made it blurry), then fades. The ring grows to 1.6x at most and is gone by 35% of the scroll: scaling it further cost frame rate (SVG lettering re-raster). That was the only fallback-ladder step needed.
- The `<noscript>` block has no links: without JS the routes do not render, so a link would lead nowhere. Real per-route HTML waits for the Phase 10 pre-render.
- `Stamp` now repeats its label to the nearest whole fit (the old rule doubled a long label and squeezed it); short labels render as before.
- The isolated dev-only prototype route (`/lab/hero`) was built and measured, then removed once the hero lived on `/`. The proof script stays: `npm run proof:hero`.
- Gates: `verify:shell` wipe is under 0.8s at 1x and under 1.0s at 4x CPU (decision 1); the `verify` scripts expect Home's `h1` to be the hero headline; `verify:motion` also runs a leak check with the hero as the page left and returned to.

Frame rate (the `?fps` meter bar: median at most 17ms, p95 at most 20ms, jank under 5%, no stall over 50ms), device build of `/`, scroll test through the page: phone 360px at 4x CPU PASS (jank 0.6 to 1.1%); desktop 1440px at 4x CPU PASS (jank 0 to 3%); both PASS at 1x. In the isolated prototype the first version failed on desktop (12 to 15% jank) because the ring scaled with the seal; capping it fixed that. Not proven: a real mid-range Android (Open items).

Verification: typecheck, lint (0 warnings), build, `check:bundle` (Home first visit 161.0KB of 180KB), 54 route checks, style guide checks, `verify:shell` (wipe to `/` at 4x 778ms; worst route at 1x 726ms), the hero run of `verify:motion` (no leaks over 25 round trips, 15 bursts, 10 back/forward steps, 10 reduced-motion flips) and axe on `/` at 360, 1440 and reduced motion (0 violations) all pass. `npm run verify` as one command is red only for the borderline crossfade check in Open items. Screenshots of 0, 25, 50, 75 and 100% of the sequence at 360 and 1440px were read, and the reduced-motion hero at 360, 768 and 1440px.

---

## 2026-11-07 Phase 7: core pages

Status: done on `phase/7-core-pages` (pushed, not merged). You answered "Accept all", so decisions 1 to 12 went as recommended. Phase 6 was merged first (f045e8a), with the report file committed to it at your request.

Built: Home after the hero (identity statement, the pillars sequence, events, leadership teaser, gallery strip, call to action), About, Leadership with `/leadership/:year`. Copy in `src/data/pages.ts` (all draft); accents and icons in `src/components/ui/pillar-style.tsx` (six existing tokens plus `lucide-react` icons, every pair 5.70:1 or better); `Pillar.accent` and `icon` set in the data. The pillars sequence is CSS sticky plus a scrubbed move on desktop (the hero's technique), a snap carousel on phones and a grid under reduced motion. Leadership: year chips are links, the grid swaps by key (out downward, in on a spring), the selected fill slides along the rail, and the shell no longer wipes between years (`PageTransition` now updates the page for a same-key change).

Deviations, for your attention:
- The year switch uses `motion/mini`, not Motion's layout bundle: that cost about 45KB gzipped on Leadership and broke the budget. The sliding fill is a hand-written FLIP.
- About's diagram lines are scaled hairlines (transform), not DrawSVG: DrawSVG cannot measure a stretched SVG.
- The duotone photo lifts to colour on hover only, not on entry.
- Home's identity statement, pillars and everything after them load in a deferred chunk after idle (see Open items). Without it the route wipe to `/` measured 1000 to 1090ms at 4x CPU and Home's first visit was 182KB.
- Hero ring lettering now starts fading at 0 instead of 0.35s (Home load time).
- `check:bundle` lists real routes separately from deferred chunks. `verify:motion` crossfade ceiling is 600ms (decision 1). `verify:routes` expects "Leadership" as the h1 on year routes.
- Bugs fixed on the way: the header went transparent again past the height measured at load on a lazily loaded page (`useScrolled`); the identity statement carried an `aria-label` on a `<p>` (`SplitHeading`).
- Left out, and why: see Open items (numbers, merch, faculty paragraph, congress tier).

Verification: typecheck, lint (0 warnings), build, all gates, `check:bundle`, 54 route checks, style guide, motion leak checks (hero run too), shell checks: `npm run verify` exits 0 (4x CPU wipe worst 882ms, 1x worst 736ms). The year switch was run end to end in Chromium (no wipe, scroll kept, back works, unknown year shows the empty state, same with reduced motion) and the indicator was sampled mid-flight. axe on the full Home at 360, 1440 and reduced motion: 0 violations; Lighthouse in Open items. Screenshots of every section of Home at 360 and 1440, About at 360 and 1440, Leadership empty and with the fixture, and reduced-motion Home were read. The impeccable detector reports no findings.


---

## 2026-11-08 Phase 8: supporting pages

Status: done on `phase/8-supporting-pages` (pushed, not merged). You answered "Accept all", so decisions 1 to 9 went as recommended; deviations and results are at the end of this entry. Branch cut from `main` (c519ac2, Phase 7 merged). Superpowers and impeccable were both loaded.

**What the data allows.** Only Events and Gallery have content (ICT Fest 2025, its 14 photos). Clubs, Resources, open roles, elections, membership, role emails, address, map and hours are all absent, so those ship as designed empty states or are left out, never invented. Pages are built to the PRD in full and verified with dev-only fixtures (`?fixture=`, the cabinets pattern), so filters, expand-in-place and the year filter are proven without fake data in production.

**Per page (shape).**
- **Events** (`/events`, `/events/:slug`): Upcoming (branded empty state pointing to the archive) and Past archive using `EventCard`. Year and category filters appear only once the data has two or more of either. Detail: cover, date, venue and body only when present, the event's gallery, share (Web Share where available, copy link, a WhatsApp link), and add-to-calendar (an `.ics` download plus a Google Calendar link) only for upcoming or ongoing events. No related events until a second event exists. Motion: card stagger, filter crossfade.
- **Gallery**: justified rows from the manifest's known dimensions (no layout shift), grouped by year and event, chips shown only with two or more groups. All 14 ICT Fest frames; the 5 Our Story photos stay for Phase 9. Reveal stagger only; no scale-on-scroll (budget).
- **Resources**: calm list grouped by category, size and type shown before the download (`3.2 MB PDF`, also in the link's accessible name), filter and search appear once there are enough items. Empty state until files exist. Light motion.
- **Clubs**: card grid with category filter and expand-in-place, plus the "start a club" CTA to Get Involved. Empty state until clubs are confirmed.
- **Get Involved**: why get involved (invitation copy, marked draft), how to join, open roles, elections, and the working form. Anything without a confirmed fact is an empty state or omitted.
- **Contact**: form, socials from `contacts.ts` (still placeholders), the photo and name removal section. Role emails, location, static map and office hours are omitted until you supply them.

**Build order (commits on the branch):** shared pieces (form kit and submit adapter, filter chips, fixtures), then Events, Gallery with lightbox, Resources and Clubs, Get Involved and Contact. `PlaceholderPage` and the scaffold stay until Phase 9 (Story, News, Shop still use them). Per-route Open Graph, `Event` structured data and sitemap are Phase 10; Phase 8 keeps the data they need.

### Decisions

1. **Where do form submissions go?** (Get Involved interest form and Contact form; no backend in v1, and a new dependency or third party is yours to decide.)
   Recommendation: one `submitForm` adapter in `src/lib/forms/` that POSTs JSON to a configurable endpoint (`VITE_FORM_ENDPOINT`), no npm dependency. Behind it, a Cloudflare Pages Function in the repo (`functions/api/`) that validates and emails the FETSA inbox, since the PRD's host is Cloudflare Pages: no third-party form vendor holds student data. Spam control is a hidden honeypot plus a minimum-fill-time check, no CAPTCHA and no cookie. Honest limit: the function needs your Cloudflare account and a real destination mailbox, so it is proven only at deploy (Phase 10). In Phase 8 the forms are proven end to end (validation, sending, success, failure, retry) against a dev-only mock endpoint; a production build without an endpoint shows a designed "form not open yet" note pointing to the email, and `check:placeholders` fails until it is set.
   Alternative: a hosted form service (Formspree, Web3Forms or similar): works the moment you create an account and paste a key, but a third party stores the students' names and messages, it adds a privacy line to disclose, and free tiers have limits. A `mailto:` link is the no-service fallback, but it has no success or error state, so it does not meet the exit criterion.
   Answer: accept recommendation (2026-11-08)

2. **Form fields and the reply channel.**
   Recommendation: Get Involved as the PRD says (name, programme, year of study, interest area, message) plus a required email, because without a reply channel the form is a dead end; message optional. Programme is free text (no invented programme list), year of study is Year 1 to 5 plus "Other", interest areas are Join, Volunteer, Run for office, Start a club, Other (not the draft pillars). Contact: name, email, topic (General, Photo removal, Cabinet records, Other), message. A one-line notice under each form says who receives it and that it is used only to reply.
   Alternative: email optional, with a phone or WhatsApp field instead. More inclusive for students without email, but it collects a phone number.
   Answer: accept recommendation (2026-11-08)

3. **Lightbox approach and bundle cost.**
   Recommendation: hand-built on the native `<dialog>` (`showModal` gives the focus trap, Escape and focus restore), arrow keys, pointer-event swipe on touch, a hand-written FLIP open from the thumbnail with `motion/mini` (already in the bundle, as in Phase 7's year switch), Lenis paused while open. Loaded by dynamic import on first open, so it is not in the Gallery's first-visit weight. My estimate (measured at build, not yet known): about 4 to 5KB gzip for the lightbox and about 5KB for the page. Headroom today is 18.6KB for a placeholder route and 11.6KB against the largest real route, so Gallery should land near 166 to 168KB of the 180KB budget.
   Alternative: a library (yet-another-react-lightbox or PhotoSwipe). Less code to own and more features (zoom), but a new dependency; I expect roughly 10 to 15KB gzip (an estimate from memory, not measured), which would take Gallery to about 175 to 180KB and use most of the headroom Phases 9 and 10 need.
   Answer: accept recommendation (2026-11-08)

4. **Gallery layout.**
   Recommendation: justified rows (flex rows sized from each photo's width and height, so reading and tab order follow the data and nothing shifts), grouped under year and event headings.
   Alternative: CSS-columns masonry. Looks looser but reads and tabs down the columns rather than across, and heights are less predictable.
   Answer: accept recommendation (2026-11-08)

5. **Events with no photo (Freshers' Gala, FETSA Dinner).** The open item asks for designed no-photo states, but those two events are not in the data and have no dates.
   Recommendation: do not add them. Prove the `NoPhoto` fallback on the Events page and an event detail with a dev-only fixture event, and add the two events when you give me real dates.
   Alternative: add them now as undated "annual" events. That needs a data-model change (`date` is required) and a claim you have not confirmed, so I do not recommend it.
   Answer: accept recommendation (2026-11-08)

6. **Resource files and university links.**
   Recommendation: small files (about 2MB or less each, since students pay for data) live in `public/resources/` and are committed; larger ones use an external `url`. No file is committed without your say-so. "Useful university links" is omitted until you give me the links.
   Alternative: all files external (Drive or the university site): keeps the repo light, but links can break and the size shown can drift from the real file.
   Answer: accept recommendation (2026-11-08)

7. **Get Involved facts that do not exist yet.** Membership process, open roles, election cycle.
   Recommendation: show each section's heading with a designed empty state in your voice ("No roles are listed yet. Tell us what you would like to do in the form."; "Election dates have not been announced."), and omit the membership how-to until you tell me how someone joins. The empty states say only what is true: nothing is listed, not that nothing exists.
   Alternative: omit the three sections entirely until facts arrive. Shorter page, but the PRD's structure disappears and the form has less context.
   Answer: accept recommendation (2026-11-08)

8. **Photo removal by contact email.** (Open item: Photo consent.)
   Recommendation: a "Photos and names" block on Contact that says how to ask for removal (email, or the form with the Photo removal topic, naming the photo or the page), plus an "Ask to remove this photo" link in each lightbox that opens an email prefilled with the photo's slug. When a request comes in, the photo's `consent` in the manifest goes to `pending` and the images are rebuilt. The block makes no promise of a response time unless you choose one.
   Alternative: the same block with a stated target (for example "within 7 days"). It reassures people, but it is a commitment someone must keep, so it is your call.
   Answer: accept recommendation (2026-11-08)

9. **Contact content that does not exist.** Role emails, faculty building location, static map image, office hours.
   Recommendation: omit all four, and build the section so each appears from a data edit when supplied. Only the general email and socials show, still placeholders, so `check:placeholders` keeps failing until they are real.
   Alternative: show a "Find us" empty state with no address. Honest, but adds a block that says nothing.
   Answer: accept recommendation (2026-11-08)

**Not decisions (will follow the PRD):** every page keeps one h1 and the Phase 7 section pattern; forms use `Field`, `Input`, `Select`, `Textarea` with inline errors announced to screen readers and never colour-only; all pages checked at 360, 768 and 1440px in the in-app browser; exit is `npm run verify`.

### Results

Built: Events (`/events`: Upcoming with a branded empty state that points to the archive, a lazy archive with year and category filters that appear only with two or more of either; `/events/:slug`: cover, date, venue and text only where the data has them, share by Web Share, copy link and WhatsApp, add to calendar as an all-day `.ics` and a Google Calendar link for events still to come, the event's photos); Gallery (grouped by event, all 14 ICT Fest frames, lightbox); Resources (grouped by category, type and size shown before the download and in the button's name, search from 8 files); Clubs (type filter, expand in place, "Start a club"); Get Involved (invitation, empty states for roles and elections, the form, interest preselected from "Start a club"); Contact (form, channels, "Photos and names"). Forms: `src/lib/forms/` (schema shared with the browser and the function, `submitForm`, a dev-only mock), `components/sections/forms/`, `functions/api/form.ts`. Dev-only fixtures: `?fixture=events|clubs|resources|all` and `?formmock=fail|offline|slow`; none of it is in the production build (`verify:routes` greps `dist`).

Deviations, for your attention:
- **The bundle estimate was wrong** (Open items): Gallery first visit is 178.6KB, not the 166 to 168KB I gave; the photo manifest was left out of it. Events and Event detail went over 180KB on the first build and were brought back by lazy-loading the archive and the event photos, so both are still under 2KB of the limit.
- **Justified rows are even rows today**: every photo is converted to 3:2, so the "justified" layout is a uniform grid. It takes each photo's real ratio, so another shape would lay out correctly.
- **Contact "Find us" comes before the form on a phone**, since the two share one column order. Easy to reorder if you want the form first.
- The lightbox traps Tab itself (the native dialog alone let focus out to the browser chrome in a test), and the shot script now names files for URLs with a query (`/events?fixture=events`).
- The "Ask to remove this photo" link goes to the contact form with the photo named while the email is a placeholder; it becomes a prefilled email as soon as `contacts.ts` has a real `href`.

Verification: typecheck, lint (0 warnings), build, all gates, `check:bundle` ok, 57 route checks, style guide, `verify:supporting` (lightbox in both motion modes: open from a thumbnail, focus in and trapped, arrows and swipe wrap, Escape and an empty-space click close, focus returns, page unlocks; forms: errors, bad email, sending, success, server and network failure with answers kept, honeypot sends nothing, prefill; Events filters and calendar file dates; Clubs filter and expand; Resources search and size before download; empty states; axe 0 violations on 11 pages and states at 360 and 1440px), motion leak checks (hero run too) and shell checks (wipe worst 716ms at 1x, 860ms at 4x CPU): `npm run verify` exits 0. The impeccable detector reports no findings. The Function's validation was smoke-tested in Node (bad shapes, invalid fields, honeypot and fast-fill dropped, no email sent); the email step itself was not run. Screenshots of Events (empty and fixture), event detail, Gallery, the lightbox, Clubs, Resources, Get Involved and Contact at 360 and 1440px, and reduced motion, were read. Lighthouse was not run this phase.

---

## 2026-11-08 Phase 9: Story, News, Shop (plan)

Status: approved (accept all, 2026-11-08), done on `phase/9-story-news-shop` (pushed, not merged). Cut from `main` (2abf19f, Phase 8 merged at your word). Superpowers and impeccable were both loaded; `shape` was run per page below (no DESIGN.md exists; PRODUCT.md and the PRD stood in).

**What the data allows.** Our Story, News and Shop have no content of their own: `news.ts` and `products.ts` are empty, there is no confirmed FOSA to FETSA date, and the 5 "archive" photos are not archive: they are ICT Fest 2025 group frames (12 April 2025) with the old FOSSA balloons and banner behind the people. They show the FOSA decor, not the FOSA era, so no caption may say otherwise. Every page is built to the PRD in full, proven with dev-only fixtures, and ships real data only where it exists.

**Per page (shape).**
- **Our Story** (`/story`, Experience mode): a vertical timeline as a data list (`src/data/story.ts`: marker, title, body, optional photo, `confirmed` flag), so a confirmed date is a data edit. A scroll-drawn spine (DrawSVG) with beat panels; on desktop one pinned sequence (CSS sticky plus a scrubbed spine, the technique of the hero and pillars), on phones stacked panels with progress reveals, under reduced motion a plain static list. A thin rust progress line at the top. Beats without a confirmed date show a mono marker "Date to confirm", never a guessed year; year counters only where a year exists.
- **News** (`/news`, `/news/:slug`, Read mode): index with a featured lead and a reverse-chronological list (category filter only from 2+ categories, reusing `FilterBar`); article at about 70ch with author and date, read-progress line, share (reuse of the Events share buttons), and related items from 2+ posts. Light motion only. An unknown slug renders a branded "no such post" state.
- **Shop** (`/shop`, Persuade mode, quiet): a branded empty state, plus the real catalogue built behind it (product card, price in UGX, variants, order action, link to the event it belongs to), shown only through `?fixture=products` in dev.

### Decisions

1. **How the photo manifest is split to win back first-visit headroom.** Measured now (production build, gzip): entry 110.8KB; first visit Event detail 179.7KB, Events 179.0KB, Gallery 178.6KB. The photo manifest is 5.46KB gzip and ships whole with every photo page: 1.63KB of it is the 5 Our Story photos, 0.71KB is variant file names, byte sizes and quality that the runtime does not use, and 3.29KB is the 19 blur placeholders (24px).
   Recommendation: three changes, in `scripts/images/convert.py` and `src/lib/content/photos.ts`: (a) write the archive photos to their own `manifest.archive.json`, loaded only by Story; (b) emit a slim runtime manifest (the full one stays as the gate input for `check:images`); (c) re-run `npm run images` with the blur at 16px instead of 24px (measured in a scratch script on the real photos: 3.29KB becomes 1.91KB; the sources and Pillow are on this machine). My estimate, to be measured after the change: about 3KB off every photo page, so Event detail about 176.7KB, Events about 176.0KB, Gallery about 175.6KB. Needs your look at the 16px blur on the Gallery, since it is a visible change to the loading state.
   Alternative: (a) and (b) only (about 1.8KB, no image rebuild, no visible change). Or replace blurs with one average colour per photo (about 3KB saved, but it drops the PRD's "blurred placeholders").
   Answer: accept recommendation (2026-11-08)

2. **What Our Story says.** The only facts on record (PRODUCT.md, your answers of 2026-10-17): the faculty was the Faculty of Science and its students' body was FOSA; it became the Faculty of Engineering and Technology and the association FETSA; the seal is a gear ring, a lightbulb with a USB-symbol filament and a ribbon; ICT Fest 2025 happened on 12 April 2025. What drove the rename, its date, the meaning of the seal and where FETSA is heading are not known.
   Recommendation: four beats. Then (Faculty of Science, FOSA; marker "Date to confirm"). The change (the rename; marker "Date to confirm"; what drove it is left out). The mark (the seal as drawn, with its meaning left as an open line, "What it stands for is being confirmed"). Now (ICT Fest 2025, 12 April 2025, with the 5 frames captioned truthfully as ICT Fest 2025, the old decor in view). A closing open panel, "This story is still being written", with a link to Contact (topic "Cabinet records") for people who hold the history. The "where it is heading" beat is omitted. Every line on the page is marked a draft until you confirm it.
   Alternative: ship Story as one designed empty panel ("Our story is being written") plus the call to contribute, and build the timeline only when dates arrive. Nothing to confirm, but the second most animated page is then blank.
   Answer: accept recommendation (2026-11-08)

3. **News: empty state or one real post.**
   Recommendation: ship the empty state ("No news yet", existing copy) with the index and the article layout fully built and proven by `?fixture=news`. The only real post I could write is an ICT Fest 2025 recap, and its summary, venue and results were left out of Phase 8 because they are not confirmed, so a post would be invented.
   Alternative: you give me one real post (title, date, category, body) and it ships as the lead item: a data edit in `news.ts`, no code.
   Answer: accept recommendation (2026-11-08)

4. **Shop wording and the order action.** PRD open question: it is not confirmed that FETSA sells anything. The PRD says "coming soon", which promises merchandise.
   Recommendation: say "No merchandise is listed yet" (existing `shop` copy), never "coming soon". When products exist, the order action opens Contact with the topic "Merchandise" and the product named (a prefilled WhatsApp message needs a real number; `contacts.ts` is still placeholders). No product, price or size is invented.
   Alternative: use the PRD's "coming soon" wording on the assumption merchandise is planned. Better looking, but a claim you have not made.
   Answer: accept recommendation (2026-11-08)

5. **The Shop notify action.** It collects an email address, so it needs the form endpoint (Open items: the Cloudflare Function is not connected yet).
   Recommendation: a one-field "Tell me when there is something" form on the existing form kit and the same `VITE_FORM_ENDPOINT` function (a new `notify` kind in `src/lib/forms/schema.ts` and `functions/api/form.ts`). No new dependency, no third party, nothing stored: the function emails the FETSA inbox, as for the other forms. A line under it says the address is used only for that. Until the endpoint exists the production build shows the same "not open yet" note as the other forms.
   Alternative: no capture at all; the empty state links to the socials and Contact instead. Nothing to collect or disclose, but the PRD's notify action is dropped. A mailing-list service (Mailchimp or similar) is the third option; I do not recommend it, for the same reason as Phase 8 decision 1.
   Answer: accept recommendation (2026-11-08)

**Not decisions (will follow the PRD):** one pinned sequence per page (Story only); the scaffold (`PlaceholderPage`, `src/data/scaffold.ts`, `src/lib/content/scaffold.ts`) is deleted when the last real page lands; `verify:supporting` grows to cover Story, News and Shop (states, axe at 360 and 1440px, reduced motion); every page seen in the in-app browser at 360, 768 and 1440px; exit is `npm run verify`, a push and results here, then the Phase 10 start prompt. `check:pillars` is not touched (no pillar copy).

### Results

Built: the photo manifest split (`convert.py` writes `runtime.json` for the site and `archive.json` for Our Story beside the full `manifest.json`, which stays the gate's input; blurs at 16px; `getPhoto` no longer finds archive photos, `getArchivePhoto` lives in its own module that only Story imports; `check:images` now also checks the slim files against the full manifest). Our Story (`/story`: four draft beats from `src/data/story.ts`, a pinned stage on desktop with the spine drawn by DrawSVG and one beat in view at a time, a plain list with reveals on phones, tablets and reduced motion, a progress line along the top, and a closing invitation to share what you know that links to Contact with the topic "Cabinet records"). News (`/news`, `/news/:slug`: empty state in production; featured lead, list, category filter from two categories, article at 65 characters with date, author, cover, share and related posts, all proven with `?fixture=news`; an unknown post shows "Post not found"). Shop (`/shop`: "Nothing in the shop yet", the notify form, and the catalogue with price in UGX, variants, an unavailable state, a link to the event and the order link, proven with `?fixture=products`). `ShareActions` moved out of the events folder to `components/ui` and is shared. The scaffold (`PlaceholderPage`, `scaffold.ts`) is deleted.

Deviations, for your attention:
- **The manifest saving was smaller than estimated**: 2.3 to 2.6KB per photo page, not about 3KB. Shop first went over the budget (180.3KB) because the archive photos were still in the shared photo chunk and every route shipped all page copy; both were fixed (one copy module per new page, archive in its own module) and the Shop form and the share buttons were lazy-loaded.
- Year markers do not count up: the one confirmed year (2025) sits in a pinned beat, and a count-up there would run while the beat is hidden. Beats with a date show it as text.
- The scroll progress line is a thin ember bar over the top edge (`bg-ember`) and is not drawn under reduced motion.
- The dev-only style guide used one archive photo for a motion sample; it now uses a site photo (the check caught it).
- A full-page screenshot of any page shows a rust band where the route wipe sits; it is a capture artifact (viewport screenshots at the same scroll position are clean), not a page bug.

Verification: typecheck, lint (0 warnings), build, all gates, `check:bundle` ok, 57 route checks, style guide checks, `verify:supporting` (Story: pinned stage, first beat alone at the start, second beat and a third of the spine at a third of the way, last beat and the full spine at the end, five photos with alt text, Draft labels, no pinned stage and every beat readable on a phone and under reduced motion, progress line present and absent as intended; News: empty, unknown post, fixture list, filter, 65-character column, share, three related; Shop: empty, notify errors and success, fixture catalogue, price, unavailable state, event link, order into Contact with topic and product; axe 0 violations on every Phase 9 page and state at 360 and 1440px) and the motion leak checks (no orphaned ScrollTriggers) all pass. `verify:shell` fails one check on this machine and on `main`: the 4x-CPU wipe (Open items). Screenshots of Story (0, 34, 67 and 100% of the pinned stage at 1440px, 360px and reduced motion), News (empty, fixture, article, unknown post) and Shop (empty and fixture) at 360 and 1440px were read; there is no console error or horizontal overflow on any. Lighthouse was not run this phase. Not done by me: a real phone, and the merge.
