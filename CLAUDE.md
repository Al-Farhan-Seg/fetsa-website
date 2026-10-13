# CLAUDE.md — FETSA Website

The website of the Faculty of Engineering and Technology Students Association (FETSA), Islamic University in Uganda. A motion-led Vite + React + Tailwind build.

**`docs/PRD.md` is the source of truth.** Read it before writing code. Where this file and the PRD disagree, the PRD wins. Where the PRD is silent, ask — do not invent.

## Commands

```bash
npm run dev          # dev server
npm run build        # production build
npm run preview      # preview the production build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
npm run images       # convert source photography to the WebP ladder
```

## Brand tokens — never guess a colour

| Token | Hex | Role |
| --- | --- | --- |
| `rust-700` | `#6B1D05` | Primary — headings, buttons, seal motifs |
| `rust-600` | `#882808` | Highlight, hover, gradient top |
| `rust-900` | `#601800` | Shadow, pressed, gradient bottom |
| `ink` | `#000000` | Body copy, line art |
| `paper` | `#FFFFFF` | Default surface |
| `graphite` | `#707070` | Secondary text, dividers |

Two extensions are defined by the design step, not invented mid-build: a warm dark surface and a warm off-white. Per-department accents derive from the rust family.

Typography families are decided in the design step. Poppins is retired — it belonged to the old FOSA site.

## Motion — the point of this site

- **GSAP + ScrollTrigger** owns scroll-linked motion: pinning, progress reveals, parallax, SplitText, DrawSVG, counters, horizontal sequences.
- **Motion** (formerly Framer Motion) owns state and presence: route transitions, layout animation, hover/tap, staggered mounts.
- **Lenis** is the single scroll authority; ScrollTrigger syncs to it. Nothing else listens to raw scroll.
- Never animate one element with both libraries.
- Always use `useGSAP()` from `@gsap/react` — it scopes and cleans up contexts. Leaked ScrollTriggers across route changes are a bug, not a quirk.
- Register GSAP plugins once, in `src/lib/gsap.ts`.
- Call `ScrollTrigger.refresh()` after route transitions and after images/fonts settle.
- Page components compose wrappers from `components/motion/`; they never contain raw timeline code.
- Motion tokens (durations, easings, staggers, distances) live in the Tailwind theme and the motion config. No ad-hoc values.

## Hard rules

1. No raw hex, arbitrary spacing or magic z-index in components — everything resolves to a token.
2. No `any`. TypeScript is strict.
3. No image over 250KB (hero: 400KB). All shipped images are WebP with explicit `width`/`height` and `alt`.
4. Originals never enter the repo. Source DSLR files stay on local disk and are gitignored.
5. All lists read from `src/data` — never hardcode content in JSX.
6. Adding a cabinet year must require only a data edit. If code changes are needed, the implementation is wrong.
7. `prefers-reduced-motion` is honoured everywhere, and the reduced state must still look designed.
8. No new dependency without justification against the performance budget.
9. Animate `transform` and `opacity` only. One pinned sequence per page.
10. Never invent facts about FETSA — member counts, dates, achievements. Omit the section instead.

## Definition of done

A task is done when: typecheck passes with no `any`; lint passes with no warnings; the production build succeeds; it renders correctly at 360px, 768px and 1440px; keyboard navigation works with visible focus; reduced-motion produces a sensible result; there are no console errors; nothing was added outside the budget rules; and it matches the PRD — with any deviation written down.

## Git

Conventional commits (`feat:`, `fix:`, `refactor:`, `perf:`, `chore:`, `docs:`). One phase per branch (`phase/7-core-pages`), tasks as commits within it. PR descriptions state what changed, which exit criteria were verified, and Lighthouse numbers for touched routes.

Never commit: originals, `.env`, `node_modules`, `dist`, or any photo whose consent is unclear.

## Escalate, don't improvise

Adding a colour outside the palette, adding a route not in the PRD's route table, adding a dependency, changing the data model shape, or shipping placeholder statistics as though they were real — all require a decision from Al-Farhan.

## PLAN.md — plans and decisions

`PLAN.md` at the repo root holds every plan and every decision Claude needs from Al-Farhan. Whenever you present a plan or need a decision, write it there — not only in chat.

- **Always append to the bottom.** Never rewrite or delete earlier entries; the file is a history. Record outcomes or changed status as a new entry.
- Start each entry with a dated heading and a status line (`awaiting answers`, `approved`, `done`).
- Put each decision as a numbered question with a recommendation, the alternative, and an empty `Answer: _` line for Al-Farhan to fill in.
- Read the latest entries in `PLAN.md` at the start of a session, before acting.
