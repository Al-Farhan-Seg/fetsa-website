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
| 4 | Shell | **In progress** on `phase/4-shell`: plan written, awaiting your answers (entry at the bottom) |
| 5 | Data layer | |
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
| Header lockup weight (about 18KB gzipped); consider the lighter mark at small header sizes | Phase 4 |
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

**Phase 4, Shell.** Scope (PRD): Header, mobile overlay menu, footer, route transitions, 404. Exit: navigation works across all routes; transition under 0.8s; scroll and ScrollTrigger reset correctly on route change. The route wipe, scroll reset, focus move and announcement already exist from Phase 3 (`PageTransition`); Phase 4 restyles the panel (the seal), builds the Header and menu, and measures the wipe on real pages.

Carry into Phase 4: the wipe has about 30ms of headroom, so measure it with the real Header and Footer mounted; the mobile menu calls `lockScroll()` and `unlockScroll()` and traps focus; the header lockup weight (about 18KB gzipped) is an open item; a skip link on every page; the nav scroll state uses a single ScrollTrigger.

### Start prompt for the Phase 4 session

Open a new Claude Code session in this folder and paste:

```
Read CLAUDE.md, PLAN.md (the Phase 3 results and the Next section), PRODUCT.md and docs/PRD.md (Page Specifications for navigation, the "Motion & Animation Specification", "Technical Architecture & Conventions" and "Performance, Accessibility & SEO Targets"). We are on Phase 4: Shell. Phases 0 to 3 are done; Phase 3 is on phase/3-motion-foundation and may or may not be merged into main yet, so check and tell me.

Say at the start whether superpowers and impeccable are loaded; if superpowers is not, follow the PRD's written procedure by hand and tell me.

Cut `phase/4-shell` from an up-to-date main (if Phase 3 is not merged, stop and ask me first). Plan first and do not build: use impeccable `shape` for the Header, mobile overlay menu, footer and 404, and `animate` for the menu and wipe motion. Write the plan into PLAN.md as a dated entry with each decision as a numbered question (recommendation, alternative, empty `Answer: _` line), and keep it short. Show me the plan and wait for my answers before building. Do not run npm run check:pillars work: the shell does not depend on the pillars. When the phase closes, run npm run verify, push the branch, record the results in PLAN.md, and give me the start prompt for Phase 5. Do not start Phase 5 in this session.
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

**Status: awaiting answers.** Branch `phase/4-shell`, cut from `main` at 9a9403f (Phase 3 is merged). Superpowers and impeccable are both loaded; `shape` produced the brief below and `animate` the motion. Not touched: the pillars (`check:pillars` not run; the shell does not depend on them). Nothing is built yet.

**Brief.** A student on a 360px mid-range Android reaches any page in two taps and always knows where they are. The shell is the one thing on every page, so it is calm and dark while the pages perform. Focal moment: the route wipe, which now carries the seal. Second moment: the menu opening as a circle from its button. Everything else is feedback only. Anti-goals: a mega-menu, a bars-only side drawer, bounce, a performing footer, any social handle or contact line we cannot source.

**Measured (gzip):** lockup 17.6KB, seal 16.5KB, mark 7.4KB (the mark is the favicon tile with simplified art). A live-text "FETSA" would save only about 1KB, because the weight is the traced seal. GSAP core plus ScrollTrigger is about 45KB; the entry chunk is 91.9KB.

**Decisions** (each: recommendation, alternative, answer):

1. **Structure.** Recommend: `PageShell` in `App.tsx` holds a skip link, `Header` and `MobileMenu` outside the wipe, then the swapped `<main id="main" tabIndex={-1}>`, then `Footer`. Pages stop rendering their own `<main>`, header and footer; `PlaceholderPage` loses its header, footer and "All pages" index (the new nav replaces it); `RouteFallback` becomes a plain block. `PageTransition` gets one small addition, an `onCovered` callback, so the menu closes under the cover. Alternative: Header and Footer inside the swapped page (simpler, but they remount every route and the menu cannot outlive the wipe).
   Answer: _

2. **Header tone.** Recommend: fixed header. At the top it is transparent over the page's first section when that section is `obsidian` or `rust` (the header takes that surface, so focus-ring colours stay correct), and solid `obsidian` from the start when the first section is `paper` or `bone`. Scrolled: solid `obsidian` and the lockup shrinks; only opacity (a background layer) and transform change. The shell reads the first section's `data-surface` at route commit, so no new route field. Backdrop blur from `lg` up only: blur behind a fixed bar repaints every scroll frame, and phones are the target. Adds a `--spacing-header` token for first-section top padding. Alternative: always solid obsidian (simplest, but no transparent-over-hero header, which the PRD asks for), or blur at every width as the PRD says.
   Answer: _

3. **Scroll state.** Recommend: the PRD's single ScrollTrigger (`start` 48px, `end: max`, toggles `data-scrolled`), loaded by dynamic import after first paint so GSAP stays out of the entry chunk. Reduced motion: the state still flips, the background fades in over 0.2s, the lockup does not shrink. Alternative: an IntersectionObserver sentinel (0KB, no GSAP, simpler), which departs from the PRD's "driven by a single ScrollTrigger" and so needs your say-so.
   Answer: _

4. **Lockup (the open item).** Recommend: the knockout seal as an `<img>` at 56px, shrinking to 48px (the brand minimum, never below), with a live "FETSA" in Archivo 800 beside it. The same seal file serves header, footer and wipe, so the shell adds 16.5KB once. Alternative: the approved traced lockup in the header (exact artwork, but a second 17.6KB file on every visit), or the 7.4KB mark (cheapest, but it is the simplified favicon tile, not the seal).
   Answer: _

5. **Desktop nav.** Recommend: the PRD list: About, Leadership, Events, Gallery, Resources, then a primary "Get Involved" button. Our Story, Clubs, News, Shop and Contact live in the footer and the overlay. Desktop nav from `lg` (1024px); tablets at 768px get the circular menu, since lockup, five links and a CTA do not fit comfortably. Active link: `aria-current="page"` plus a drawn ember underline (transform), also for nested routes (`/leadership/2025` marks Leadership). All lists live in a new `src/data/navigation.ts`, typed by `RouteId`, labels from route titles unless overridden. Alternative: add Contact as a sixth header link (it is a P0 route that would otherwise be footer-only).
   Answer: _

6. **Mobile overlay.** Recommend: a custom `role="dialog"` with `aria-modal` and `aria-label="Menu"`. Not native `<dialog>` (its top layer would sit above the wipe, so a link tap could not be covered), and not Radix or shadcn (a new dependency for about 40 lines). On open focus moves to the first link; Tab wraps; Escape closes and returns focus to the trigger; `lockScroll()`; header, main and footer get `inert`; it closes on resize past `lg` and on route change (under the wipe). Content: the five links in large Archivo, "Get Involved" as the primary button, smaller rows for Our Story, Clubs, News, Shop and Contact, then the contact line and socials if real (decision 9). Trigger: a 48px circle with a hairline ring that echoes the seal, two bars turning into an X, `aria-expanded`, label "Menu" or "Close". Surface: `obsidian` (ember marks the current page; ember is unusable on rust). A new `--layer-wipe` token sits between modal and toast so the wipe covers the menu. Alternative: native `<dialog>` with the menu closing first and the wipe after (free focus trap, but about 0.25s before the wipe starts).
   Answer: _

7. **Menu motion.** Recommend: an obsidian circle scaled from the trigger's centre until it covers the viewport (transform only, not `clip-path`, per Phase 3 decision 7 and rule 9). Links rise `distance.rise` at `stagger.base`, starting 0.15s after the circle (at most six steps); the menu is usable from the first frame. Close is faster: links fade together, the circle contracts, `dur.quick`, no stagger. `motion/mini` owns it (state and presence), not GSAP. Reduced motion: no circle, no travel, the panel fades over 0.2s. Checked headless at 4x CPU. Alternative: a plain slide-down panel (cheapest, less distinctive, not what the PRD describes).
   Answer: _

8. **Wipe.** Recommend: keep the PRD timing (cover 0.35s plus clear 0.35s, ceiling 0.8s). Restyle the panel to the rust surface gradient with the knockout seal centred; the seal fades and settles (opacity and a small scale) as the cover completes and is gone before the clear ends. The seal is always in the DOM, offscreen, so it is decoded before the first wipe. Reduced motion: unchanged 0.2s crossfade, no panel. Measured on every real route with the Header and Footer mounted at 4x CPU; if a route goes over 0.8s the fixes go in this order: shorten the clear, lazy-mount heavy sections, never shorten the cover. Alternative: the wipe passes under the header so the header stays visible (the header would sit on rust mid-wipe, and the menu could not be covered).
   Answer: _

9. **Footer content and facts.** Recommend: obsidian surface, the PRD's four columns and bottom bar, lists read from `navigation.ts`; on 360px the three link lists sit in two columns under the brand column. Brand column: seal at 96px, one line ("The students' association of the Faculty of Engineering and Technology."), "Islamic University in Uganda", and a quiet line "An independent student-built site, not yet an official FETSA channel." (PRODUCT.md principle 2; drop it when FETSA adopts the site). No footer motion beyond a link underline drawing in `dur.instant`; the hover-rotating ring waits for Phase 6, where the ring device is built. **Facts I cannot source, so they are omitted unless you give them:** social links and a contact line (rendered from a new `src/data/contacts.ts`, empty until filled; the section disappears when it is empty); the credit line text ("Site by Al-Farhan"?); whether there is a copyright line and in whose name (I will not write "© FETSA" for an association that has not adopted the site); policy pages (no route exists; a privacy route is a Phase 10 decision). Alternative: ship obvious placeholder handles (breaks rule 10).
   Answer: _ (please give: socials and contact email if you want them now, the credit line, the copyright line, or "omit")

10. **404.** Recommend: concept "the lamp is off". Display-size `404` where the zero is the existing `Stamp` ring (label "PAGE NOT FOUND") with a small ember lamp in its centre. One-shot on mount, no loop: the ring turns from -45° to 0 over `dur.slow` and the lamp flickers on in three opacity steps, then it rests. CSS or `motion/mini`, no GSAP to leak. Reduced motion: static and lit. The `h1` stays "Page not found" (the route checks read it); the `404` is decorative and `aria-hidden`. A human line that echoes the missing path in mono ("Nothing lives at /x/y."), then five links as buttons: Home (primary), Events, Leadership, Get Involved, Contact. Header and footer stay. Alternative: no animation, or a different five (the header already has the other nav).
    Answer: _

11. **Verification and phone.** Recommend: a new `npm run verify:shell` (Playwright, no new dependency) added to `verify`: skip link is the first Tab stop and moves focus to `#main`; click every header, overlay and footer link; the menu keyboard rules (focus in, wrap, Escape, focus restored, inert, scroll locked); the header's one ScrollTrigger plus baseline counters after route changes (extends the probe); wipe time per real route at 4x CPU under 0.8s; reduced motion; axe on the header, the open menu, the footer and the 404 at 360 and 1440; CLS 0. The phone is not a gate: I ask you for a short `?fps` run of the menu and one wipe only if the headless numbers come back marginal; the real-device pass stays in Phases 6 and 10. Alternative: make the phone run a gate, as in Phase 3.
    Answer: _

**Not in this phase:** the hover-rotating footer ring (Phase 6), the scroll progress line (Phase 9), the cursor, per-route meta, a noindex 404 and the real 404 status code (Phase 10).

**Order of work:** (1) data (`navigation`, `contacts`), tokens (`--layer-wipe`, `--spacing-header`), `PageShell`, skip link, `onCovered`; (2) Header and scroll state; (3) MobileMenu; (4) Footer; (5) wipe restyle; (6) 404; (7) `verify:shell`, impeccable detector once, `npm run verify`, push, results here, the Phase 5 start prompt.

