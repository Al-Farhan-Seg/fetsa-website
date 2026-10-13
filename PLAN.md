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
