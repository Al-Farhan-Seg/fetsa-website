# Archived phase plans: Phases 0 to 4

This is the planning history of Phases 0 to 4 of the FETSA website, kept so you can see why a page, component or token ended up the way it did.
It is condensed from the versions of `PLAN.md` that lived in git history (commit hashes per phase are in the Sources list at the end), with the recommendation/alternative/answer scaffolding removed.
Coding agents are not expected to read it; `CLAUDE.md`, `docs/PRD.md` and the current `PLAN.md` are the working documents.

Phase D (Design) happened outside the build, in Claude Design, and produced the CONDUIT file `docs/FETSA Conduit - Standalone.html`. It supplies the token system only, not a pixel target. It references nine or more type families (Archivo, Space Grotesk, IBM Plex Sans, IBM Plex Mono, Source Serif 4, JetBrains Mono, Work Sans, Bricolage Grotesque, DM Mono), so it reads as a type exploration. It contains no vector seal, knockout or lockup. Its notes say the real seal appears only in the footer and the OG images, and that its favicon is a flat rust disc with an ember filament bar (the PRD's favicon rule won over that).

---

## Phase 0: Foundations (2026-10-13, branch `phase/0-foundations`)

Goal: scaffold Vite, React and strict TypeScript with the token system, lint rules, router and fonts, so every later phase has a verified base. No shell, no content, no motion.

### What was decided

1. `paper` stays `#FFFFFF` (PRD and CLAUDE.md). The warm off-white from the starter prompt is named `bone` (`#FAF7F5`) instead, so the two documents do not collide.
2. Tailwind v4 with tokens in CSS (`src/styles/tokens.css`, `@theme`) rather than a `tailwind.config`. It is current and tokens still live in one file.
3. Type: Archivo (display), IBM Plex Sans (body), IBM Plex Mono (mono). The owner said "pick the two families and one mono"; Archivo was chosen because the PRD wants real weight at 700 to 900 for the seal-like display type and Archivo is variable to 900 (Space Grotesk stops at 700).
4. Fonts are self-hosted WOFF2, Latin subset, `font-display: swap`. Fallbacks use `size-adjust` and `ascent-override` so the swap causes no layout shift. Only the display face is preloaded. They came from `@fontsource`, copied into `src/assets/fonts`, then the packages removed, so there is no runtime font dependency.
5. TypeScript, not JavaScript. The owner first asked for JavaScript; Claude pointed out that the PRD, CLAUDE.md rule 2 ("no `any`") and the `typecheck` gate all assume TypeScript, and the owner's final call was "use Typescript".
6. GSAP, Motion and Lenis are installed in Phase 3, not now (owner's call: "Phase 3"). Phase 0 only defines the motion tokens. The owner confirmed they will be used.
7. Dependencies approved: `react`, `react-dom`, `react-router-dom`, `clsx`, `tailwind-merge` (the `cn` util); `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss` with `@tailwindcss/vite`; ESLint, typescript-eslint, react-hooks and jsx-a11y plugins, Prettier with the Tailwind class-sorting plugin. `.nvmrc` says 22 (the PRD pins 20 or 22; local Node was v24.11.1).
8. Motion tokens use the PRD names exactly: `dur.instant` to `dur.epic`, `ease.out`, `ease.inOut`, `ease.spring`, `stagger.tight`, `stagger.base`, `distance.rise`, `distance.drift`. They exist twice, in CSS and as a typed TS module (GSAP and Motion need numbers), and `npm run check:tokens` (inside `build`) fails if the two drift apart.
9. TypeScript is strict with `noUncheckedIndexedAccess` and `noUnusedLocals`. ESLint (flat config, `--max-warnings 0`) bans `any`, `@ts-ignore`, arbitrary Tailwind values (`[#...]`, `z-[n]`, `p-[n]`), raw hex in `.tsx`, default exports outside pages and config files, and images without `alt`. `.gitignore` also covers `*.JPG`, `*.jpeg` and `*.png` over 500KB, as the PRD says.
10. Router: all 16 PRD routes (including `/leadership/:year`, `/events/:slug`, `/news/:slug`), each a lazy `pages/*` placeholder with one `h1` inside a `<main>`; `/leadership` and `/leadership/:year` share a component; `*` is a minimal 404. Folders follow the PRD tree exactly.
11. `docs/FETSA Conduit - Standalone.html` (2MB) was committed under `docs/` (owner's call, overriding the recommendation to keep it local and gitignored). CLAUDE.md warns never to read it whole.
12. Colour rules from the contrast findings were written into CLAUDE.md and the PRD: `ember` is never body text on light surfaces; buttons on `ember` use black or `obsidian` text, not white; `stone-500` is large or decorative text only on light; focus rings are `rust-600` on light, `bone` on rust, `ember` on obsidian.
13. GSAP plugins register through `src/lib/gsap.ts`, one registration function per plugin, so each route chunk registers only what it uses. This satisfies both the PRD's "per-route rather than globally" and CLAUDE.md's "once, in gsap.ts".
14. `phase/0-foundations` was merged into `main` as a fast-forward so Phase 1 could branch from it.
15. The phase-overview table in PLAN.md stays (owner's call; it had been deleted and reappeared).

### Added after the first build

- The first placeholder (white screen, stray path, one heading) read as broken. It became a dark, branded scaffold page with a status line, a data-driven index of the 12 linkable routes and the affiliation line. Defects fixed on the way: a muddy pink gradient (a translucent colour over the white body), mid-word wrapping of "Announcements" at 360px, and a debug-looking `* no-such-page` line on the 404.
- Playwright with Chromium (dev dependency, approved) for `npm run shot` (`--widths`, `--tab N` for focus rings, `--reduced`) and `npm run verify` (lint, build, every route at 360/768/1440px: one `h1`, one `main`, no overflow, no console noise, no failed requests, layout shift 0).
- No AI attribution in commits, first enforced three ways (`.claude/settings.json`, `.githooks/commit-msg` strips trailers, `.githooks/pre-push` blocks them; `npm install` activates the hooks). Seven earlier commits carried `Co-Authored-By` lines and their messages were rewritten (nothing had been pushed, so no published history changed). Phase 1 later untracked `.claude/`, so CLAUDE.md now says two layers.
- Skills became standing orders in CLAUDE.md and the PRD: `impeccable` for every visual decision; superpowers at the points the PRD names. Superpowers was not installed in the session, so the rule is to say so and follow the PRD's written procedure by hand.

### Deviations from the PRD and CLAUDE.md

- Tailwind v4 with CSS tokens (approved).
- No named spacing scale: the design step gave no values and inventing them is off-limits, so Tailwind's default scale stayed and arbitrary values are banned by lint. A named scale was left for Phase 2.
- ESLint 9, not 10, because `eslint-plugin-jsx-a11y` does not support ESLint 10 yet.
- Two dev dependencies not on the approved list: `@eslint/js` and `globals` (lint tooling only).
- Favicon was the placeholder `data:,` and the page title static, until Phases 1 and 10.
- Plex Sans variable tops out at weight 700.

### Measured

- Initial JS 83KB gzipped (budget 180KB); CSS 3.6KB gzipped. The later status line says total JS about 93KB after the verify tooling was added; the 83KB figure is the initial bundle.
- 17 URLs (all 16 routes plus `/leadership/2026`, `/events/x`, `/news/x`, `/leadership/`) at 360, 768 and 1440px on the production build in Edge: 51 loads, CLS 0.0000 on all of them. `/news` overflowed at 360px and was fixed.
- Tokens: 24 utilities across colour, duration, easing, font and layer compiled and resolved.
- Contrast (WCAG AA body text needs 4.5:1). Fails: `ember` on paper 3.68, `ember` on bone 3.45, white on `ember` 3.68 (large text only: 24px, or 18.66px bold), `stone-500` on paper 3.81, `rust-600` on `obsidian` 2.20 (also fails as a focus ring on dark). Passes: `rust-700` on paper 11.65, white on `rust-700` 11.65, white on `rust-600` 8.92, `ember` on `obsidian` 5.32, black on `ember` 5.70, `graphite` on paper 4.95.

### Results

typecheck (strict, no `any`) and lint (0 warnings) pass; probe files confirmed the lint rules fire on `any`, raw hex, `p-[13px]`, `z-50`, default exports and missing `alt`. Build passes. Every route renders at three widths. Not verified: keyboard focus and reduced motion (nothing interactive or animated existed), Lighthouse (nothing to score), fonts on a real Android phone (the fallbacks are matched to Arial and Courier New, which Android does not ship, and the Plex Sans fallback was never exercised).

### Carried forward

- Named spacing scale (Phase 2); keyboard and reduced-motion checks (Phases 2 and 3).
- Real-Android font check (Phase 10).
- `PlaceholderPage`, `src/data/scaffold.ts`, `src/lib/content/scaffold.ts` are scaffolding to delete when the last real page lands (Phases 7 to 9).
- ESLint stays on v9 until the a11y plugin supports v10.
- PRD inconsistencies, still unresolved: the text says "Eight phases" but the table lists D plus 0 to 10; the Git section's example branch `phase/5-core-pages` should be `phase/7-core-pages` (CLAUDE.md uses the latter). Also, the PRD says to register ScrollTrigger "per-route" while CLAUDE.md says "once"; resolved by decision 13. `useLayoutEffect` with `gsap.context()` versus `useGSAP()` are compatible because `useGSAP()` wraps the former.

---

## Phase 1: Assets (2026-10-13 plan and build; review, merge and cleanup 2026-10-17, branch `phase/1-assets`)

Goal: curated, budgeted WebP photos, the logo as SVG variants, and the favicon set, with originals kept out of the repo.

### What was decided

1. Photos: the legacy folder is `C:\Users\ASUS ROG\Desktop\FOSSA_WEB`. It holds 54 JPGs; 12 are 0 bytes (`DSC_1913`, `1937`, `1974`, `1976`, `1979`, `1985`, `1990`, `1991`, `1992`, `2031`, `2059`, `2060`), so 42 are usable (11 to 15MB each, 6000x4000, Nikon D3500, all from 2025-04-12).
2. Consent: the owner stated the photos were consented to by the faculty office and the students, so every converted photo is `consent: cleared` in the manifest and ships in the repo (the recommendation was to stage them gitignored until cleared). Removal route if someone objects: the contact-page email, then drop the photo in the manifest and re-run `npm run images`. Names legible on the hero's award plaque and on the certificate photo were kept, no blur; alt text carries no names.
3. Triage of the 42: 14 on the site (`0004` panel and trophies, the hero; `0018`, `0021`, `0023`, `0027`, `0103`, `1756`, `1738`, `1764`, `1786`, `1834`, `1847`, `1867`, `1880`), 5 for Our Story only (`0007`, `0008`, `0009`, `0013`, `0014`: old FOSSA banner, balloons and vests dominate, so history rather than current identity), 23 left out (near-duplicates, tight identifiable portraits, `1912` out of focus). The owner asked for this to be rephrased in plain words and never answered the specifics; the defaults went ahead and were later recorded as confirmed (2026-10-17).
4. Event name for files and alt text: `ict-fest-2025` (banner text plus EXIF date), confirmed. No fact about the event appears in copy.
5. Tooling: a Python 3 and Pillow converter (the PRD names it; no new npm dependency), and `vtracer` in a throwaway venv outside the repo for the logo. Not `sharp`, to avoid a native-binary dependency. Python tools are documented in CLAUDE.md, not in `package.json`.
6. Image ladder: `sm` 640 q78, `md` 1280 q80, `lg` 1920 q80, plus a 24px q40 blur placeholder as base64. All EXIF is dropped (no GPS or camera serial ships), orientation is honoured, quality steps down to meet the cap and the run fails if it cannot. Native 3:2 plus a focal point per photo; named crops (16:9, 1:1) only when a layout needs one, so none is guessed.
7. Logo: the owner approved Claude tracing the 640px `fetsa-logo.jpg` (the PRD says the seal is traced, not redrawn or recoloured). Approved as the working logo; if the original vector turns up it replaces `src/assets/logo/` and `npm run icons` is re-run.
8. Derivatives, all from `rust-700`, white and `bone` (no new colours): `fetsa-seal.svg`, `fetsa-seal-knockout.svg` (white, tails and rim at 45% so depth survives), `fetsa-seal-mono.svg`, `fetsa-mark.svg`, `fetsa-lockup.svg`, `fetsa-lockup-knockout.svg` (seal plus "FETSA" in Archivo 800, outlined to paths, no tagline; clear space 25% of the seal diameter, minimum seal 48px).
9. Favicon: the PRD version (gear ring plus bulb, no text, from the traced seal) on a `bone` plate so it reads on light and dark tabs; the CONDUIT disc stays as an in-page motif. `public/` holds `favicon.svg`, `favicon.ico` (16/32/48) and `apple-touch-icon.png`; `index.html` links them.
10. `.claude/` is untracked and gitignored (owner's request). `starterprompt.md` was deleted at the owner's request once its order and risk flags lived in the status table and PRD. `phase/1-assets` was merged to `main` (fast-forward) and pushed.

### Deviations from the plan

- The 192 and 512px PNG icons were not built: nothing uses them without a web app manifest, which the PRD does not specify.
- The SVG assets carry raw hex (`rust-700`, `bone`, white, black and two greys). CLAUDE.md restricts raw hex to `tokens.css` for components, so asset files were treated as allowed.
- The seal's rim is rebuilt as a uniform band, because the source pixels were too noisy to trace; ribbon tails and rim use two greys sampled from the source (`#7F655D`, `#AA9087`), which are not palette tokens and exist only inside the full-colour seal.

### Measured

- 19 photos shipped (14 + 5): 243MB of originals became 4.71MB. Largest file 225KB (the hero, `ict-fest-2025-panel-with-trophies-lg.webp`); every other file under 180KB. Budget 250KB, hero 400KB.
- Logo trace: 96.3% ink overlap with the source (mean brightness difference 5.1 of 255). The small "STUDENTS ASSOCIATION" lettering and the ribbon folds are roughest; edges soften above about 450px.
- Weight: each seal or lockup SVG about 47 to 50KB (lockup 17.8KB gzipped), mark 20KB.
- Initial JS unchanged at 83KB gzipped (nothing imports the photos or logos yet).

### Results

`npm run check:images` (inside `build`) fails on any shipped image over 250KB (hero 400KB), non-WebP, missing width/height/alt, orphan or wrong-width files, or any large original or staged photo tracked in git; its failures were tested. `npm run verify` passed: lint 0 warnings, typecheck, build, 51 of 51 route checks, zero layout shift. The favicon was rendered at 16, 32 and 48px and viewed; a logo proof sheet (16 to 256px on light, bone, rust-700 and obsidian) was viewed. The impeccable detector found nothing. Fonts: CLS 0.0000 on all 51 loads.

### Carried forward

- The photography is one event only (ICT Fest, 12 April 2025). Freshers' Gala and FETSA Dinner have no photos, so Phases 7 to 9 need designed no-photo states.
- The yellow and green FOSSA decor clashes with the rust palette; grading is a Phase 2 and 7 design call and nothing is baked into the WebP files.
- Header lockup weight (about 18KB gzipped): consider the lighter mark at small header sizes (Phase 4).
- The 12 empty files in `FOSSA_WEB\images`: the owner asked for them to be deleted, but the shell's permission check blocked the delete, so it is still open.
- Real-Android font check (Phase 10); photo `consent` and the removal route (Phase 8).
- Impeccable was updated from 4.1.3 to 4.5.2 (the plan had named 4.3.1); a later 4.6.0 existed and was not installed. Superpowers was installed but not active during Phase 1.
- Git hygiene note: the Phase 1 plan corrected the stale "nothing is pushed" line; `origin` already held `main`, `phase/0-foundations` and `chore/branch-rule`.

---

## Phase 2: Design system (2026-10-17, branch `phase/2-design-system`)

Goal: the typography, colour, spacing and primitive set every page is built from, shown on a dev-only `/styleguide`.

### What was decided

All seven decisions were answered "Recommended".

1. "Light and dark" is surface-based. A section declares `data-surface="paper | bone | rust | obsidian"` and everything inside adapts through role utilities (`bg-surface`, `text-fg`, `text-muted`, `text-accent`, `border-edge`, `border-line`, `bg-primary`, `text-on-primary`, `outline-ring`; roles in `src/styles/surfaces.css`). No OS dark mode and no theme toggle in v1, so a visitor's phone setting never changes the brand and the contrast pairs stay at four surfaces, not eight.
2. `lucide-react` was added (named imports only), because icons are needed from here on and the PRD stack lists it.
3. `@axe-core/playwright` was added as a dev dependency for the styleguide accessibility pass (never ships).
4. Spacing keeps Tailwind's 4px scale and adds semantic tokens on top (`py-section`, `py-section-tight`, `px-gutter`, `gap-block`, `max-w-page`) rather than replacing the scale. This closes the Phase 0 carry-forward.
5. Type is named steps, fluid from 360 to 1440px: `display`, `h1`, `h2`, `h3`, `lead`, `body`, `small`, `label` (mono caps, data only). Radii `rounded-sm | md | pill` plus a circle; one shadow, `shadow-float`, only for floating layers. Tailwind's default type sizes, radii and shadows are cleared. The size values were Claude's proposal and were tuned by looking at the style guide.
6. Domain cards (officer, event, pillar, club, product) are not built now. Phase 2 ships the base `Card` shell with two layouts on marked sample data; each domain card is built in its page's phase against real fields.
7. Pillar accents wait until the pillars are confirmed. `Section` takes an accent prop mapped only to existing tokens (`ember`, `rust-600`, `bone`), so no palette decision was forced.
8. Photo treatment: `Photo` has a CSS-only overlay prop (none, rust scrim, rust duotone) shown in the style guide on a real ICT Fest photo. The duotone reads salmon on faces; the scrim is neutral. All three were kept; the choice is made per layout in Phase 7. Nothing is baked into files.
9. Direction (from CONDUIT and the PRD): flat and hairline-drawn, depth from surface changes and not shadows, pill buttons and circular badges echoing the seal, mono caps for labels and years, large tight Archivo for display. Avoided, per the PRD: boxed three-column card rows, a corporate professional-body look, bare link lists, grey silhouette avatars, decorative shadows, cogs and blueprints.
10. `/styleguide` is dev-only (gated on `import.meta.env.DEV`, absent from production and the sitemap) and not a route-table addition, because the PRD's own exit criterion names it.
11. Setup: `PRODUCT.md` was written with impeccable `init` from the PRD plus two owner answers (personal project, not yet adopted by FETSA; code-first builds, stored in `.impeccable/config.json`). It adds no fact the PRD lacks.
12. Reduced motion keeps a 0.15s fade for colour changes and removes only movement and spinning, so state changes stay visible.

Components built (20): `Button`, `ButtonLink`, `Tag`, `YearChip`, `TextLink`, `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Card`, `Photo`, `NoPhoto`, `EmptyState`, `Divider`, `Stamp`, `Skeleton`, plus layout `Container`, `Section`, `SectionHeader`. `NoPhoto` is a designed tile from the seal ring and type, never a grey box.

### Deviations from the plan

- Added `ChoiceGroup` (fieldset with legend, hint and error for radios and checkboxes), `SmartLink`, a shared `field-styles` and a `Photo` accessor in `src/lib/content/photos.ts`; the controls needed them.
- `SectionHeader` has no mono eyebrow: impeccable treats a label above a heading as a ban, so the heading and a lead carry it.
- `data-force` variants (a `hover`, `active` and `focus-visible` override in `variants.css`) let the style guide draw every state. They ship in production CSS but nothing outside the style guide uses the attribute.
- The full impeccable `critique` command was not run as a separate pass; the audit was done by hand against its five dimensions.

### Measured

- `check:contrast`: 42 pairs across 4 surfaces pass (4.5:1 text, 3:1 large text and UI borders); confirmed it fails on `stone-500` as secondary text on paper (3.81:1).
- axe: 0 WCAG 2.2 A/AA violations; one item stays "needs review", text on the rust gradient (axe cannot sample gradients, so `check:contrast` covers both gradient ends).
- Keyboard: `verify:styleguide` found 161 stops for 165 focusable controls (radios share one stop per group), a ring of 2px or more on each, no trap; confirmed it fails when the ring is removed.
- Reduced motion: hover scales nothing and transitions are at most 0.15s; with motion allowed the same hover scales the photo, so the pass is not false. Spinner and skeleton pulse stop.
- Route checks 54 of 54 at 360, 768 and 1440px, zero layout shift; production JS unchanged at 83.5KB gzipped; CSS 8.2KB gzipped; no new image.
- Audit scores (of 5): accessibility 4, performance 4, theming 4, responsive 3 (small buttons are 36px, inside the PRD's 24px minimum but below the 44px used for primary actions), integrity 4.

### Results

`dist` holds no style guide code (scanned in `verify:routes`) and `/styleguide` renders the 404 in production. Screenshots of every section on all four surfaces at 360 and 1440px were viewed. The impeccable detector found nothing. Phase 2 was merged to `main` after review.

### Carried forward

- PILLARS gate (added right after the merge, 6dcc9c7): `PILLARS.md` is the form the owner fills in with FETSA's real pillars; `npm run check:pillars` fails until it is done, and CLAUDE.md forbids planning or starting Phase 7 (Home "What FETSA does", About pillar blocks) without it. The PRD's six working names (representation, welfare, academics, events, mentorship, industry links) are not confirmed. Leadership and Contact do not depend on it.
- Same commit: the one-phase-per-session rule (end each phase with `npm run verify`, a push, results in `PLAN.md`, and a start prompt for the next phase).
- Pillar accent set (palette decision after the pillars are known); final photo overlay per layout (Phase 7); designed no-photo states for the two events without photos (Phases 7 to 9).
- Rust-gradient surface needs a human contrast pass (Phase 10).
- Open owner items: fill in `PILLARS.md`; delete the 12 empty photo files; optionally update impeccable (4.5.2 installed, 4.6.0 available).

---

## Phase 3: Motion foundation (2026-10-17, branch `phase/3-motion-foundation`, merged as 9a9403f)

Goal: the scroll and animation foundation (Lenis, GSAP, the wrapper library, reduced-motion handling, the route wipe), proven free of leaks and smooth on a real mid-range phone. All thirteen decisions were accepted as recommended.

### What was decided

1. Budget meaning: "initial JS" is the entry chunk plus the chunks the route needs to render (target under 180KB); Motion's features load after first paint. The PRD's 250KB ceiling still covers everything on Home including deferred chunks. `npm run check:bundle` (gzips `dist/assets/*.js` with `node:zlib`, no new dependency) gates this inside `verify`. Counting everything on Home toward 180KB would have forced cutting Motion or Lenis once Phase 4 adds a header.
2. Licence and pins: `gsap` 3.15.0 and `@gsap/react` 2.1.2 are pinned exactly (no caret), so the terms read are the terms shipped under; `lenis` and `motion` take carets (MIT). All of GSAP, SplitText and DrawSVG included, is free for commercial use under the Standard "no charge" licence (gsap.com/standard-license, effective 2025-04-30, last modified 2025-05-30); the only prohibition is a visual animation builder that competes with Webflow. The summary is in the PRD's third-party section.
3. Lenis is the single scroll authority (`src/lib/scroll.ts`): one ref-counted instance (safe under StrictMode), `autoRaf: false`, `syncTouch: false`, none under reduced motion. Touch keeps native scroll because JS-driven touch scroll is the first thing that costs frames on a mid-range Android. ScrollTrigger follows via `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add` and `lagSmoothing(0)`, attached when `registerScrollTrigger()` first runs. Modals and the mobile menu will call `lockScroll()` and `unlockScroll()`; scrollable panels use `data-lenis-prevent`. `ScrollTrigger.refresh()` runs after each route commit and after `document.fonts.ready`.
4. `src/lib/gsap.ts` uses static imports and one idempotent register function per plugin (`registerScrollTrigger`, `registerSplitText`, `registerDrawSVG`, `registerObserver`); tree-shaking means a route pays only for the plugins it calls. Dynamic `import()` was avoided because async registration is where flashes and leaks come from.
5. Reduced motion: `useMotionMode()` hook (`'full' | 'reduced'`, built on `useSyncExternalStore`, with a dev-only override for the style guide) and a new token `dur.fade = 0.2`. Reduced means no Lenis, pinning, parallax, marquee motion, counting, SplitText or magnetic pull; reveals become 0.2s fades and the wipe a 0.2s crossfade. Start states are set by GSAP inline, never by a CSS `opacity-0` class, so content shows if the script fails; focus completes a reveal; plain `opacity` is used, not `autoAlpha`, because `visibility: hidden` would make unrevealed controls unfocusable.
6. Wrappers in `src/components/motion/`, pages never contain timeline code: `Reveal` (variants `rise`, `fade`, `mask`, and later `scale`), `SplitHeading`, `Parallax` (desktop only, off below 768px), `Counter` (final number is real DOM text, so no layout shift and screen readers read the value), `Marquee`, `MagneticButton` (fine pointers only), `PageTransition`, plus `ScrollProvider`, `useMotionMode`, `useMediaQuery`. Left for later: the rotating ring, the hero, the pillars horizontal sequence, scroll progress, the cursor.
7. Mask reveals are transform-only (an `overflow: hidden` parent), not `clip-path`, because hard rule 9 allows only transform and opacity and `clip-path` repaints every frame. A clip-path hero image would be a deliberate, measured exception in Phase 6.
8. `Marquee` has a visible, keyboard-operable 24px pause button (WCAG 2.2.2; hover pause alone does nothing on touch), and a new `velocity` token group: `calm` 40px/s, `brisk` 90px/s. The same will apply to the rotating ring in Phase 6.
9. `PageTransition` is wired into `App.tsx` now, not left for Phase 4: a rust wipe, 0.35s cover plus 0.35s clear (planned 0.70s against the 0.8s ceiling), awaits the next chunk, resets scroll, refreshes ScrollTrigger, moves focus to `#main`, announces the title through a polite live region. Done now so the leak proof runs on the real route-change path.
10. An ESLint `no-restricted-imports` rule allows `gsap`, `@gsap/react`, `lenis` and `motion/*` only in `src/lib/`, `src/components/motion/` and `src/hooks/`, so "pages never contain timeline code" and "never animate with both libraries" fail lint.
11. The `/styleguide` Motion section (not a separate `/motion` route, which the PRD route table does not allow) has one block per wrapper from `src/data/styleguide.ts`, Replay buttons, a reduced-motion preview switch and a "Run the wipe" button. Counters use clearly marked sample numbers (rule 10).
12. Leak proof: a dev-only `window.__motion` probe (ScrollTriggers, orphans, ticker callbacks, tweens, Lenis instances, scroll and resize listeners) and `npm run verify:motion`, which navigates `/styleguide` and `/about` 25 times, with rapid bursts and back/forward, and flips reduced motion 10 times, asserting every counter returns to baseline. Counting only `ScrollTrigger.getAll()` would miss leaked ticker callbacks and scroll listeners, the usual Lenis leaks. `PlaceholderPage`'s heading got a `Reveal` so the check is meaningful on both sides. `verify` is now lint + build + `check:bundle` + routes + styleguide + motion.
13. 60fps on a phone: a dev-only `?fps` meter (refresh rate, median, p95, worst frame, jank %, Long Animation Frames), "Run scroll test" and "Copy result". Proposed pass on a 60Hz screen: median at or under 17ms, p95 at or under 20ms, jank under 5%, no frame over 50ms after the first scroll; 90 and 120Hz screens are judged against 60fps, not their native rate. The dev server is slower than production, so a dev pass is the stronger pass.

### Deviations from the plan (all small)

- `Marquee` reads direction and velocity from ScrollTrigger instead of Observer: one fewer scroll listener and 3.6KB saved. `registerObserver` and `registerDrawSVG` exist for later phases but are unused.
- `PageTransition` uses `motion/mini` (3.8KB) instead of `LazyMotion` (37KB), because the wipe needs no React integration; plain `motion.div` was 51.3KB. `LazyMotion` with `domMax` comes with the Leadership year switch in Phase 7.
- `PageTransition` takes `value` + `keyOf` + a render function (not a string key) so the old page stays mounted until the cover is down; the render function must be stable.
- `Reveal` gained a fourth variant, `scale` (photo settles from 1.12), for the photo mask.
- `MagneticButton` moves the whole button with a lag; there is no separate label lag because `Button` has no label element.
- Added `build:device` and `preview:device` (a throwaway `dist-device`, never deployed) for the phone fallback; `verify:*` scripts pick a free port because stale dev servers held 5173 and 5174. Dev-only code is kept out of production by inlining the dev flag.

### Measured

- Sizes (gzip): gsap core 27.8KB, ScrollTrigger +17.3KB (45.1KB together), `@gsap/react` +1.0KB, SplitText +3.0KB, DrawSVG +1.6KB, Observer +3.6KB, Lenis 5.5KB; Motion `LazyMotion` + `domAnimation` 37.0KB (about 3KB of it React already in the app), `domMax` 51.5KB, `motion/mini` 3.8KB. Everything eager together was 92.3KB on top of the 83.5KB baseline, hence the chunk split.
- Entry 91.9KB gzipped; a first visit to any route 150.3KB against the 180KB target (about 30KB of headroom for Phases 4 to 10). Dev-only code (style guide, probe, FPS meter) is absent from the production bundle.
- Wipe in dev: 770 to 797ms against the 800ms ceiling; reduced-motion crossfade 454 to 478ms.
- Real phone (owner, dev server over the LAN, `?fps`): PASS on a 20-second thumb scroll. Android 10, Chrome 155 (the user agent masks the model), 60Hz, 360x720 at DPR 3, development build: 1186 frames, median 16.7ms, p95 16.8ms, worst 33.6ms (one dropped frame), jank 0.9%, no frame over 50ms, no long animation frames.
- Scripted scroll test (1200px/s down and back over the Motion section, 360x664) was MARGINAL: median 16.7ms, p95 16.8ms, jank 0.5%, 565 frames, but one frame of 50.1ms (just over the 50ms line) and one 69ms long animation frame. One isolated stall in a dev build, cause not isolated; the other scripted runs and the phone model are not recorded. Headless scroll test passes at 60Hz including 4x and 6x CPU throttling (a proxy, not the phone).

### Results

`npm run verify` was green (exit 0): lint; typecheck; build with `check:tokens` (16 values), `check:contrast` (42 pairs), `check:images`; `check:bundle`; 54 of 54 route checks at 360, 768 and 1440px with CLS 0; style guide (keyboard 175 stops with a ring on each, axe 0 violations at rest, after the motion has played and under reduced motion, Marquee pause works from the keyboard, parallax moves only when allowed); `verify:motion` (25 round trips, 15 rapid bursts, 10 back/forward steps, 10 reduced-motion flips, all counters at baseline, one Lenis, no orphans). The verifier was itself verified: a deliberately leaky component made it fail on all three counters, then was removed. PLAN.md records the branch as waiting for the owner's go-ahead; `git log` shows the merge commit 9a9403f.

### Carried forward

- The wipe has about 30ms of headroom. Swapping a heavy page while the cover is down is not animated time: the style guide takes about 300ms to mount in dev and pushed that wipe to about 1.05s. Phases 4 and 7 must measure the real pages; if one is slow, shorten the cover or lazy-mount below-the-fold sections.
- `SplitHeading` hides its text until split, so a hero `h1` is not an LCP candidate until the script runs; Phase 6 decides this for the hero.
- Real-device checks of touch targets, and 60fps on the real pages and the hero (Phases 6 and 10); if a 50.1ms-style stall repeats, measure `npm run build:device`.
- Phase 4 notes: the mobile menu calls `lockScroll()` and `unlockScroll()` and traps focus; a skip link on every page; the nav scroll state uses a single ScrollTrigger; the header lockup weight is still open. Lighthouse has not been run.

---

## Phase 4: Shell (2026-10-17, branch `phase/4-shell`)

Goal: the chrome that persists across routes (header, mobile menu, footer), the route wipe restyled, and the 404. All eleven decisions were accepted as recommended; for decision 9 the owner asked for look-alike placeholders instead of omitting the facts that could not be sourced.

### What was decided

1. Structure: `PageShell` in `App.tsx` holds a skip link, `Header` and `MobileMenu` outside the wipe, the swapped `<main id="main" tabIndex={-1}>`, then `Footer`. Pages stop rendering their own `<main>`, header and footer; `PlaceholderPage` lost its header, footer and "All pages" index. `PageTransition` gained `onCovered` so the menu closes under the cover. Header and footer stay mounted so the menu can outlive the wipe.
2. Header tone: fixed. Transparent at the top over a first section that is `obsidian` or `rust` (it takes that surface, so text and focus rings keep their contrast); solid `obsidian` from the start over `paper` or `bone`; solid and shrunk once scrolled (a background layer's opacity and transform only). The first section's `data-surface` is read from the page, so no new route field. Backdrop blur from `lg` up only, because blur behind a fixed bar repaints every scroll frame on a phone. New `--spacing-header` token.
3. Scroll state: the PRD's single ScrollTrigger (`start` 48px, `end: max`), loaded by dynamic import after first paint so GSAP stays out of the entry chunk. Reduced motion: the state flips, the background fades over 0.2s, the lockup does not shrink.
4. Lockup (the Phase 1 open item): the knockout seal as an `<img>` at 56px, shrinking to 48px (the brand minimum), with a live "FETSA" in Archivo 800. One seal file serves header, footer and wipe. Measured gzip: lockup 17.6KB, seal 16.5KB, mark 7.4KB (the favicon tile); a live-text wordmark saved only about 1KB, because the weight is the traced seal.
5. Desktop nav from `lg` (1024px): About, Leadership, Events, Gallery, Resources and a primary "Get Involved" button (the PRD list). Our Story, Clubs, News, Shop and Contact live in the footer and the menu. Active link: `aria-current="page"` and a drawn ember underline, also on nested routes. Lists live in `src/data/navigation.ts`, typed by `RouteId`.
6. Mobile menu: a custom `role="dialog"` with `aria-modal`, not native `<dialog>` (its top layer would sit above the wipe) and not Radix (a new dependency for about 40 lines). Focus goes to the first link, Tab wraps, Escape closes and restores focus, scroll is locked, the rest of the page is `inert`, and it closes on resize past `lg` and on route change. Surface `obsidian` (ember marks the current page; ember is unusable on rust). 48px circular trigger with a hairline ring, bars turning into an X. New `--layer-wipe` token between modal and toast so the wipe covers the menu.
7. Menu motion: an obsidian disc scaled from the trigger's centre (transform only, not `clip-path`, per Phase 3 decision 7), links rising `distance.rise` at `stagger.base` from 0.15s after the circle; close is faster. `motion/mini`, not GSAP. Reduced motion: a 0.2s fade, no circle or travel.
8. Wipe: PRD timing kept; the panel is the rust surface gradient carrying the knockout seal (opacity and a small scale), the seal always in the DOM so it is decoded before the first wipe. Fix order if a route went over 0.8s: shorten the clear, then lazy-mount heavy sections, never shorten the cover.
9. Footer: obsidian, the PRD's four columns and bottom bar, two columns under the brand column at 360px; seal at 96px, "The students' association of the Faculty of Engineering and Technology.", "Islamic University in Uganda", and "An independent student-built site, not yet an official FETSA channel." (PRODUCT.md principle 2). No footer motion beyond an underline drawing in. **Placeholders, the owner's call:** made-up socials and a contact email (`src/data/contacts.ts`, on the reserved `.example` domain), a credit line "Site by Al-Farhan" and a copyright line (`src/data/site.ts`), each flagged `placeholder: true`, rendered as plain text with no `href`. `npm run check:placeholders` (not in `build`) fails while any remain. No policy links, because no such route exists.
10. 404, "the lamp is off": a display-size `404` whose zero is the `Stamp` ring (label "PAGE NOT FOUND") with an ember lamp in the centre; one-shot on mount (ring turns from -45 degrees, lamp flickers on in three opacity steps, then rests), no GSAP, static and lit under reduced motion. The `h1` stays "Page not found"; the numerals are decorative. A line echoes the missing path in mono, then five buttons: Home, Events, Leadership, Get Involved, Contact.
11. Verification: new `npm run verify:shell` (Playwright against the production build, no new dependency) inside `verify`. The phone run is not a gate; it is asked for only if headless numbers come back marginal.

### Deviations from the plan

- The wipe clear is 0.25s, not 0.35s: at 4x CPU the 0.35s clear gave 0.83s against the 0.8s ceiling, so decision 8's first remedy was applied (new JS-only token `transition.clear`; the cover stays `dur.quick`; the chunk-wait budget is derived from both).
- A menu closed by a route change is removed at once with no exit animation, because the 0.35s exit would outlast the 0.25s clear and show through it. Escape and the Close button still animate out.
- Verified against the production build, not the dev server.
- Added a type step `--text-giant` (the 404 numerals only), utilities `pt-section-under-header` and `pt-section-tight-under-header` with a `Section` prop `underHeader`, and a `useModalBehaviour` hook (focus, Tab wrap, Escape, scroll lock, focus return) reusable by the Phase 8 lightbox.
- `lockScroll()` also sets `html.scroll-locked`, because reduced motion has no Lenis to stop. `Footer` is memoised. `useFirstSurface` watches the DOM with a MutationObserver instead of asking pages to report.
- Bug found by looking: the 404 ring's lettering read backwards because the display type's negative tracking was inherited; the ring resets tracking.

### Measured

- Entry 108.2KB gzip (was 91.9KB); first visit to any route 157.8KB, the 404 158.5KB, against the 180KB target (about 21KB of headroom). The seal is one 47.5KB SVG (16.9KB gzip), fetched once.
- Wipe at 4x CPU on 14 routes: worst 698ms (0.35s clear: 0.83s); 645ms in `verify:motion`; reduced-motion crossfade 448ms.
- Menu open and close, headless at 4x CPU and DPR 3: median 16.7ms, p95 16.8ms, one 33ms first frame on open.

### Results

`npm run verify` green: lint, typecheck, build with token, contrast and image checks, `check:bundle`, 54 of 54 route checks with CLS 0, the style guide checks (194 tab stops for 199 controls with a ring on each, axe 0), `verify:motion` (the header's ScrollTrigger is part of the baseline) and `verify:shell`: the skip link is the first Tab stop; 6 header, 11 footer and 11 menu links all navigate, show the right heading and return to the top; menu keyboard rules; placeholders lead nowhere; axe 0 violations on `/about`, the 404 and the open menu at 360 and 1440; layout shift 0; reduced-motion menu. The impeccable detector found nothing. Screenshots of header, menu, footer, scrolled header, 768px and a mid-wipe frame were viewed.

### Carried forward

- Real pages must start with `<Section underHeader>` (or `pt-header`); the solid-from-the-start header over a `paper` or `bone` first section is untested until Phase 7.
- Replace the placeholder contacts and footer lines before launch (`npm run check:placeholders`).
- The menu disc is a 283vmax scaled layer and the `lg` backdrop blur is unmeasured: memory cost on a low-end Android is unknown (Phase 10).
- The hover-rotating footer ring is Phase 6; the scroll progress line Phase 9; per-route meta, a `noindex` 404 and the real 404 status code Phase 10. Lighthouse still not run.

---

## Notes on gaps and inconsistencies in the history

- Phase 0 results call the initial JS 83KB and the following status line says total JS about 93KB; read the first as the initial bundle and the second as everything after the verify tooling.
- Route checks went from 51 (17 URLs times 3 widths) to 54 in Phase 2 without the history saying which URL was added; the production `/styleguide` 404 check is the likely cause, but that is not stated.
- Phase 3 planned the wipe at 0.70s but measured 770 to 797ms in dev; the history attributes the difference to page mount time during the cover, not to the tokens.
- The Phase 1 triage questions 2a and 2b were recorded as unanswered at merge, and later as "confirmed 2026-10-17" with no record of the owner's answer; the 12 empty photos were never recovered.
- Phase 3 is recorded as "awaiting your go-ahead to merge" in the last PLAN.md version; the merge commit 9a9403f exists but the go-ahead is not written down.
- The 2c030c4 version (the fullest) is a Phase 2 plan stacked on Phase 1 history; the Phase 2 content was taken from it and from f40c626 and 0759ff0.

## Sources

Commit hashes of `PLAN.md` versions used (`git show <hash>:PLAN.md`):

- Phase 0: 930f758 (plan), 5bdf4b9 (results), ed7d844 (answers), a065665 (follow-up, tooling), c91cc98, 56d76a2.
- Phase 1: add2b6c (plan), 8b34120, 3079d61 (results), 28b1b01 (review answers, merge).
- Phase 2: 2c030c4 (plan), f40c626 (decisions), 0759ff0 (results), 6dcc9c7 (PILLARS gate).
- Phase 3: 26263c4 (plan), 913f719 (approved decisions), 72795f1 (results), 634e44b (phone result), efaaafe (scripted run).
- Phase 4: aa542f7 (plan), 5d373bf (approved decisions), 79df523 (results).
- Cross-checked against commit messages from 930f758 to 79df523.
