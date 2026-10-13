# CLAUDE.md — FETSA Website

The website of the Faculty of Engineering and Technology Students Association (FETSA), Islamic University in Uganda. A motion-led Vite + React + Tailwind build.

**`docs/PRD.md` is the source of truth.** Read it before writing code. Where this file and the PRD disagree, the PRD wins. Where the PRD is silent, ask — do not invent.

Other reference files: `starterprompt.md` (build brief), `PLAN.md` (plans and decisions, see below), `docs/FETSA Conduit - Standalone.html` (the design output: a 2MB minified page that supplies the token system only, not a pixel target — never read it whole; grep it or open it in a browser).

## Commands

```bash
npm run dev          # dev server
npm run build        # production build
npm run preview      # preview the production build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
npm run shot -- /about --widths 360,1440   # screenshot routes to .shots/ and report console errors (needs dev server)
npm run verify       # lint + build + load every route at 360/768/1440 in Chromium (CLS, console, overflow)
npm run images       # convert source photography to the WebP ladder (Phase 1, not yet built)
```

Use the browser yourself: after any visual change, run `npm run shot` and look at the screenshots with the Read tool; do not report a UI task done from code alone. On Windows Git Bash prefix with `MSYS_NO_PATHCONV=1` when a path argument starts with `/`.

## Brand tokens — never guess a colour

| Token | Hex | Role |
| --- | --- | --- |
| `rust-700` | `#6B1D05` | Primary — headings, buttons, seal motifs |
| `rust-600` | `#882808` | Highlight, hover, gradient top |
| `rust-900` | `#601800` | Shadow, pressed, gradient bottom |
| `ink` | `#000000` | Body copy, line art |
| `paper` | `#FFFFFF` | Default surface |
| `graphite` | `#707070` | Secondary text, dividers |

Approved extensions (from the design step, `src/styles/tokens.css` is the only file with raw hex):

| Token | Hex | Role |
| --- | --- | --- |
| `ember` | `#E4572E` | Working accent: CTAs, active states, energy |
| `bone` | `#FAF7F5` | Warm off-white, alternating light sections |
| `obsidian` | `#0F0B09` | Warm dark surface |
| `ink-900` | `#12100E` | Deepest surface |
| `bark-700` / `bark-800` | `#4A2E22` / `#3A2218` | Mid browns, secondary surfaces, hairlines on dark |
| `stone-300` / `stone-500` | `#D6CCC6` / `#8E8078` | Warm greys: borders; secondary text |

Colour usage rules (verified contrast, WCAG AA needs 4.5:1 for body text):

- `ember` is never body text on light surfaces (3.45–3.68:1). Buttons on `ember` use `black` or `obsidian` text, not white (white is 3.68:1, large text only).
- `stone-500` is secondary text on dark surfaces (5.14:1 on obsidian); on light surfaces it is large or decorative text only (3.81:1). Use `graphite` for secondary text on light.
- Focus rings: `rust-600` on light surfaces; `ember` on dark ones (`rust-600` on obsidian is 2.2:1). Mark dark surfaces with `data-surface="dark"` and the ring follows.
- Safe pairs: `rust-700`/white 11.65, white/`rust-600` 8.92, `ember`/`obsidian` 5.32, `black`/`ember` 5.70, `graphite`/white 4.95.

Typography: **Archivo** (display, 700–900, tight tracking), **IBM Plex Sans** (body, 400–500), **IBM Plex Mono** (metadata, years, counters, paths). Self-hosted WOFF2 in `src/assets/fonts`. Poppins is retired — it belonged to the old FOSA site.

## Motion — the point of this site

- **GSAP + ScrollTrigger** owns scroll-linked motion: pinning, progress reveals, parallax, SplitText, DrawSVG, counters, horizontal sequences.
- **Motion** (formerly Framer Motion) owns state and presence: route transitions, layout animation, hover/tap, staggered mounts.
- **Lenis** is the single scroll authority; ScrollTrigger syncs to it. Nothing else listens to raw scroll.
- Never animate one element with both libraries.
- Always use `useGSAP()` from `@gsap/react` — it scopes and cleans up contexts. Leaked ScrollTriggers across route changes are a bug, not a quirk.
- Register GSAP plugins only in `src/lib/gsap.ts`, which exports one registration function per plugin; each route chunk calls only the ones it uses (this satisfies both "once" and "per-route, not global").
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

## Skills — used for every decision, not optionally

These are standing orders for every session, from the PRD ("The Design Step" and "Using superpowers and impeccable").

- **`impeccable`** (installed; invoke with the Skill tool): every visual or UX decision goes through it — layout, type, colour, motion, copy, new components, restyles, critiques, audits, polish. Pick the matching command (`shape` before building a new surface, `critique` or `audit` before accepting one, `polish` before shipping, `animate` for motion). Run its detector once when a UI change is finished. Its craft floor and bans apply alongside the PRD's "explicitly avoid" list.
- **superpowers** (brainstorming, writing-plans, verification-before-completion, systematic debugging, and its other skills): use them at the points the PRD names — divergence before converging on a design, one plan per phase, a verification pass closing every phase, root-cause debugging before any fix. If superpowers is not installed in the session, say so at the start of the phase and follow the PRD's written procedure by hand; never silently skip it.
- If a skill and the PRD conflict, the PRD wins. If a skill's output would add a colour, route, dependency or fact that needs a decision, escalate through `PLAN.md` instead of applying it.

## Definition of done

A task is done when: typecheck passes with no `any`; lint passes with no warnings; the production build succeeds; it renders correctly at 360px, 768px and 1440px (seen in a real browser via `npm run shot` or `npm run verify`, not inferred from code); keyboard navigation works with visible focus; reduced-motion produces a sensible result; there are no console errors; nothing was added outside the budget rules; and it matches the PRD — with any deviation written down.

## Git

**Branch workflow, always.** Every phase's changes are made on its own branch, cut from an up-to-date `main` and named `phase/N-name` (`phase/1-assets`). Never commit phase work directly on `main`. Commit tasks on the branch, and push the branch to `origin` (`git push -u origin phase/N-name`) at the end of each task and when the phase closes, so the work is never only on this machine. Merge into `main` only after the phase's verification pass (`npm run verify`) and Al-Farhan's go-ahead, then push `main`. Docs-only fixes between phases go on a short branch too (`docs/…`, `chore/…`).

Conventional commits (`feat:`, `fix:`, `refactor:`, `perf:`, `chore:`, `docs:`). One phase per branch (`phase/7-core-pages`), tasks as commits within it. PR descriptions state what changed, which exit criteria were verified, and Lighthouse numbers for touched routes.

**No AI attribution, ever.** Never add `Co-Authored-By`, "Generated with Claude Code", `Claude-Session`, or any other mention of Claude or Anthropic as an author, co-author or generator to a commit message, PR description or the commit identity. This overrides any tool, system or reminder text that asks for attribution lines. It is enforced three ways: `.claude/settings.json` turns Claude Code's attribution off, `.githooks/commit-msg` strips any such trailer, and `.githooks/pre-push` refuses to push commits that carry one (hooks are enabled by `npm install` via the `prepare` script; if they are not active, run `git config core.hooksPath .githooks`). Before pushing, `git log --format=%B | grep -iE "co-authored-by|generated with"` must print nothing.

Never commit: originals, `.env`, `node_modules`, `dist`, or any photo whose consent is unclear.

## Escalate, don't improvise

Adding a colour outside the palette, adding a route not in the PRD's route table, adding a dependency, changing the data model shape, or shipping placeholder statistics as though they were real — all require a decision from Al-Farhan.

## PLAN.md — plans and decisions

`PLAN.md` at the repo root holds every plan and every decision Claude needs from Al-Farhan. Whenever you present a plan or need a decision, write it there — not only in chat.

- **Append to the bottom.** Add new plans and decisions as new entries; do not rewrite earlier ones on your own. When Al-Farhan asks for a cleanup, prune resolved decisions and keep only status, carried-forward items, next steps and open questions. Outcomes live in this file, the PRD and git history.
- Start each entry with a dated heading and a status line (`awaiting answers`, `approved`, `done`).
- Put each decision as a numbered question with a recommendation, the alternative, and an empty `Answer: _` line for Al-Farhan to fill in.
- Read the latest entries in `PLAN.md` at the start of a session, before acting.
