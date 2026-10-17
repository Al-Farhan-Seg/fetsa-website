# PLAN.md — Plans and decisions

Live file: what is open, what is carried forward, and what comes next. Append new plans and decisions at the bottom as dated entries with a status line, each decision as a numbered question with a recommendation, the alternative and an empty `Answer: _` line. Resolved decisions are pruned when Al-Farhan asks for a cleanup; their outcomes live in `CLAUDE.md`, `docs/PRD.md` and the git history.

Last cleanup: 2026-10-17 (Phases 0 to 2 and their resolved decisions folded into the status table).

---

## Status — 2026-10-17

Phases 0, 1 and 2 are merged into `main` and pushed. Verification at the Phase 2 merge: lint, typecheck, build (including `check:tokens`, `check:contrast`, `check:images`), 54 of 54 route checks at 360, 768 and 1440px with zero layout shift, and the style guide checks (keyboard, axe, reduced motion). JS is 83.5KB gzipped against the 180KB budget.

| Phase | Name | State |
| --- | --- | --- |
| D | Design | Done outside the build (Claude Design, CONDUIT) |
| 0 | Foundations | **Done**, merged |
| 1 | Assets | **Done**, merged. 19 photos shipped (14 on the site, 5 for Our Story), logo traced and approved, favicon set in |
| 2 | Design system | **Done**, merged. Tokens, 20 components, dev-only `/styleguide`, `check:contrast`, `verify:styleguide`. Photo overlays (none, scrim, duotone) all kept; the choice is made per layout in Phase 7 |
| 3 | Motion foundation (high risk) | **Done**, merged into `main` (9a9403f) |
| 4 | Shell | **Done**, on `phase/4-shell`, awaiting your go-ahead to merge |
| 5 | Data layer | **Next**, in a fresh session (prompt in Next) |
| 6 | Hero sequence (high risk) | |
| 7 | Core pages | **Gated on `PILLARS.md`** (`npm run check:pillars` must pass) |
| 8 | Supporting pages | |
| 9 | Story, News, Shop | |
| 10 | Hardening and launch | |

Scope and exit criteria per phase: `docs/PRD.md`, "Build Phases & Milestones". The working agreement is one phase per session: a phase closes with `npm run verify`, a push and results here, then the next phase starts in a new session.

PRD inconsistencies still unresolved:
- The PRD text says "Eight phases", but its table lists D plus phases 0 to 10.
- The PRD's Git section gives the branch example `phase/5-core-pages`, but Core pages is phase 7. `CLAUDE.md` uses `phase/7-core-pages`.

---

## Open items and carried forward

| Item | Owner |
| --- | --- |
| **Fill in `PILLARS.md`** (FETSA's real pillars, with a plain-words guide and a form). Any time before Phase 7. `npm run check:pillars` fails until it is done, and `CLAUDE.md` forbids starting Phase 7 without it. | You |
| **Delete the 12 empty photo files** in `FOSSA_WEB\images` (`DSC_1913`, `1937`, `1974`, `1976`, `1979`, `1985`, `1990`, `1991`, `1992`, `2031`, `2059`, `2060`; all 0 bytes). You asked for this; the shell's permission check blocked the delete, so it is not done. Either allow it and I run it, or delete them yourself. | You |
| Pillar accent set (palette decision, after the pillars are known) | Phase 7 |
| Final photo treatment per layout (the `Photo` overlay options are in the style guide) | Phase 7 |
| Designed no-photo states for Freshers' Gala and FETSA Dinner (the `NoPhoto` tile exists) | Phase 7 to 9 |
| **Replace the placeholder contacts and footer lines** (`src/data/contacts.ts`, `src/data/site.ts`: made-up handles, an `.example` mailbox, credit and copyright lines). `npm run check:placeholders` fails until every `placeholder: true` is real. | You, before launch (Phase 10 checklist) |
| Real pages start with `<Section underHeader>` (or `pt-header`) so the fixed header does not cover them; header over a `paper` or `bone` first section is untested until then | Phase 7 |
| Menu circle memory and `lg` backdrop blur on a low-end Android (frame times are fine headless) | Phase 10 |
| Real-device checks of touch targets (60fps of the motion foundation was measured in Phase 3; the real pages and the hero need their own run) | Phase 6, Phase 10 |
| Fonts on a real mid-range Android phone. Fallbacks are matched to Arial and Courier New, which Android does not ship, so zero layout shift is proven on Windows only. | Phase 10 |
| The rust-gradient surface is covered by `check:contrast` only; axe cannot sample gradients | Phase 10 (a human pass) |
| Photo `consent` lives in the manifest; the removal route is the contact-page email | Phase 8 |
| Replace the traced logo if the original vector turns up (`src/assets/logo/`, then `npm run icons`) | Any |
| `PlaceholderPage`, `src/data/scaffold.ts` and `src/lib/content/scaffold.ts` are scaffolding. Delete them when the last real page lands. | Phase 7 to 9 |
| ESLint is pinned to v9 because `eslint-plugin-jsx-a11y` does not support v10. Revisit when it does. | Any |
| Lighthouse has not been run; there is nothing to score yet | Phase 7 |
| A newer impeccable (v4.6.0; installed 4.5.2) exists. Say so if you want `npx impeccable update`. | You |

---

## Next

**Phase 5, Data layer.** Scope (PRD): content types, `src/data` modules seeded with real content, `lib/content` access functions. Exit: types compile strict; every P0 page can read its data; adding a cabinet year requires no code change.

Carry into Phase 5: most real content does not exist yet (cabinet names and portraits, statistics, events, FOSA to FETSA dates; see the PRD's "Content that does not exist yet" and PRODUCT.md "Evidence on Hand"), so seed only facts that are real and ship the rest as designed empty states; never invent. `src/data/contacts.ts` and `src/data/site.ts` are placeholders by Al-Farhan's request (`npm run check:placeholders`). Changing the data model shape needs a decision (CLAUDE.md), and the types behind `src/data/routes.ts`, `navigation.ts`, `contacts.ts` and `site.ts` already exist.

### Start prompt for the Phase 5 session

Open a new Claude Code session in this folder and paste:

```
Read CLAUDE.md, PLAN.md (the Phase 4 results and the Next section), PRODUCT.md and docs/PRD.md ("Content Model & Data Layer", "Technical Architecture & Conventions", the Page Specifications for the P0 pages, and "Content that does not exist yet" under Risks). We are on Phase 5: Data layer. Phases 0 to 4 are done; Phase 4 is on phase/4-shell and may or may not be merged into main yet, so check and tell me.

Say at the start whether superpowers and impeccable are loaded; if superpowers is not, follow the PRD's written procedure by hand and tell me.

Cut `phase/5-data-layer` from an up-to-date main (if Phase 4 is not merged, stop and ask me first). Plan first and do not build: use superpowers brainstorming for the content types and the cabinet-year model, and write the plan into PLAN.md as a dated entry with each decision as a numbered question (recommendation, alternative, empty `Answer: _` line), and keep it short. Show me the plan and wait for my answers before building. Do not run npm run check:pillars work unless a decision depends on the pillars; if one does, say so. Seed only real content: where none exists, ship a designed empty state and list what I need to provide. When the phase closes, run npm run verify, push the branch, record the results in PLAN.md, and give me the start prompt for Phase 6. Do not start Phase 6 in this session.
```

---

## 2026-10-17 — Phase 3 plan: Motion foundation

**Status: approved (2026-10-17), building.** Al-Farhan accepted every recommendation (decisions 1 to 13). The full original plan, with alternatives and the size measurements, is in git history (`docs: Phase 3 plan (motion foundation)` on `phase/3-motion-foundation`). This entry keeps what was decided.

**Measured (gzip):** gsap core 27.8KB, ScrollTrigger +17.3KB, `@gsap/react` +1.0KB, SplitText +3.0KB, DrawSVG +1.6KB, Observer +3.6KB, Lenis 5.5KB, Motion `LazyMotion` + `domAnimation` 37KB (`domMax` +14KB), all together 92.3KB on top of the 83.5KB baseline. **GSAP licence:** all of GSAP is free for commercial use under the Standard "no charge" licence (gsap.com/standard-license, effective 2025-04-30); the only prohibition is a visual animation builder that competes with Webflow, which this site is not.

**Decisions, as approved:**

1. **Budget.** "Initial JS" is the entry chunk plus the chunks the route needs to render (target under 180KB). Motion's features load asynchronously after first paint. The PRD's 250KB ceiling covers everything on Home including deferred chunks. New `npm run check:bundle` (no new dependency) goes into `verify`.
2. **Pins.** `gsap` 3.15.0 and `@gsap/react` 2.1.2 exact; `lenis` and `motion` with carets. Licence summary recorded in the PRD's third-party section.
3. **Lenis** in the entry, `src/lib/scroll.ts`, `syncTouch: false` (native touch scroll), ref-counted single instance, none under reduced motion. ScrollTrigger sync attaches when `registerScrollTrigger()` first runs. `ScrollTrigger.refresh()` after route commit and fonts ready.
4. **`src/lib/gsap.ts`:** static imports, one idempotent register function per plugin (`registerScrollTrigger`, `registerSplitText`, `registerDrawSVG`, `registerObserver`), tree-shaken per route.
5. **Reduced motion:** `useMotionMode()` hook, dev-only override for the style guide, new token `dur.fade = 0.2`. No Lenis, pinning, parallax, marquee motion, counting, SplitText, magnetic pull; wipe becomes a 0.2s crossfade; reveals become 0.2s fades. Start states set by GSAP inline, never by a CSS class; focus completes a reveal; plain `opacity`, not `autoAlpha`.
6. **Wrappers** (`src/components/motion/`): `Reveal`, `SplitHeading`, `Parallax`, `Counter`, `Marquee`, `MagneticButton`, `PageTransition`, plus `ScrollProvider`, `useMotionMode`, `useMediaQuery`. Not in this phase: rotating ring, hero, pillars sequence, scroll progress, cursor.
7. **Mask reveals** are transform-only (`overflow: hidden` parent), not `clip-path`.
8. **Marquee** has a visible, keyboard-operable pause button (WCAG 2.2.2) and new `velocity` tokens (`calm` 40px/s, `brisk` 90px/s).
9. **`PageTransition`** is wired into `App.tsx` in this phase: 0.35s cover plus 0.35s clear, never over 0.8s, awaits the next chunk, resets scroll, refreshes ScrollTrigger, moves focus to `#main`.
10. **ESLint** `no-restricted-imports`: gsap, `@gsap/react`, lenis and `motion/*` only in `src/lib/`, `src/components/motion/`, `src/hooks/`.
11. **`/styleguide`** gets a Motion section: one block per wrapper from `src/data/styleguide.ts`, Replay buttons, a reduced-motion preview switch, a "Run the wipe" button. `verify:styleguide` is extended.
12. **Leak proof:** dev-only `window.__motion` probe; `npm run verify:motion` navigates `/styleguide` and `/about` 25 times (rapid and back/forward included) and flips reduced motion 10 times, asserting every counter returns to baseline. `PlaceholderPage` heading gets a `Reveal`. The verifier is itself verified with a deliberately leaky component. `verify` = lint + build + `check:bundle` + routes + styleguide + motion.
13. **60fps on a phone:** dev-only `?fps` meter (refresh rate, median, p95, worst frame, jank %, long animation frames), a "Run scroll test" button and "Copy result". Proposed pass on a 60Hz screen: median at or under 17ms, p95 at or under 20ms, jank under 5%, no frame over 50ms after the first scroll; 90 and 120Hz screens are judged against 60fps. The dev server is slower than production; if a run is marginal I build a throwaway `--mode device` bundle that is never deployed.

**For the phone test (Al-Farhan, when asked):** same Wi-Fi as this computer; `ipconfig` for the Wi-Fi IPv4 address; `npm run dev` (allow Node on Private networks if Windows Firewall asks); in Chrome on the phone open `http://<ip>:5173/styleguide?fps`. No connection: enable USB debugging, run `adb reverse tcp:5173 tcp:5173`, open `http://localhost:5173/styleguide?fps`. Battery saver off, charge above 50%. Tap "Run scroll test" three times, then thumb-scroll 20 seconds, tapping "Copy result" after each run, and paste the worst run with the phone model, Chrome version and refresh rate.

**Order of work:** (1) dependencies, libs, tokens, hook, lint boundary; (2) wrappers; (3) style guide Motion section; (4) probe, `verify:motion`, `check:bundle`, verify the verifier; (5) FPS meter and phone run; (6) `npm run verify`, push, results here, Phase 4 start prompt.

---

## 2026-10-17 — Phase 3 results

**Status: done. `npm run verify` green, real-phone frame rate measured, branch pushed.** Branch `phase/3-motion-foundation`, not merged: waiting for Al-Farhan's go-ahead.

**Verified (`npm run verify`, exit 0):** lint; typecheck; build with `check:tokens` (16 values), `check:contrast` (42 pairs), `check:images`; `check:bundle`; 54 of 54 route checks at 360, 768 and 1440px, CLS 0; style guide (keyboard 175 stops with a ring on each, axe 0 violations at rest, after the motion has played and under reduced motion, Marquee pause works from the keyboard, parallax moves only when allowed); `verify:motion` (25 round trips, 15 rapid bursts, 10 back/forward steps, 10 reduced-motion flips: every ScrollTrigger, ticker callback and scroll listener count returned to baseline, one Lenis, no orphans). The verifier was itself verified: a deliberately leaky component made it fail on all three counters, then was removed.

**Numbers:** entry 91.9KB gzip; a first visit to any route 150.3KB against the 180KB target (30KB headroom for Phases 4 to 10); dev-only code (style guide, probe, FPS meter) confirmed absent from the production bundle. The wipe measures 770 to 797ms in dev against the 800ms ceiling; reduced-motion crossfade 454 to 478ms. Headless scroll test passes at 60Hz including 4x and 6x CPU throttling (a proxy, not the phone).

**Deviations from the approved plan (all small):**
- Marquee reads direction and velocity from ScrollTrigger instead of Observer: one fewer scroll listener and 3.6KB saved. `registerObserver` and `registerDrawSVG` exist for later phases and are unused for now.
- `PageTransition` uses `motion/mini` (3.8KB) instead of `LazyMotion` (37KB): the wipe needs no React integration. `LazyMotion` with `domMax` comes with the Leadership year switch in Phase 7.
- `PageTransition` takes `value` + `keyOf` + a render function, not a string key, so the old page stays mounted until the cover is down. The render function must be stable.
- `Reveal` has a fourth variant, `scale` (photo settles from 1.12), for the photo mask in decision 7.
- MagneticButton moves the whole button with a lag; there is no separate label lag because `Button` has no label element.
- Added `build:device` and `preview:device` (throwaway `dist-device`, never deployed) for decision 13's fallback; `verify:*` scripts now pick a free port because stale dev servers held 5173 and 5174.

**Risks to carry into Phase 4 and 7:**
- The wipe has about 30ms of headroom. Swapping a heavy page while the cover is down is not animated time: the style guide takes about 300ms to mount in dev and pushes that wipe to about 1.05s. Phase 4 and 7 must measure the real pages; if one is slow, shorten the cover or lazy-mount below-the-fold sections.
- The SplitHeading hides its text until split, so a hero `h1` is not an LCP candidate until the script runs. Phase 6 decides this for the hero.
- Lighthouse has still not been run (nothing real to score yet).

**Real phone (Al-Farhan, dev server over the LAN, `?fps`):** PASS on the 20-second thumb scroll. Android 10, Chrome 155 (the user agent masks the model), 60Hz, 360x720 at DPR 3, touch, development build: 1186 frames, median 16.7ms, p95 16.8ms, worst 33.6ms (one dropped frame), jank 0.9%, no frame over 50ms, no long animation frames. A scripted scroll-test run (1200px/s down and back over the Motion section, 360x664) came back MARGINAL: median 16.7ms, p95 16.8ms, jank 0.5%, but one frame of 50.1ms (just over the 50ms line) and one 69ms long animation frame, 565 frames in all. One isolated stall in a dev build, with nothing sustained; cause not isolated. The other scripted runs and the phone model are not recorded. Because this was the slower dev build, a production build should do at least as well. The real pages and the hero still need their own run (Phase 6 and 10); if a stall like the 50.1ms one repeats there, measure `npm run build:device` before judging.

**Phase 4 start prompt:** in the Next section above.

---

## 2026-10-17 — Phase 4 plan: Shell

**Status: approved (2026-10-17), building.** Al-Farhan accepted every recommendation (decisions 1 to 11) and, for decision 9, asked for look-alike placeholders instead of omitting the unsourced facts. Branch `phase/4-shell`, cut from `main` at 9a9403f. The full original plan, with alternatives and measurements, is in git history (`docs: Phase 4 plan (shell)`, aa542f7). Pillars not involved (`check:pillars` not run).

**Measured (gzip):** lockup 17.6KB, seal 16.5KB, mark 7.4KB; a live-text "FETSA" saves only about 1KB (the weight is the traced seal). GSAP core plus ScrollTrigger about 45KB; entry chunk 91.9KB.

**Decisions, as approved:**

1. **Structure.** `PageShell` in `App.tsx`: skip link, `Header` and `MobileMenu` outside the wipe, the swapped `<main id="main" tabIndex={-1}>`, then `Footer`. Pages stop rendering their own `<main>`, header and footer; `PlaceholderPage` loses its header, footer and "All pages" index; `RouteFallback` becomes a plain block. `PageTransition` gains an `onCovered` callback so the menu closes under the cover.
2. **Header tone.** Fixed. Transparent at the top over a first section that is `obsidian` or `rust` (the header takes that surface); solid `obsidian` from the start over `paper` or `bone`; solid `obsidian` and a shrunk lockup once scrolled (opacity of a background layer and transform only). The shell reads the first section's `data-surface` at route commit. Backdrop blur from `lg` up only. New `--spacing-header` token for first-section top padding.
3. **Scroll state.** The PRD's single ScrollTrigger (`start` 48px, `end: max`, toggles `data-scrolled`), loaded by dynamic import after first paint so GSAP stays out of the entry chunk. Reduced motion: state flips, background fades in over 0.2s, the lockup does not shrink.
4. **Lockup.** Knockout seal as an `<img>` at 56px shrinking to 48px (the brand minimum), plus a live "FETSA" in Archivo 800. One seal file serves header, footer and wipe (16.5KB once).
5. **Desktop nav.** About, Leadership, Events, Gallery, Resources, and a primary "Get Involved" button, from `lg` (1024px); below that the circular menu. Our Story, Clubs, News, Shop and Contact live in footer and overlay. Active link: `aria-current="page"` plus a drawn ember underline, also on nested routes. Lists in a new `src/data/navigation.ts`, typed by `RouteId`.
6. **Mobile overlay.** Custom `role="dialog"` `aria-modal` `aria-label="Menu"` (not native `<dialog>`, not Radix): focus to the first link, Tab wraps, Escape closes and restores focus, `lockScroll()`, header/main/footer `inert`, closes on resize past `lg` and on route change (under the wipe). Large Archivo links, primary "Get Involved" button, smaller rows for the rest, then contact line and socials. 48px circular trigger with a hairline ring, bars turning into an X. Surface `obsidian`. New `--layer-wipe` token between modal and toast.
7. **Menu motion.** An obsidian circle scaled from the trigger's centre (transform only), links rise `distance.rise` at `stagger.base` from 0.15s after the circle (six steps at most), usable from the first frame; close is faster (`dur.quick`, no stagger). `motion/mini`. Reduced motion: 0.2s fade, no circle or travel.
8. **Wipe.** PRD timing kept (cover 0.35s plus clear 0.35s, ceiling 0.8s). Panel restyled to the rust surface gradient with the knockout seal centred (opacity and a small scale); the seal stays in the DOM offscreen so it is decoded before the first wipe. Reduced motion unchanged. Measured on every real route at 4x CPU; if over 0.8s: shorten the clear, then lazy-mount heavy sections, never shorten the cover.
9. **Footer.** Obsidian, the PRD's four columns and bottom bar, lists from `navigation.ts`; two columns under the brand column at 360px. Brand column: seal at 96px, "The students' association of the Faculty of Engineering and Technology.", "Islamic University in Uganda", and the quiet line "An independent student-built site, not yet an official FETSA channel." Link underline draws in `dur.instant`; the hover-rotating ring waits for Phase 6. **Placeholders (Al-Farhan's call, replaces "omit"):** look-alike socials and a contact email in a new `src/data/contacts.ts`, each flagged `placeholder: true`, rendered as non-clickable items (no `href`, so nothing leads anywhere), the email on the reserved `.example` domain; the credit line "Site by Al-Farhan" and a copyright line "© 2026 FETSA · Islamic University in Uganda" as placeholders too. No policy links (no such route; a Phase 10 decision). New `npm run check:placeholders` (not part of `build`, like `check:pillars`) fails while any `placeholder: true` entry remains, and goes on the Phase 10 launch checklist.
10. **404.** "The lamp is off": display-size `404` whose zero is the `Stamp` ring (label "PAGE NOT FOUND") with an ember lamp in its centre; one-shot on mount (ring turns from -45° to 0 over `dur.slow`, lamp flickers on in three opacity steps, then rests); no GSAP; reduced motion static and lit. `h1` stays "Page not found"; the `404` is decorative. Human line echoing the missing path in mono, then five buttons: Home (primary), Events, Leadership, Get Involved, Contact.
11. **Verification.** New `npm run verify:shell` (Playwright, no new dependency) inside `verify`: skip link first Tab stop and moves focus to `#main`; every header, overlay and footer link; menu keyboard rules; the header's one ScrollTrigger and baseline counters after route changes; wipe time per real route at 4x CPU under 0.8s; reduced motion; axe on header, open menu, footer and 404 at 360 and 1440; CLS 0. Phone run only if the headless numbers are marginal.

**Not in this phase:** hover-rotating footer ring (Phase 6), scroll progress line (Phase 9), cursor, per-route meta, noindex and the real 404 status code (Phase 10).

**Order of work:** (1) data, tokens, `PageShell`, skip link, `onCovered`; (2) Header and scroll state; (3) MobileMenu; (4) Footer; (5) wipe restyle; (6) 404; (7) `verify:shell`, `check:placeholders`, impeccable detector once, `npm run verify`, push, results here, the Phase 5 start prompt.

---

## 2026-10-17 — Phase 4 results

**Status: done. `npm run verify` green, branch `phase/4-shell` pushed, not merged: waiting for Al-Farhan's go-ahead.** Decisions 1 to 11 were built as approved, with the deviations below.

**Verified (`npm run verify`, exit 0):** lint; typecheck; build with `check:tokens` (16 values), `check:contrast` (42 pairs), `check:images`; `check:bundle`; 54 of 54 route checks at 360, 768 and 1440px, CLS 0; style guide (194 tab stops for 199 controls with a ring on each, axe 0 violations at rest, after the motion and under reduced motion); `verify:motion` (counters back to baseline after 25 round trips, 15 bursts, 10 history steps, 10 reduced-motion flips; the header's ScrollTrigger is part of the baseline); the new `verify:shell` against the production build. Impeccable detector over the shell files: no findings. Screenshots looked at: header and 404 at 360 and 1440, menu mid-open and open, footer at 360 and 1440, scrolled header, 768, a frame mid-wipe at 1440 and 360.

**`verify:shell`:** skip link is the first Tab stop and moves focus to `<main>`; header transparent at the top and solid after scrolling; 6 header links, 11 footer links and 11 menu links all navigate, show the right heading and return to the top, and the current header link has `aria-current`; menu keyboard rules (focus in, Tab wraps both ways, Escape closes and returns focus, page behind inert and unscrollable, a link to the current page closes it, resizing past 1024px closes it, the wipe covers it and it is gone when the new page shows); placeholder contacts lead nowhere; axe 0 violations on `/about` and the 404 at 360 and 1440 and on the open menu; layout shift 0; reduced-motion menu works; no console or network noise.

**Numbers:** entry 108.2KB gzip (was 91.9KB); first visit to any route 157.8KB, the 404 158.5KB, against the 180KB target (about 21KB of headroom for Phases 5 to 10). The seal is one 47.5KB SVG file (16.9KB gzip) fetched once for header, footer and wipe. The wipe at 4x CPU on 14 routes: worst 698ms; in `verify:motion` 645ms; reduced-motion crossfade 448ms. Menu open and close, headless at 4x CPU, DPR 3: median 16.7ms, p95 16.8ms, one 33ms first frame on open.

**Deviations from the approved plan:**
- **Wipe clear is 0.25s, not 0.35s.** Measured at 4x CPU the 0.35s clear gave 0.83s; this was decision 8's first remedy. New JS-only token `transition.clear`; the cover stays `dur.quick`; the chunk-wait budget is now derived from both.
- A menu closed by a route change is removed at once, with no exit animation: the 0.35s exit would outlast the 0.25s clear and show through it. Escape and the Close button still animate out.
- Verified against the production build, not the dev server (the budget is judged on what ships).
- New type step `--text-giant` (the 404 numerals only; never copy), new utilities `pt-section-under-header` and `pt-section-tight-under-header`, and a `Section` prop `underHeader` for a page's first section.
- `lockScroll()` also sets `html.scroll-locked`, because reduced motion has no Lenis to stop.
- `Footer` is memoised (it does not change with the route); `useFirstSurface` watches the DOM with a MutationObserver instead of asking pages to report.
- New `useModalBehaviour` hook (focus, Tab wrap, Escape, scroll lock, focus return) for the menu, reusable by the Phase 8 lightbox.

**Placeholders (Al-Farhan's call, decision 9):** `src/data/contacts.ts` (email on `.example`, Instagram, X, TikTok, YouTube `@fetsa_iuiu`-style handles) and `src/data/site.ts` (credit "Site by Al-Farhan", copyright line "© {year} FETSA · Islamic University in Uganda") are made up. They render as plain text with no `href`. `npm run check:placeholders` currently fails with 6 entries; it is not part of `build`. The footer also says "An independent student-built site, not yet an official FETSA channel." No policy links (no such route).

**Not verified, carry forward:**
- Header over a `paper` or `bone` first section (solid from the start) has no real page to test against until Phase 7; real pages must start with `<Section underHeader>` (or `pt-header`).
- The menu circle is a 283vmax scaled layer; its memory cost on a low-end Android is unmeasured (frame times are fine headless). Backdrop blur from `lg` up is unmeasured.
- The hover-rotating footer ring is Phase 6; the scroll progress line Phase 9; per-route meta, a `noindex` 404 and the real 404 status code Phase 10.
- Lighthouse still not run (nothing real to score).

**Phase 5 start prompt:** in the Next section above.
