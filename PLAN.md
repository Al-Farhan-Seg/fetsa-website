# PLAN.md — Plans and decisions

Live file: what is open, what is carried forward, and what comes next. Append new plans and decisions at the bottom as dated entries with a status line, each decision as a numbered question with a recommendation, the alternative and an empty `Answer: _` line. Resolved decisions are pruned when Al-Farhan asks for a cleanup; their outcomes live in `CLAUDE.md`, `docs/PRD.md` and the git history.

Last cleanup: 2026-10-17. The plans, decisions and results of Phases 0 to 4 now live in ARCHIVED_PHASE_PLANS.md (human history; agents do not read it).

---

## Status — 2026-10-17

Phases 0 to 4 are merged into `main`. JS budget now: entry 108.2KB gzip, first visit to any route 157.8KB (404: 158.5KB) against the 180KB target, so about 21KB of headroom for Phases 5 to 10. `npm run verify` covers lint, build with the token, contrast and image gates, the bundle gate, 54 route checks at 360, 768 and 1440px, the style guide checks, the motion leak checks and the shell checks.

| Phase | Name | State |
| --- | --- | --- |
| D | Design | Done outside the build (Claude Design, CONDUIT) |
| 0 | Foundations | **Done**, merged |
| 1 | Assets | **Done**, merged. 19 photos shipped (14 on the site, 5 for Our Story), logo traced and approved, favicon set in |
| 2 | Design system | **Done**, merged. Tokens, 20 components, dev-only `/styleguide`, `check:contrast`, `verify:styleguide`. Photo overlays (none, scrim, duotone) all kept; the choice is made per layout in Phase 7 |
| 3 | Motion foundation (high risk) | **Done**, merged into `main` (9a9403f) |
| 4 | Shell | **Done**, merged |
| 5 | Data layer | **Next**, in a fresh session (prompt in Next) |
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
| **Replace the placeholder contacts and footer lines** (`src/data/contacts.ts`, `src/data/site.ts`: made-up handles, an `.example` mailbox, credit and copyright lines). `npm run check:placeholders` fails until every `placeholder: true` is real. | You, before launch (Phase 10 checklist) |
| Real pages start with `<Section underHeader>` (or `pt-header`) so the fixed header does not cover them; header over a `paper` or `bone` first section is untested until then | Phase 7 |
| Menu circle memory and `lg` backdrop blur on a low-end Android (frame times are fine headless) | Phase 10 |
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

**Phase 5, Data layer.** Scope (PRD): content types, `src/data` modules seeded with real content, `lib/content` access functions. Exit: types compile strict; every P0 page can read its data; adding a cabinet year requires no code change.

Carry into Phase 5: most real content does not exist yet (cabinet names and portraits, statistics, events, FOSA to FETSA dates; see the PRD's "Content that does not exist yet" and PRODUCT.md "Evidence on Hand"), so seed only facts that are real and ship the rest as designed empty states; never invent. `src/data/contacts.ts` and `src/data/site.ts` are placeholders by Al-Farhan's request (`npm run check:placeholders`). Changing the data model shape needs a decision (CLAUDE.md), and the types behind `src/data/routes.ts`, `navigation.ts`, `contacts.ts` and `site.ts` already exist.

### Start prompt for the Phase 5 session

Open a new Claude Code session in this folder and paste:

```
Read CLAUDE.md, PLAN.md (Status, Open items and Next), PRODUCT.md and docs/PRD.md ("Content Model & Data Layer", "Technical Architecture & Conventions", the Page Specifications for the P0 pages, and "Content that does not exist yet" under Risks). We are on Phase 5: Data layer. Phases 0 to 4 are done; Phase 4 is on phase/4-shell and may or may not be merged into main yet, so check and tell me.

Say at the start whether superpowers and impeccable are loaded; if superpowers is not, follow the PRD's written procedure by hand and tell me.

Cut `phase/5-data-layer` from an up-to-date main (if Phase 4 is not merged, stop and ask me first). Plan first and do not build: use superpowers brainstorming for the content types and the cabinet-year model, and write the plan into PLAN.md as a dated entry with each decision as a numbered question (recommendation, alternative, empty `Answer: _` line), and keep it short. Show me the plan and wait for my answers before building. Do not run npm run check:pillars work unless a decision depends on the pillars; if one does, say so. Seed only real content: where none exists, ship a designed empty state and list what I need to provide. When the phase closes, run npm run verify, push the branch, record the results in PLAN.md, and give me the start prompt for Phase 6. Do not start Phase 6 in this session.
```

---

## 2026-11-07 — Phase 5 plan: data layer

Status: awaiting answers. Branch `phase/5-data-layer` cut from `main` (Phase 4 confirmed merged, `3bd32e6`). Superpowers and impeccable are loaded; brainstorming run before this plan. `PILLARS.md` still reads `Status: NOT PROVIDED` — decision 5 below touches it, flagged as instructed; no other pillar work is in scope and `check:pillars` was not run.

Scope: the 9 core types from the PRD's "Content Model & Data Layer" section, a `src/lib/content/<entity>.ts` access function per type (same seam as the existing `photos.ts`/`routes.ts`), and real content seeded only where it exists today. Everything else ships as a typed, empty data array plus a designed empty state, so a page never breaks and never invents a fact.

1. **Build all 9 types now, or only what the P0 pages need?** All 9 (`CabinetYear`, `Officer`, `Pillar`, `EventItem`, `NewsItem`, `Club`, `ResourceItem`, `GalleryItem`, `Product`) match the PRD's Phase 5 scope line and are cheap to define even with zero seeded rows; later phases then only add data and JSX, never a type change.
   Alternative: define only Home/About/Leadership/Events/Contact's types now and add the rest in Phases 8–9 as each page is built.
   Answer: _

2. **Leadership with zero cabinet years.** No officer names, roles or portraits exist yet (confirmed gap). `/leadership` renders the PRD's branded "no records for this year, here's how to contribute" state; there is no year selector and no hardcoded "current year" constant anywhere — the selector and the default route both derive from whatever years exist in `cabinets.ts` (none, today).
   Alternative: hide the Leadership nav link until the first year lands — rejected, the empty state is explicitly specified in the PRD as the fallback and losing the link loses the "institutional memory" signal that the page exists.
   Answer: _

3. **Officer ordering.** `rank` is a small integer set per officer in the data (executive roles first, low numbers; the rest ascending), not a fixed enum of role titles, since cabinet composition isn't confirmed to repeat year to year.
   Alternative: a closed enum of role names (President, VP, …) — rejected, it would need a code change the day a role is renamed or dropped, which fails the "cabinet year = data edit only" test.
   Answer: _

4. **ICT Fest 2025 as the one real seeded event.** The 19 existing photos are all from one confirmed event: ICT Fest, 2025-04-12. I'd like to seed it as the first real `EventItem` (past, with its gallery), but the PRD's `EventItem` also wants a venue, a category and a summary, and none of those are confirmed anywhere in the repo or docs. Recommendation: seed title, date and photos only; leave venue/category/summary blank in a way the UI can render honestly (e.g. omit the optional fields) rather than guess.
   Alternative: wait and seed no events at all until you supply the full record — rejected, since the date and photos are already real and withholding them gains nothing.
   **What I need from you:** the venue, a one-line category (e.g. "Flagship" / "Tech"), and a 1–2 sentence summary for ICT Fest 2025.
   Answer: _

5. **Pillars stay out of seeded content.** `PILLARS.md` is still `NOT PROVIDED`. The `Pillar` type is defined (per decision 1) but `pillars.ts` ships with zero entries; Home's "What FETSA does" and About's pillar blocks are Phase 7 work and stay gated on `check:pillars` exactly as `CLAUDE.md` already requires. This only confirms Phase 5 doesn't jump ahead of that gate — no pillar content decision is being made here.
   Answer: _

6. **News, Clubs, Resources, Gallery, Shop get zero seeded rows, not an invented sample.** The PRD's News section says to ship "a stub with layout and one seed post if content isn't ready," but any seed post text would be fabricated. Recommendation: deviate — ship the type and an empty-state design for all five, no invented rows; real content is seeded in the phase that builds each page (8/9).
   Alternative: write one clearly-fake-sounding placeholder post ("More news soon") — rejected, PRODUCT.md principle 3 forbids inventing content even as a placeholder once it's typed as a `NewsItem`.
   Answer: _

### Next

Once answered: seed `src/data/` per the decisions above, add the matching `src/lib/content/*` functions, confirm strict types compile and every P0 page's data need is met, then close the phase with `npm run verify`, push the branch, record results here, and hand over the Phase 6 start prompt.
