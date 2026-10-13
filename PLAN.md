# PLAN.md — Plans and decisions

This file holds every plan and every decision Claude needs from Al-Farhan. Entries are appended at the bottom, never edited above, so the file reads as a history. Answers go under the entry they belong to.

---

## 2026-10-13 — Phase 0: Foundations

Status: **awaiting answers** (nothing built yet)

### Context

- `main` has no commits and there is no scaffold.
- Untracked files: `.gitignore`, `CLAUDE.md`, `docs/`, `starterprompt.md`, `fetsa-logo.jpg`, the Conduit HTML, `desktop.ini`.
- Local Node is v24.11.1. The PRD pins Node 20 or 22, so `.nvmrc` will say 22.

### Plan

1. **Branch.** Create `phase/0-foundations`. The first commit is the docs and config already present. Then one commit per task below.
2. **Scaffold.** Vite, React 18+ and TypeScript with `strict`, `noUncheckedIndexedAccess` and `noUnusedLocals`. Scripts: `dev`, `build`, `preview`, `lint`, `typecheck`. `images` stays out until Phase 1.
3. **Tailwind and tokens.**
   - Colours: `rust-600`, `rust-700`, `rust-900`, `ember`, `obsidian`, `ink-900`, `bark-700`, `bark-800`, `stone-300`, `stone-500`, `graphite`, white, black, plus the warm off-white (see decision 1).
   - Motion tokens, named exactly as in the PRD: `dur.instant` to `dur.epic`, `ease.out`, `ease.inOut`, `ease.spring`, `stagger.tight`, `stagger.base`, `distance.rise`, `distance.drift`.
   - Named spacing and z-index scales, so arbitrary values like `z-[50]` cannot appear.
   - The same motion values exist as a typed TS module, because GSAP and Motion need numbers rather than CSS.
   - A small Node check fails the build if the CSS and TS motion values drift apart.
4. **Lint and format.** ESLint flat config: typescript-eslint strict, react-hooks, jsx-a11y, `--max-warnings 0`.
   - Bans `any` and `@ts-ignore`.
   - Bans arbitrary Tailwind values (`[#...]`, `z-[n]`, `p-[n]`) and raw hex in `.tsx`.
   - Bans default exports, except in pages and config files.
   - Requires `alt` on images.
   - Prettier plus the Tailwind class-sorting plugin.
   - Extend `.gitignore` with `*.JPG`, `*.jpeg` and `*.png` over 500KB, as the PRD specifies.
5. **Router.** All 16 routes from the PRD table, including `/leadership/:year`, `/events/:slug` and `/news/:slug`. Each is a lazy-loaded `pages/*` component rendering a placeholder with one `h1` inside a `<main>`. `/leadership` and `/leadership/:year` share one component. `*` renders a minimal 404. No shell, no transitions, no content.
6. **Folders.** Exactly the PRD tree, each with a `.gitkeep`: `assets`, `components/{ui,layout,motion,sections}`, `data`, `hooks`, `lib/{content,utils}`, `pages`, `styles`, `types`.
7. **Fonts.** Self-hosted WOFF2 subset to Latin, `font-display: swap`. Fallbacks use `size-adjust` and `ascent-override` metrics so swapping causes no layout shift. Preload the display face only. Check CLS in a production build.
8. **Verify.** Run `typecheck`, `lint` and `build`. Load every route in a headless browser at 360, 768 and 1440px with no console errors. Confirm the tokens resolve in the built CSS. Then stop and report.

### Decisions needed from Al-Farhan

**1. `paper` is defined two ways.**
- The PRD and CLAUDE.md say `paper` is `#FFFFFF`.
- The starter prompt says `paper` is `#FAF7F5`, with a separate `white`.
- Recommended: keep `paper` = `#FFFFFF` and name the warm off-white `bone`.
- Alternative: follow the starter prompt and rename the PRD's `paper`.

Answer: _ *Go with recommended*

**2. Tailwind version.**
- The PRD says "tailwind.config", but Tailwind v4 defines tokens in CSS (`@theme`).
- Recommended: v4. It is current and tokens still live in one file. The deviation will be logged.
- Alternative: v3.4 with a TS config, which can import the motion tokens directly, so no duplication.

Answer: _ *v4*

**3. Type families.**
- The starter prompt's mapping is unconfirmed. The Conduit file references nine or more families (Archivo, Space Grotesk, IBM Plex Sans, IBM Plex Mono, Source Serif 4, JetBrains Mono, Work Sans, Bricolage Grotesque, DM Mono), so it looks like a type exploration.
- The PRD allows two families plus one mono.
- Which display face did you choose: Archivo or Space Grotesk?
- Assumed unless you say otherwise: IBM Plex Sans for body, IBM Plex Mono for mono.

Answer: _ Pick the two families and one Mono

**4. Dependencies (each needs your approval).** No motion libraries; GSAP, Motion and Lenis wait for Phase 3.
- Runtime: `react`, `react-dom`, `react-router-dom`, `clsx`, `tailwind-merge` (for the `cn` util).
- Build and types: `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss` with `@tailwindcss/vite`, `@types/react*`.
- Lint and format: `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `prettier`, `prettier-plugin-tailwindcss`.
- Fonts: `@fontsource` WOFF2 files copied into `src/assets/fonts`, then the packages removed so there is no runtime dependency. Alternative: you supply the WOFF2 files.

Answer: _ All have been approved, but I want you to use JavaScript rather than TypeScript. And yes, we shall use GSAP and Motion in our website build.

---

## 2026-10-13 — Phase overview and sources

Status: **reference** (no decision needed)

None of the phases below were invented by Claude. They come from your documents:
- **Scope and exit criteria per phase:** `docs/PRD.md`, section "Build Phases & Milestones".
- **Order, and the two risky phases (3 and 6):** `starterprompt.md`, section "Continuing in later sessions".
- **What is Claude's own:** only the task breakdown inside each phase plan (for example the eight Phase 0 steps above). Those live in this file.

| Phase | Name |
| --- | --- |
| D | Design (done outside the build, in Claude Design) |
| 0 | Foundations |
| 1 | Assets |
| 2 | Design system |
| 3 | Motion foundation (high risk) |
| 4 | Shell |
| 5 | Data layer |
| 6 | Hero sequence (high risk) |
| 7 | Core pages |
| 8 | Supporting pages |
| 9 | Story, News, Shop |
| 10 | Hardening and launch |

Inconsistencies found in the PRD, for you to be aware of:
- The PRD text says "Eight phases", but the table lists D plus phases 0 to 10.
- The PRD's Git section gives the branch example `phase/5-core-pages`, but Core pages is phase 7 in the table. `CLAUDE.md` uses `phase/7-core-pages`, which matches the table.

---

## 2026-10-13 — Phase 0: answers recorded, three follow-ups

Status: **awaiting answers** (build has not started)

### Answers recorded from the entry above

1. `paper` stays `#FFFFFF`; the warm off-white is named `bone` (`#FAF7F5`).
2. Tailwind v4, CSS-first tokens. Deviation from the PRD's "tailwind.config" will be logged.
3. Type families, picked by Claude as delegated:
   - Display: **Archivo**. The PRD wants real weight at 700 to 900 for the seal-like display type, and Archivo is variable up to 900. Space Grotesk stops at 700.
   - Body: **IBM Plex Sans**.
   - Mono: **IBM Plex Mono**.
   - That is two families plus one mono, within the PRD limit. Confirm or swap.
4. All listed dependencies approved.

### Follow-ups needed

**A. JavaScript instead of TypeScript conflicts with the contract.**
- The PRD says "TypeScript (strict)". CLAUDE.md hard rule 2 says "No `any`. TypeScript is strict." The definition of done requires `typecheck` to pass. The PRD data layer relies on typed content records.
- Recommended: write `.js` and `.jsx` files, with JSDoc types and `checkJs` on, so `npm run typecheck` (`tsc --noEmit`) still works as a gate. `typescript` stays as a dev-only dependency, with no TS source files. I will then update CLAUDE.md and log the deviation.
- Alternative: plain JavaScript with no type checking. I would drop the `typecheck` script and the "no `any`" rule, and rewrite those lines in CLAUDE.md. The data model then has no compile-time protection.
- Also the original option: keep TypeScript as the PRD says.

Answer: _use Typescript

**B. GSAP and Motion: install now, or in Phase 3?**
- Phase 0 scope in starterprompt.md says no motion. Installing them now means unused dependencies and an unused bundle until Phase 3.
- Recommended: install in Phase 3 (`gsap`, `@gsap/react`, `motion`, `lenis`). Phase 0 only defines the motion tokens.
- Alternative: install them now in Phase 0.

Answer: _Phase 3

**C. The "Phase overview and sources" entry came back.**
- I removed it at your request, but it is in PLAN.md again (probably an editor save). I left it alone, since you may have restored it on purpose.
- Say whether it stays or goes.

Answer: _stays

---

## 2026-10-13 — Phase 0: Foundations, result and decisions

Status: **built and verified; awaiting answers** (branch `phase/0-foundations`, 6 commits, not merged)

### Exit criteria

| Criterion | Result |
| --- | --- |
| `npm run typecheck` | Pass, strict, no `any` |
| `npm run lint` (`--max-warnings 0`) | Pass. Probe files confirmed the rules fire on `any`, raw hex, `p-[13px]`, `z-50`, default exports and missing `alt`. |
| `npm run build` | Pass. Initial JS 83KB gzipped (budget 180KB). CSS 3.6KB gzipped. |
| Every route renders | Pass. 17 URLs (all 16 routes, plus `/leadership/2026`, `/events/x`, `/news/x`, `/leadership/`) at 360, 768 and 1440px, on the production build in Edge: one `h1`, one `main`, no horizontal overflow, no console errors, no failed requests. |
| Tokens resolve in Tailwind | Pass. 24 utilities across every colour, duration, easing, font and layer token compile; motion variables present. `npm run check:tokens` (part of `build`) fails if CSS and TS motion values drift. |
| Fonts load without shift | Pass on Windows Edge: CLS 0.0000 on all 51 loads. Display face preloaded (Vite rewrote the link to the hashed file). |

Fixed on the way: `/news` overflowed at 360px because "Announcements" was wider than the viewport at the heading size.

### What was not verified

- Keyboard focus and reduced motion: no interactive elements or motion exist yet. The focus style is in place; the checks belong to Phase 2 and Phase 3.
- Lighthouse was not run. There is nothing of substance to score yet.
- Fonts on a real Android phone. The fallback fonts are metric-matched to Arial and Courier New, which Android does not ship, so the zero-shift result may not hold there. The Plex Sans fallback was not exercised at all, because no placeholder body text uses it.

### Deviations from the PRD and CLAUDE.md

1. **Tailwind v4, tokens in CSS** (`src/styles/tokens.css`) instead of `tailwind.config`. Approved.
2. **No named spacing scale.** The plan promised one, but the design step supplied no spacing values and inventing them is off-limits. Tailwind's default scale stays; arbitrary values are banned by lint. A named scale should come from Phase 2.
3. **ESLint 9, not 10.** `eslint-plugin-jsx-a11y` does not support ESLint 10 yet.
4. **Two dev dependencies not on your list:** `@eslint/js` and `globals`. Both are lint tooling, with no effect on the bundle.
5. **Favicon is a placeholder** (`data:,`) and the page title is static, until Phase 1 and Phase 10.
6. **Fonts:** Archivo (display), IBM Plex Sans (body), IBM Plex Mono (mono), as recorded above. Plex Sans variable tops out at weight 700.

### Contrast findings (WCAG AA needs 4.5:1 for body text)

- `ember` on paper 3.68, on bone 3.45. **Fails for body text on light surfaces.**
- White on `ember` 3.68. Passes only for large text (24px, or 18.66px bold).
- `stone-500` on paper 3.81. **Fails for body text on light surfaces.**
- `rust-600` on `obsidian` 2.20. **Fails**, including as a focus ring on dark sections.
- Passing: `rust-700` on paper 11.65, white on `rust-700` 11.65, white on `rust-600` 8.92, `ember` on `obsidian` 5.32, black on `ember` 5.70, `graphite` on paper 4.95.

### PRD conflicts found

- Registering ScrollTrigger plugins: the performance section says "per-route rather than globally"; CLAUDE.md says "once, in `src/lib/gsap.ts`".
- GSAP cleanup: the conventions say `useLayoutEffect` with `gsap.context()`; the implementation patterns and CLAUDE.md say `useGSAP()`. `useGSAP()` wraps the former, so these are compatible.

### Decisions needed from Al-Farhan

**1. `FETSA Conduit - Standalone.html` (2MB) is still untracked.**
- Recommended: add it to `.gitignore` and keep it local. The tokens are already extracted into the repo, and it is large and minified.
- Alternative: commit it under `docs/`.

Answer: _ *Commit it under docs/*

**2. Colour rules from the contrast findings.**
- Recommended: `ember` is never used for body text on light surfaces; buttons on `ember` use black or `obsidian` text, not white; `stone-500` is limited to large or decorative text on light surfaces; focus rings on dark sections use `ember`. I will write these into CLAUDE.md.
- Alternative: you pick different treatments, or want to adjust the colours.

Answer: _ *Do your recommendation*

**3. GSAP plugin registration (needed before Phase 3).**
- Recommended: one `src/lib/gsap.ts` that exports a registration function per plugin, so each route chunk registers only what it uses. This satisfies both documents.
- Alternative: register everything once, globally, as CLAUDE.md says, and accept a heavier initial bundle.

Answer: _ *Recommended*

**4. Merging.**
- Recommended: merge `phase/0-foundations` into `main` now (fast-forward) so Phase 1 branches from it.
- Alternative: leave it unmerged until you have reviewed it.

Answer: _ *Merge now*

---

## 2026-10-13 — Phase 0 follow-up: fixes, tooling and standing orders

Status: **done, with two questions open**

### Your answers, applied

1. **Conduit file** committed under `docs/` (`docs/FETSA Conduit - Standalone.html`). `CLAUDE.md` now points there and warns not to read it whole.
2. **Colour rules** written into `CLAUDE.md` (Brand tokens) and recorded in `docs/PRD.md` (Palette, "Decisions recorded").
3. **GSAP registration:** `src/lib/gsap.ts` exports one registration function per plugin; each route calls only what it uses. Written into both documents.
4. **Merge:** `phase/0-foundations` merged into `main` (fast-forward), so Phase 1 branches from it.

### What the "bullshit" page was

The dev server was fine. The page was the Phase 0 placeholder exactly as built: a white screen, a stray route path and one heading, with no way to reach any other route. It read as broken. The placeholder is now a dark, branded scaffold page with a plain status line, a data-driven index of all 12 linkable routes (current page marked), and the affiliation line. It uses tokens only and invents no FETSA facts. The design went through `impeccable` (`polish`), whose detector reported nothing. Checked in Chromium at 360, 768 and 1440px, and by keyboard.

Defects found and fixed during that pass: a muddy pink gradient (a translucent colour composited over the white body), mid-word wrapping of "Announcements" at 360px, and a debug-looking `* no-such-page` line on the 404.

### New tooling

- **Playwright with Chromium** (dev dependency, approved by you). `npm run shot -- /about --widths 360,1440` saves screenshots to `.shots/` and reports console errors. `--tab N` checks focus rings, `--reduced` emulates reduced motion.
- **`npm run verify`** runs lint, build, and loads every route from `src/data/routes.ts` at 360, 768 and 1440px on the production build: one `h1`, one `main`, no overflow, no console noise, no failed requests, layout shift 0. 51 of 51 checks pass.
- **No AI attribution, enforced three ways:** `.claude/settings.json` turns Claude Code's attribution off; `.githooks/commit-msg` strips trailers; `.githooks/pre-push` blocks any push containing one. `npm install` activates the hooks. The seven earlier commits carried `Co-Authored-By` lines, so I rewrote their messages. Nothing had been pushed (the GitHub remote is empty), so no published history changed. The hashes of those commits changed. Rule added to `CLAUDE.md` (Git) and the PRD.
- **Skills as standing orders** added to `CLAUDE.md` ("Skills") and the PRD ("Using superpowers and impeccable").

### Superpowers is not installed in this environment

`impeccable` is installed and used. The superpowers skills are not in this session's skill list, so I cannot invoke them. `CLAUDE.md` and the PRD now say that when they are missing I must say so at the start of the phase and follow the PRD's written procedure by hand. To install them, run these in an interactive Claude Code session (taken from the superpowers README; check it if they fail): `/plugin marketplace add obra/superpowers-marketplace`, then `/plugin install superpowers@superpowers-marketplace`.

### Decisions needed from Al-Farhan

**1. Update impeccable.** The installed skill is v4.1.3 and v4.3.1 is available.
- Recommended: yes, between sessions. It runs `npx impeccable update`, which rewrites the skill files, so I will not run it mid-session.
- Alternative: stay on v4.1.3.

Answer: _

**2. Run `/impeccable init` before Phase 2.**
- It writes a `PRODUCT.md` (audience, tone, anti-references) that impeccable then reads on every design decision, and `document` can later derive a `DESIGN.md` from the shipped tokens. Without it, impeccable falls back to reading the code, as it did today.
- Recommended: yes, at the start of Phase 2 (design system), with the PRD as the source for most answers.
- Alternative: skip; rely on the PRD.

Answer: _
