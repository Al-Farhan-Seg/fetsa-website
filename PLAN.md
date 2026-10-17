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
