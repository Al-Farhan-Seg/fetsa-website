# PLAN.md — Plans and decisions

Live file: what is open, what is carried forward, and what comes next. Append new plans and decisions at the bottom as dated entries with a status line, each decision as a numbered question with a recommendation, the alternative and an empty `Answer: _` line. Resolved decisions are pruned when Al-Farhan asks for a cleanup; their outcomes live in `CLAUDE.md`, `docs/PRD.md` and the git history.

Last cleanup: 2026-10-17 (Phases 0 and 1 and their resolved decisions removed).

---

## Status — 2026-10-17

`main` and `origin/main` are at `28b1b01`, with Phases 0 and 1 merged. Phase 2 is on `phase/2-design-system` (pushed). Verification at the Phase 1 merge: lint, typecheck, build and 51 of 51 route checks at 360, 768 and 1440px, zero layout shift, JS 83KB gzipped against the 180KB budget.

| Phase | Name | State |
| --- | --- | --- |
| D | Design | Done outside the build (Claude Design, CONDUIT) |
| 0 | Foundations | **Done**, merged |
| 1 | Assets | **Done**, merged. 19 photos shipped (14 on the site, 5 for Our Story), logo traced and approved, favicon set in. Triage confirmed 2026-10-17. |
| 2 | Design system | **Plan approved, building** (below) |
| 3 | Motion foundation (high risk) | |
| 4 | Shell | |
| 5 | Data layer | |
| 6 | Hero sequence (high risk) | |
| 7 | Core pages | |
| 8 | Supporting pages | |
| 9 | Story, News, Shop | |
| 10 | Hardening and launch | |

Scope and exit criteria per phase: `docs/PRD.md`, "Build Phases & Milestones".

PRD inconsistencies still unresolved:
- The PRD text says "Eight phases", but its table lists D plus phases 0 to 10.
- The PRD's Git section gives the branch example `phase/5-core-pages`, but Core pages is phase 7. `CLAUDE.md` uses `phase/7-core-pages`.

---

## Open items and carried forward

| Item | Owner |
| --- | --- |
| **Delete the 12 empty photo files** in `FOSSA_WEB\images` (`DSC_1913`, `1937`, `1974`, `1976`, `1979`, `1985`, `1990`, `1991`, `1992`, `2031`, `2059`, `2060`; all 0 bytes). You asked for this; the shell's permission check blocked the delete, so it is not done. Either allow it and I run it, or delete them yourself. | You |
| **Pillar list in FETSA's own words.** The PRD's working list is representation, welfare, academics, events, mentorship, industry links. The Home pillars sequence, About and the pillar accents depend on it. | You, before Phase 7 |
| Pillar accent set (palette decision) | Phase 7 |
| Final photo treatment per layout (the `Photo` overlay options are shown in the styleguide first) | Phase 7 |
| Designed no-photo states for Freshers' Gala and FETSA Dinner (the `NoPhoto` tile is built in Phase 2) | Phase 7 to 9 |
| Header lockup weight (about 18KB gzipped); consider the lighter mark at small header sizes | Phase 4 |
| Fonts on a real mid-range Android phone. Fallbacks are matched to Arial and Courier New, which Android does not ship, so zero layout shift is proven on Windows only. | Phase 10 |
| Real-device checks of touch targets and 60fps | Phase 3, Phase 10 |
| Photo `consent` lives in the manifest; the removal route is the contact-page email | Phase 8 |
| Replace the traced logo if the original vector turns up (`src/assets/logo/`, then `npm run icons`) | Any |
| `PlaceholderPage`, `src/data/scaffold.ts` and `src/lib/content/scaffold.ts` are scaffolding. Delete them when the last real page lands. | Phase 7 to 9 |
| ESLint is pinned to v9 because `eslint-plugin-jsx-a11y` does not support v10. Revisit when it does. | Any |
| Lighthouse has not been run; there is nothing to score yet | Phase 7 |
| A newer impeccable (v4.6.0; installed 4.5.2) exists. Say so if you want `npx impeccable update`. | You |

---

## Phase 2 — Design system — 2026-10-17

**Status: approved, building.** Branch `phase/2-design-system`. Task 2.0 (`PRODUCT.md`, `.impeccable/config.json`) and 2.1 (this plan) are committed.

PRD scope: type scale, colour tokens, buttons, cards, form controls, section shells. Exit: a dev-only `/styleguide` renders every primitive in light and dark, keyboard-navigable. `/styleguide` is named by that criterion, so it is not a route-table addition; it is absent from the production build and the sitemap.

### Decisions (all answered "Recommended")

| # | Decision | Outcome |
| --- | --- | --- |
| 1 | Light and dark | Surface-based. A section declares `paper`, `bone`, `rust` or `obsidian` and everything inside adapts. No OS dark mode, no theme toggle in v1. |
| 2 | `lucide-react` | Add it, named imports only; the bundle change is reported. |
| 3 | `@axe-core/playwright` | Add as a devDependency for the styleguide accessibility pass. |
| 4 | Spacing | Keep Tailwind's 4px scale and add semantic tokens on top: section padding, gutter, block gaps. |
| 5 | Domain cards | Phase 2 ships the base `Card` shell and two layouts with marked sample data. Officer, event, pillar, club and product cards are built in their page phases. |
| 6 | Pillar accents | Not now. `Section` takes an accent prop mapped only to existing tokens (`ember`, `rust-600`, `bone`). |
| 7 | Photo treatment | `Photo` gets a CSS-only overlay prop (none, rust scrim, rust duotone); the styleguide shows all three on a real ICT Fest photo. Nothing is baked into files. |

### Direction

Flat and hairline-drawn; depth comes from surface changes, not shadows. Pill buttons and circular badges echo the seal. Mono caps for labels and years, large tight Archivo for display. Avoid (PRD): boxed three-column card rows, corporate look, bare link lists, grey silhouette avatars, decorative shadows, cogs and blueprints. Binding: WCAG 2.2 AA, 44px targets for primary actions (24px minimum otherwise), every colour a token, no arbitrary values, styleguide lists read from `src/data`, sample content marked as sample and stating no fact about FETSA.

### Scope

- **Tokens** in `tokens.css`: type scale (`display`, `h1`, `h2`, `h3`, `lead`, `body`, `small`, `label`), rhythm, radii (`pill`, `circle`, small), one floating-layer shadow, four surfaces, and a global `prefers-reduced-motion` rule. Base styles have no reduced-motion rule today.
- **`components/ui`:** `Button`, `ButtonLink`, `Tag`, `YearChip`, `TextLink`, `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Card`, `Photo`, `NoPhoto`, `EmptyState`, `Divider`, `Stamp`, `Skeleton`.
- **`components/layout`:** `Container`, `Section`, `SectionHeader`.
- **Tooling:** dev-only `/styleguide`; `npm run check:contrast` (dependency-free, inside `build`, 4.5:1 for text, 3:1 for large text and UI borders); a Playwright focus traversal plus axe pass.

### Tasks (one commit each, pushed at the end of each task)

| # | Task | State |
| --- | --- | --- |
| 2.0 | `PRODUCT.md`, impeccable build-path config | done |
| 2.1 | This plan | done |
| 2.2 | Type, rhythm, radius, surface and reduced-motion tokens; `check:contrast` | next |
| 2.3 | `Button`, `ButtonLink`, `Tag`, `YearChip`, `TextLink` | |
| 2.4 | Form controls | |
| 2.5 | `Container`, `Section`, `SectionHeader`, `Divider`, `Stamp`, `EmptyState`, `Skeleton` | |
| 2.6 | `Card`, `Photo`, `NoPhoto` | |
| 2.7 | `/styleguide` route, sample data in `src/data`, forced-state demos | |
| 2.8 | Close: impeccable `critique` and `audit`, detector once, focus and axe pass, `npm run verify`, screenshots at 360, 768 and 1440px on every surface and under reduced motion | |

### Exit criteria

| Criterion | Check |
| --- | --- |
| Every primitive renders in light and dark | Screenshots at 360, 768 and 1440px on all four surfaces, viewed |
| Keyboard-navigable | Playwright tab traversal: every control reachable, visible ring on each, no trap |
| Contrast | `check:contrast` in `build`, plus axe |
| Reduced motion | Screenshots and a Playwright run with `reducedMotion: reduce`; no transform transitions |
| Budgets | `npm run verify` passes; production JS under 180KB gzipped; no new image; lint and typecheck clean |
| Not in production | `dist` has no styleguide code; `/styleguide` renders the 404 page |

---

## Next

1. Finish Phase 2 (tasks 2.2 to 2.8), then merge on your go-ahead after `npm run verify`.
2. Phase 3, Motion foundation (high risk): Lenis, GSAP and the wrapper library, proven at 60fps on a real mid-range Android before it is trusted.
3. Before Phase 7: confirm the pillar list.
