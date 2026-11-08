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
