# PLAN.md — Plans and decisions

Live file: what is open, what is carried forward, and what comes next. Append new plans and decisions at the bottom as dated entries with a status line, each decision as a numbered question with a recommendation, the alternative and an empty `Answer: _` line. Resolved decisions are pruned when Al-Farhan asks for a cleanup; their outcomes live in `CLAUDE.md`, `docs/PRD.md` and the git history.

---

## Status — 2026-10-13

**Phase 0 (Foundations) is done and merged into `main`. Nothing is pushed** (the GitHub remote is empty). `npm run verify` passes: lint, typecheck, build, and 51 of 51 route checks at 360, 768 and 1440px, with zero layout shift. Total JS is about 93KB gzipped against the 180KB budget.

| Phase | Name | State |
| --- | --- | --- |
| D | Design | Done outside the build (Claude Design, CONDUIT) |
| 0 | Foundations | **Done** |
| 1 | Assets | Next |
| 2 | Design system | |
| 3 | Motion foundation (high risk) | |
| 4 | Shell | |
| 5 | Data layer | |
| 6 | Hero sequence (high risk) | |
| 7 | Core pages | |
| 8 | Supporting pages | |
| 9 | Story, News, Shop | |
| 10 | Hardening and launch | |

Phase scope and exit criteria: `docs/PRD.md`, "Build Phases & Milestones". Order and the two risky phases: `starterprompt.md`.

PRD inconsistencies still unresolved:
- The PRD text says "Eight phases", but its table lists D plus phases 0 to 10.
- The PRD's Git section gives the branch example `phase/5-core-pages`, but Core pages is phase 7. `CLAUDE.md` uses `phase/7-core-pages`.

---

## Carried forward from Phase 0

| Item | Owner |
| --- | --- |
| Named spacing scale. Phase 0 kept Tailwind's default scale because the design step gave no values; arbitrary values are banned by lint. | Phase 2 |
| Keyboard-focus and reduced-motion checks (no interactive elements or motion exist yet). | Phase 2, Phase 3 |
| Fonts on a real mid-range Android phone. Fallbacks are matched to Arial and Courier New, which Android does not ship, so zero layout shift is proven on Windows only. The Plex Sans fallback has not been exercised. | Phase 1, Phase 10 |
| Favicon is a placeholder (`data:,`); the page title is static. | Phase 1, Phase 10 |
| `PlaceholderPage`, `src/data/scaffold.ts` and `src/lib/content/scaffold.ts` are scaffolding. Delete them when the last real page lands. | Phase 7 to 9 |
| ESLint is pinned to v9 because `eslint-plugin-jsx-a11y` does not support v10. Revisit when it does. | Any |
| Lighthouse has not been run; there was nothing to score. | Phase 7 |

---

## Next session

1. **Update impeccable.** The installed skill is v4.1.3; v4.3.1 exists. The update failed this session on a DNS error, so retry `npx impeccable update` from a working connection, and do it before any design work. Approved.
2. **Install superpowers** (your action, interactive session): `/plugin marketplace add obra/superpowers-marketplace`, then `/plugin install superpowers@superpowers-marketplace`. Until it is installed, Claude says so at the start of each phase and follows the PRD's written steps by hand.
3. **Phase 1 — Assets.** Claude writes the plan and shows it before building. Fonts are already self-hosted, so the scope is image triage and WebP conversion, plus the logo SVG variants. See the open decision below.
4. **Start of Phase 2:** run `/impeccable init` to capture `PRODUCT.md`, with the PRD as the source for most answers. Approved.

---

## Open decisions

### Phase 1 prerequisites

**1. Where is the legacy photo folder?** The PRD describes `FOSSA_WEB/images` (58 files, 518MB, DSLR originals). Photos are triaged before conversion, and anything with unclear consent stays out of the repo.
- Needed: the folder path on this machine.

Answer: _ *"C:\Users\ASUS ROG\Desktop\FOSSA_WEB"*

**2. Is a vector logo available?** The PRD marks the SVG seal, white knockout and horizontal lockup as blocking for Phase 1. Only the raster `fetsa-logo.jpg` exists in the repo.
- Recommended: Claude vectorises the seal as a first pass for your review. The PRD says the seal must not be redrawn or recoloured, so this needs your approval of the result.
- Alternative: you supply the vector files.

Answer: _ *REcommended*
