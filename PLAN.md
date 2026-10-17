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
| 3 | Motion foundation (high risk) | **Next**, in a fresh session (prompt below) |
| 4 | Shell | |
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
| Real-device checks of touch targets and 60fps | Phase 3, Phase 10 |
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

**Phase 3, Motion foundation.** Scope (PRD): Lenis and GSAP setup, `useGSAP` patterns, the wrapper library (`Reveal`, `SplitHeading`, `Parallax`, `Counter`, `Marquee`, `MagneticButton`, `PageTransition`), reduced-motion handling. Exit: wrappers demoed on `/styleguide`, no ScrollTrigger leaks across routes, reduced motion verified, 60fps on a real mid-range device.

You will be asked for one thing during this phase: a real Android phone on the same Wi-Fi as this computer, to open the dev server and read the frame rate. The session will tell you exactly what to run and look at.

### Start prompt for the Phase 3 session

Open a new Claude Code session in this folder and paste:

```
Read CLAUDE.md, PLAN.md, PRODUCT.md and docs/PRD.md (the "Motion & Animation Specification", "Technical Architecture & Conventions" and "Performance, Accessibility & SEO Targets" sections). We are on Phase 3: Motion foundation. Phases 0 to 2 are merged into main.

Say at the start whether superpowers and impeccable are loaded; if superpowers is not, follow the PRD's written procedure by hand and tell me.

Cut `phase/3-motion-foundation` from an up-to-date main. Plan first and do not build. Write the plan into PLAN.md as a dated entry, with each decision as a numbered question (recommendation, alternative, empty `Answer: _` line). Cover: the dependencies to add (gsap, @gsap/react, lenis, motion) with their gzipped cost against the 180KB JS budget, and confirm GSAP's current licence terms for SplitText and DrawSVG before adding them; Lenis as the single scroll authority and how ScrollTrigger syncs to it; src/lib/gsap.ts with one registration function per plugin; every wrapper in the library with its props and what it does under prefers-reduced-motion; how the wrappers are demoed on /styleguide; how we prove there are no ScrollTrigger leaks across route changes; and how we measure 60fps on a real mid-range Android phone (I will open the dev server on my phone over the LAN, so tell me exactly what to run and what to read).

Use impeccable `animate` for the motion decisions. Show me the plan and wait for my answers before building. When the phase closes, run npm run verify, push the branch, record the results in PLAN.md, and give me the start prompt for Phase 4. Do not start Phase 4 in this session.
```

---

## 2026-10-17 — Phase 3 plan: Motion foundation

**Status: awaiting answers.** Nothing is built and no dependency is installed. Branch `phase/3-motion-foundation` is cut from `main` (`6dcc9c7`). Superpowers (brainstorming) and impeccable (`animate`) were both loaded. I skipped brainstorming's open-ended questions because the brief already fixes the deliverable and the decision format.

### Motion thesis (impeccable `animate`)

- **Focal moment.** The phase has one: the route wipe. A rust panel covers the screen, the page swaps under it, the panel clears. It is the only moment that has to be authored; the hero is Phase 6. The daily-use signature is the mask reveal on headlines and photos, because it does more for perceived quality than any other reveal (PRD signature 3).
- **Continuity.** Route changes (the wipe; scroll reset; focus moved to `#main`; ScrollTrigger refresh) and the year switch later (Motion layout animation, Phase 7).
- **Feedback.** Hover and tap on buttons and cards already exist as CSS from Phase 2. Phase 3 adds only the magnetic pull, and only for a fine pointer. Touch gets nothing extra.
- **Budget.** Expensive things (SplitText, scrubbed parallax, the marquee ticker) exist only where a route uses them. Nothing runs offscreen. `will-change` is set at tween start and removed at its end. Everything animates `transform` and `opacity` only (hard rule 9).
- **Timing, from the tokens.** Reveals use `dur.base` 0.6s with `ease.out`. The wipe uses `dur.quick` 0.35s cover plus 0.35s clear, so 0.70s against the 0.8s ceiling; exits are not slower than entrances. Reduced motion: 0.2s opacity fades, nothing else moves.

### What I measured (gzip, minified, bundled with this repo's rolldown in a scratch folder; the project is untouched)

| Piece | Gzip | Notes |
| --- | --- | --- |
| `gsap` core | 27.8KB | |
| + ScrollTrigger | +17.3KB | 45.1KB together |
| + `@gsap/react` (`useGSAP`) | +1.0KB | |
| + SplitText / DrawSVG / Observer | +3.0 / +1.6 / +3.6KB | Observer is for the Marquee direction flip |
| `lenis` | 5.5KB | |
| `motion/react`, plain `motion.div` | 51.3KB | too heavy |
| `motion/react`, `LazyMotion` + `domAnimation` + `m` | 37.0KB | includes about 3KB of React that the app already has; layout animation not included |
| `LazyMotion` + `domMax` | 51.5KB | needed only for `layoutId` and layout animation (Leadership) |
| `motion/mini` `animate` | 3.8KB | WAAPI, no React |
| **All of the above together** (ScrollTrigger, SplitText, DrawSVG, Observer, `useGSAP`, Lenis, `LazyMotion`/`domAnimation`) | **92.3KB** | |

Current JS is 83.5KB, so everything eager is about 173 to 176KB against the 180KB target. That leaves almost nothing for the Phase 4 shell, so the plan below splits the load. `lib/gsap.ts` with one static import per plugin tree-shakes correctly (a route that calls only `registerScrollTrigger()` bundles 45.1KB, not all four plugins), so registration can stay synchronous.

**GSAP licence (read at gsap.com/standard-license, effective 2025-04-30, last modified 2025-05-30).** All of GSAP is free for commercial use under the Standard "no charge" licence, and the page names SplitText and MorphSVG explicitly. DrawSVG, ScrollTrigger and Observer are covered by "All of GSAP", though the page does not name them. The one prohibition: using it in a tool that lets users build animations visually without code, competing with Webflow. A student association site is nowhere near that. The page says Webflow may revise the terms, and that earlier versions stay usable under the terms in force when licensed. The PRD's line "as of 3.13 the full plugin set is free" is correct. npm currently has `gsap` 3.15.0 and `@gsap/react` 2.1.2.

### Decisions

**1. Where the JS budget is measured, and how the dependencies are split.**
Proposed chunks:
- Entry: 83.5KB + Lenis 5.5KB + tokens and hooks, about 90KB.
- `gsap-core` chunk (GSAP, ScrollTrigger, `useGSAP`; about 46KB): loaded by any route that renders a motion wrapper, in practice all of them.
- SplitText, DrawSVG, Observer: tiny, route-level.
- Motion `LazyMotion` features: loaded asynchronously after first paint with `domAnimation` (about 34KB net); `domMax` (+14KB) only inside the Leadership route.

Recommendation: "initial JS" means the entry chunk plus the chunks the route needs to render, not chunks loaded after idle. The PRD's hard ceiling (250KB total on Home) still applies to everything including the deferred chunks. Add `npm run check:bundle` (gzips `dist/assets/*.js` with `node:zlib`, reports entry, per-route and deferred totals, fails over the budget; no new dependency) and put it in `verify`. This also covers the PRD's "bundle check before each phase closes" without adding `vite-bundle-visualizer`.
Alternative: count everything on Home toward 180KB. It would pass today (about 175KB) but would force cutting Motion or Lenis the moment Phase 4 adds a header.
Answer: _

**2. Licence record and version pinning.**
Recommendation: pin `gsap` and `@gsap/react` to exact versions (3.15.0 and 2.1.2, no caret), so the licence terms we read are the ones we ship under. Record the licence summary and the Webflow prohibition in `docs/` (one short paragraph in the PRD's third-party section, no new file). `lenis` and `motion` are MIT and take carets like the rest of the repo.
Alternative: carets everywhere. Simpler, but a future minor could ship under changed terms without anyone noticing.
Answer: _

**3. Lenis as the single scroll authority, and how ScrollTrigger follows it.**
- `src/lib/scroll.ts` owns one Lenis instance (`autoRaf: false`, `lerp` kept in `motion.ts` as the one scroll constant, `anchors: true`, `syncTouch: false`). Nothing else touches raw scroll.
- Touch devices keep native scrolling (`syncTouch` off). This is deliberate: on a mid-range Android, JS-driven touch scroll is the first thing that costs frames, and the PRD says the phone experience is clean and quick. Lenis smooths wheel and trackpad only.
- The sync is the standard three lines: `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add((t) => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`. They are attached the first time `registerScrollTrigger()` runs, so Lenis lives in the entry but works without GSAP. Until then a tiny `requestAnimationFrame` loop drives it, and the GSAP ticker takes over when the bridge attaches.
- One instance, ref-counted start and stop, so StrictMode's double mount cannot create two. The instance is destroyed on last unmount.
- Reduced motion: no Lenis instance is created, and the instance is created or destroyed live if the OS setting changes. Modals and the mobile menu (Phase 4) call `lockScroll()` and `unlockScroll()` (Lenis `stop` and `start`); scrollable panels use `data-lenis-prevent`.
- `ScrollTrigger.refresh()` runs after each route commit, after `document.fonts.ready`, and on `load` (ScrollTrigger already does that last one). `Photo` has explicit dimensions, so images cause no layout shift and need no extra refresh.

Alternative: put Lenis and GSAP together in one lazily loaded "engine" chunk. It keeps the entry at 84KB, but a page that loads before the chunk has native scroll for a moment and then switches, which feels broken on desktop.
Answer: _

**4. `src/lib/gsap.ts`.**
Static imports of `gsap`, `ScrollTrigger`, `SplitText`, `DrawSVGPlugin`, `Observer` and `useGSAP`. One exported function per plugin: `registerScrollTrigger()`, `registerSplitText()`, `registerDrawSVG()`, `registerObserver()`. Each is idempotent (a module-level flag), calls `gsap.registerPlugin` once and returns the plugin. `registerScrollTrigger()` also attaches the Lenis bridge from decision 3 and registers `useGSAP`. Only `components/motion/*` and `lib/*` call them. Verified: the bundler drops unused plugins, so each route pays only for what it calls.
Alternative: dynamic `import()` per plugin. Smaller entry, but registration becomes async and every wrapper has to handle "not ready yet", which is where flashes and leaks come from.
Answer: _

**5. Reduced motion: one hook, one new token.**
- `useMotionMode()` (in `src/hooks/`) returns `'full' | 'reduced'`, built on `useSyncExternalStore` over `(prefers-reduced-motion: reduce)`. A dev-only context can override it, which is how `/styleguide` previews the reduced state. Every wrapper reads it internally (PRD) and passes the mode into `useGSAP` as a dependency, so flipping the OS setting rebuilds the animation live.
- Viewport and pointer conditions (`min-width: 768px`, `hover: hover and pointer: fine`) use `gsap.matchMedia()`.
- New token `dur.fade = 0.2` (PRD: "0.2s opacity fades"), added to `tokens.css` and `motion.ts`, which `check:tokens` already keeps identical.
- Reduced means: no Lenis, no pinning, no parallax, no marquee motion, no counting, no SplitText at all (text just fades, which also saves the split work), no magnetic pull, and the wipe becomes a 0.2s crossfade. Reveals still trigger on scroll but are a 0.2s fade with no travel, so the page still looks staged.
- Hidden start states are set by GSAP inline, never by a CSS `opacity-0` class, so content is visible if the script fails (PRD guardrail). Any descendant receiving focus completes its reveal at once, so keyboard users never land on invisible content. I use plain `opacity`, not `autoAlpha`, for the same reason: `visibility: hidden` would make unrevealed controls unfocusable.

Alternative: skip the new token and use `dur.instant` (0.15s). Fewer tokens, but it contradicts the PRD's 0.2s.
Answer: _

**6. The wrapper library.** All live in `src/components/motion/`; pages compose them and never contain timeline code. Durations, eases, staggers and distances come from `src/lib/motion.ts`.

| Wrapper | Props | Full motion | Reduced motion |
| --- | --- | --- | --- |
| `Reveal` | `as` (default `div`), `variant: 'rise' \| 'fade' \| 'mask'` (default `rise`), `stagger?: boolean` (children enter at `stagger.base`), `delay?` (seconds; the one escape hatch), `once` (default true), `start` (default `top 85%`), `className` | One ScrollTrigger per instance. `rise` moves `distance.rise` plus opacity over `dur.base` with `ease.out`; `fade` is opacity only; `mask` is a block rising from behind an invisible edge (photos scale from overflow inside it). Works on mobile too (PRD: reveals stay). | `fade` over `dur.fade`, no travel, still scroll-triggered |
| `SplitHeading` | `as: 'h1'..'h6' \| 'p'` (required), `children: string`, `by: 'lines' \| 'words' \| 'chars'` (default `lines`), `on: 'scroll' \| 'mount'` (default `scroll`), `mask` (default true for lines) | SplitText with `autoSplit` and `onSplit`, so it re-splits after fonts load and on resize without a double animation; `aria-label` on the parent with the pieces `aria-hidden`; lines rise from behind a mask; chars use `stagger.tight` and are for the hero only; reverted on cleanup | No split. The whole heading fades over `dur.fade` |
| `Parallax` | `as`, `range: 'subtle' \| 'drift'` (`drift` = `distance.drift`, `subtle` = half), `children` | Inner layer travels across the section on scroll with `scrub: true`, oversized by the travel so no edge shows. Desktop only: off below 768px (PRD: mobile drops heavy parallax) | Static; the oversize is removed so there is no crop |
| `Counter` | `to: number`, `from` (default 0), `decimals`, `prefix`, `suffix`, `format?: Intl.NumberFormatOptions` | Counts once on entry over `dur.slow`, decelerating into the final value. The final number is in the DOM as real text (invisible width sizer plus an `aria-hidden` animated layer, tabular figures), so there is no layout shift and a screen reader reads the final value | Shows the final number at once |
| `Marquee` | `children`, `speed: 'calm' \| 'brisk'`, `direction`, `pausable` (default true), `className` | Cloned track on the GSAP ticker; Observer flips direction with scroll direction and adds a velocity boost; pauses offscreen, while hovered or focused, and when the tab is hidden; clones are `aria-hidden` | No motion: the same items as a static wrapping row, so it still looks designed |
| `MagneticButton` | `strength: 'subtle' \| 'base'`, `children` (an existing `Button` or `ButtonLink`) | Wrapper pulled toward the pointer with `gsap.quickTo`, label with a small lag. Only for `(hover: hover) and (pointer: fine)` | Renders its child with no wrapper effect; so does touch |
| `PageTransition` | `transitionKey: string`, `children` | The rust wipe (decision 9). Scroll resets to top under the cover, ScrollTrigger refreshes, focus moves to `#main`, the document title is announced through a polite live region | 0.2s crossfade, no panel; scroll reset, refresh and focus handling unchanged |

Also added: `ScrollProvider` (starts and stops Lenis) and the hooks `useMotionMode`, `useMediaQuery`. Deliberately not in this phase: the rotating text ring (signature 2), the hero, the pillars horizontal sequence, scroll progress, the cursor. They belong to Phases 6 and 7 or later.
Answer: _

**7. Mask reveals: transform only, not `clip-path`.**
Recommendation: build mask reveals as an `overflow: hidden` parent with the child moved by `transform` (text lines `yPercent`; photos scale from overflow). Hard rule 9 says transform and opacity only, and `clip-path` animation repaints every frame, which is what drops frames on a mid-range phone. The PRD itself offers "clip-path or scale-from-overflow", so this stays inside the spec.
Alternative: `clip-path` for photos. The shape can be more interesting (diagonal, circular, echoing the seal), but it breaks rule 9 and costs paint time. If you want it for one hero image later, treat it as a deliberate, measured exception in Phase 6.
Answer: _

**8. Marquee needs a pause control, and two new speed tokens.**
- WCAG 2.2.2 (Pause, Stop, Hide) applies to anything that moves automatically for more than five seconds beside other content. Pause-on-hover alone does not satisfy it and does nothing on touch. Recommendation: `pausable` defaults to true and renders a visible 24px play/pause button, keyboard operable, with the existing focus ring. Decorative marquees are `aria-hidden` but still get the control. The same will apply to the rotating ring in Phase 6.
- Speeds: a new token group `velocity` in `motion.ts` and `tokens.css`, `calm` 40px/s and `brisk` 90px/s, covered by `check:tokens`.

Alternative: omit the button and rely on `prefers-reduced-motion` plus hover pause. Cleaner look, but it would fail our own AA target and I would have to write the deviation down.
Answer: _

**9. `PageTransition` scope: wire it into the app now, or leave that to Phase 4.**
Recommendation: build it and wire it into `App.tsx` in this phase. It takes the router location as `transitionKey` and renders the old route until the cover is down, then swaps. The next route's chunk is awaited through the page map's `preload()`, with a cap so the wipe never exceeds 0.8s (if the chunk is late, the panel clears onto the existing `RouteFallback`). Phase 4 then only restyles the panel and adds the seal. Reason: the leak proof (decision 12) should run on the real route-change path, with the real scroll reset and refresh.
Alternative: demo it on `/styleguide` only (a "Run the wipe" button) and wire it in Phase 4. Smaller diff now, but the leak proof then covers hard cuts instead of the path visitors take.
Answer: _

**10. Keep raw GSAP and Motion out of pages with a lint rule.**
Recommendation: an ESLint `no-restricted-imports` rule that allows `gsap`, `gsap/*`, `@gsap/react`, `lenis` and `motion/*` only in `src/lib/`, `src/components/motion/` and `src/hooks/`. It turns "pages never contain timeline code" and "never animate with both libraries" into a failing lint, not a convention. `src/pages/`, `src/components/sections/` and `src/components/ui/` get the restriction.
Alternative: convention only. No new lint, but nothing stops the next session from putting a timeline in a page.
Answer: _

**11. How the wrappers are demoed on `/styleguide`.**
- A new "Motion" section (nav chip beside Foundations and the surface kits), one block per wrapper, built from a typed list in `src/data/styleguide.ts`.
- Each block: the live demo, the props, and a **Replay** button that remounts it (scroll reveals are `once`, so otherwise you see them one time).
- A page-level **Preview reduced motion** switch (the dev-only override from decision 5). The real OS setting is honoured as well, and the demos also appear on light and dark surfaces.
- Tall enough content for Parallax and the Marquee to scroll against; Counters use clearly labelled sample numbers (rule 10: never invent a statistic; the existing `sampleNotice` pattern covers this).
- The wipe has a "Run the wipe" button and is also exercised by real navigation between `/styleguide` and `/about`.
- `verify:styleguide` is extended: the pause button must be keyboard reachable with a ring; axe runs after the page has been scrolled through and under the reduced setting, so a mid-fade opacity cannot register as a false contrast failure.

Alternative: a separate `/motion` route. It is not in the PRD route table, so it would need your approval for little gain.
Answer: _

**12. How we prove there are no ScrollTrigger leaks across route changes.**
- A dev-only probe, `window.__motion`, reports: live `ScrollTrigger` count, triggers whose element is no longer in the document, `gsap.ticker` listener count, active tweens on the global timeline, Lenis instance count, and net `scroll` and `resize` listeners (it wraps `addEventListener` before the app boots). It is guarded by `import.meta.env.DEV` and removed from production.
- New `npm run verify:motion` (own dev server, headless Chromium, in the style of `verify:styleguide`): load `/styleguide`, record the baseline; navigate client-side to `/about` and back 25 times, including rapid navigation (every 50ms, mid-wipe) and browser back and forward; after every return assert every counter equals the baseline exactly, no orphaned triggers, exactly one Lenis. Then flip the reduced-motion preference 10 times live and assert nothing accumulates. StrictMode's double mount is covered because dev runs it.
- To make the check meaningful on both sides of the navigation, `PlaceholderPage`'s heading gets a `Reveal` (it is scaffolding that Phase 7 to 9 delete, so this costs nothing).
- I will also verify the verifier: write a deliberately leaky component once, confirm `verify:motion` fails, and remove it. Result recorded in `PLAN.md`.
- `verify` becomes lint + build + `check:bundle` + routes + styleguide + motion.

Alternative: assert only the `ScrollTrigger.getAll().length` count. Cheaper, but it misses leaked ticker callbacks and scroll listeners, which are the usual way Lenis integrations leak.
Answer: _

**13. How we measure 60fps on a real mid-range Android phone.**
A frame-rate meter that runs only in dev (`?fps` on any URL). It samples `requestAnimationFrame` and shows: the screen's refresh rate, the current fps, the median and 95th-percentile frame time, the worst frame, the percentage of janky frames (a frame later than 1.5 times the refresh interval), and the Long Animation Frames count (Chrome 123 and later). A **Run scroll test** button scrolls the Motion section top to bottom and back at a fixed pace so every run is comparable, and **Copy result** puts one line of JSON on the clipboard to paste to me.

*What you run (Windows):*
1. Phone and this computer on the same Wi-Fi (not a guest network). In PowerShell run `ipconfig` and note the IPv4 address under "Wireless LAN adapter Wi-Fi", for example `192.168.1.23`.
2. In the project folder run `npm run dev`. The script is already `vite --host`, so it listens on the network. If Windows Firewall asks, allow Node on **Private** networks.
3. On the phone, open Chrome and go to `http://192.168.1.23:5173/styleguide?fps` (your address). If the phone cannot connect, use USB instead: turn on USB debugging, run `adb reverse tcp:5173 tcp:5173`, then open `http://localhost:5173/styleguide?fps` on the phone.
4. Before measuring: battery saver off, battery above 50%, screen brightness normal, close other apps. Tell me the phone model, Chrome version and the screen's refresh rate.

*What you read and do:* tap **Run scroll test** three times, then scroll by thumb for 20 seconds, and tap **Copy result** after each run. Take the worst of the three runs.

*Pass (proposed):* on a 60Hz screen, median at or under 17ms, 95th percentile at or under 20ms, jank under 5%, no frame over 50ms after the first scroll. On a 90 or 120Hz screen the bar is still 60fps (16.7ms), not the screen's native rate.

*Caveat I will state with the numbers:* the dev server runs React's development build, so it is slower than production. A pass in dev is a stronger pass. If a run fails or sits on the line, I will build a throwaway `--mode device` bundle (never deployed; `/styleguide` stays out of the normal build, and a check confirms it) and you will measure that before we judge. I cannot do this step myself; it is the only part of the phase that needs your hands.

Alternative: skip the in-page meter and use Chrome DevTools remote debugging (`chrome://inspect`, USB, Frame Rendering Stats). No code, but it needs a cable and the numbers are not repeatable run to run.
Answer: _

### Order of work once you answer

1. Dependencies, `lib/gsap.ts`, `lib/scroll.ts`, `useMotionMode`, `dur.fade` and `velocity` tokens (and `check:tokens`), lint boundary.
2. `Reveal`, `SplitHeading`, `Counter`, then `Parallax`, `Marquee`, `MagneticButton`, `PageTransition` wired into `App.tsx`.
3. Styleguide Motion section; extend `verify:styleguide`.
4. Probe, `verify:motion`, `check:bundle`; run the leaky-component test of the verifier.
5. FPS meter; you measure on the phone.
6. `npm run verify`, push, record results here, give you the Phase 4 start prompt. No Phase 4 work in this session.

Each task commits on the branch and is pushed. A task needing a new dependency, token or route beyond what you approve above comes back here first.
