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
| 5 | Data layer | **Done**, merged into `main` |
| 6 | Hero sequence (high risk) | **Done** on `phase/6-hero-sequence`, pushed; merge waits for your go-ahead. Real-phone run pending (see Open items) |
| 7 | Core pages | **Next**, in a fresh session (prompt in Next). `check:pillars` passes (6 pillars, draft until the chairman confirms) |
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
| **Chairman verifies the whole build at once** (your note, 2026-11-07), including the six draft pillars in `PILLARS.md` / `src/data/pillars.ts` (proposed objectives, not verified activities), the proposed mission, vision and values kept in `PILLARS.md`, and the officer list in `officers.local`. Keep the pillar copy marked as a draft until then. | You and the chairman |
| **Delete the 12 empty photo files** in `FOSSA_WEB\images` (`DSC_1913`, `1937`, `1974`, `1976`, `1979`, `1985`, `1990`, `1991`, `1992`, `2031`, `2059`, `2060`; all 0 bytes). You asked for this; the shell's permission check blocked the delete, so it is not done. Either allow it and I run it, or delete them yourself. | You |
| Pillar accent set (palette decision, after the pillars are known) | Phase 7 |
| Final photo treatment per layout (the `Photo` overlay options are in the style guide) | Phase 7 |
| Designed no-photo states for Freshers' Gala and FETSA Dinner (the `NoPhoto` tile exists) | Phase 7 to 9 |
| **Replace the placeholder contacts and footer lines** (`src/data/contacts.ts`, `src/data/site.ts`: made-up handles, an `.example` mailbox, credit and copyright lines). `npm run check:placeholders` fails until every `placeholder: true` is real. | You, before launch (Phase 10 checklist) |
| Real pages start with `<Section underHeader>` (or `pt-header`) so the fixed header does not cover them; header over a `paper` or `bone` first section is untested until then | Phase 7 |
| Menu circle memory and `lg` backdrop blur on a low-end Android (frame times are fine headless) | Phase 10 |
| **Real-phone frame rate of the hero.** Proved only in headless Chromium at 4x CPU. On a mid-range Android: `npm run build:device && npm run preview:device`, open `http://<this PC>:4173/?fps` on the phone, press Run scroll test and paste the JSON. Also touch targets on real pages. | You, before launch (Phase 10 at the latest) |
| Fonts on a real mid-range Android phone. Fallbacks are matched to Arial and Courier New, which Android does not ship, so zero layout shift is proven on Windows only. | Phase 10 |
| The rust-gradient surface is covered by `check:contrast` only; axe cannot sample gradients | Phase 10 (a human pass) |
| Photo `consent` lives in the manifest; the removal route is the contact-page email | Phase 8 |
| Replace the traced logo if the original vector turns up (`src/assets/logo/`, then `npm run icons`) | Any |
| `PlaceholderPage`, `src/data/scaffold.ts` and `src/lib/content/scaffold.ts` are scaffolding. Delete them when the last real page lands. | Phase 7 to 9 |
| ESLint is pinned to v9 because `eslint-plugin-jsx-a11y` does not support v10. Revisit when it does. | Any |
| Lighthouse has not been run; there is nothing to score yet | Phase 7 |
| A newer impeccable (v4.6.0; installed 4.5.2) exists. Say so if you want `npx impeccable update`. | You |
| **`npm run verify` is red on this machine from one borderline check:** `verify:motion`, reduced-motion crossfade, limit 500ms, measures 478 to 534ms (on `main` too: 488 pass, 512 fail). Not from Phase 6. Recommend raising the limit to 600ms (the PRD gives no number for it; 0.8s is the rule for the full wipe). Every other check passes, and the hero run of `verify:motion` and `verify:shell` pass when run alone. | You, a one-line gate change |
| **Officer names** (14 names and roles) were moved out of the tracked `PILLARS.md` into `officers.local` (git-ignored, never committed). They need the chairman's sign-off before any cabinet year is seeded. | You |
| **Cabinet seed data.** `src/data/cabinets.ts` is empty. Needs: which year the 14 names belong to, officer sign-off to publish names, `course` and `yearOfStudy` per officer if wanted, portraits only with consent (portraits need an image pipeline: `Officer.photo` is an `ImageRef` with width, height and alt). | You |
| **ICT Fest 2025 gaps:** venue, a short summary (optional fields, left out until real). | You |

---

## Next

**Phase 7, Core pages.** Scope (PRD): Home with the pillars sequence, About, Leadership with year routes and the year-switch transition. Exit: all P0 routes complete against spec, Lighthouse budget met on each. Pillar copy stays marked as a draft until the chairman confirms (`PILLARS.md` passes the check with that warning). Home's hero is done; the sections after it are scaffolding (`src/pages/Home.tsx`).

### Start prompt for the Phase 7 session

Open a new Claude Code session in this folder and paste:

```
Read CLAUDE.md, PLAN.md (Status, Open items and Next), PRODUCT.md and docs/PRD.md (Home sections 2 to 9, About and Leadership in "Page Specifications", "Motion & Animation Specification" including signature moments 5 and 6, and the Phase 7 row of "Build Phases & Milestones"). We are on Phase 7: Core pages. Phase 6 should be merged into main by now; confirm that with git log and tell me. If it is not merged, say so before acting.

Run npm run check:pillars first. It passes with the "no officer has confirmed" warning: keep every pillar string marked as a draft in PLAN.md until the chairman confirms. Do not invent pillar activities, member counts, dates or names.

Say at the start whether superpowers and impeccable are loaded; if superpowers is not, follow the PRD's written procedure by hand and tell me.

Cut `phase/7-core-pages` from an up-to-date main. Plan first and do not build: use superpowers brainstorming and impeccable `shape` per page, and write the plan into PLAN.md as a dated entry with each decision as a numbered question (recommendation, alternative, empty `Answer: _` line), and keep it short. Show me the plan and wait for my answers before building. Carry in the open items marked Phase 7 (pillar accent set, photo treatment per layout, `underHeader` first sections, header over paper or bone, scaffolding removal). When the phase closes, run npm run verify, push the branch, record the results in PLAN.md, and give me the start prompt for Phase 8. Do not start Phase 8 in this session.
```

---

## 2026-11-07 Phase 5: data layer

Status: done on `phase/5-data-layer`. You answered "use all the recommended answers", so decisions 1 to 6 went as recommended.

Built: `src/types/content.ts` (all 9 PRD types plus `ImageRef`, `EventView`, `EmptyStateCopy`); `src/data/{cabinets,pillars,events,news,clubs,resources,gallery,products,emptyStates}.ts`; `src/lib/content/*` access functions for each; `src/lib/utils/date.ts` (the one date formatter). `events.ts` has ICT Fest 2025 (2025-04-12, flagship, 14 gallery photos) and `pillars.ts` has the six draft pillars (decision 5 was overridden after your `PILLARS.md` answers: `check:pillars` passes with the "no officer has confirmed" warning). Everything else is an empty typed array with designed empty-state copy (`getEmptyState`). Duplicate years, slugs, ids, an officer whose `year` differs from its cabinet, and unknown photo slugs all throw at load, so a data typo cannot reach a page.

Cabinet-year test: a throwaway fixture with two years (2025, 2027) listed out of order returned years newest first, officers by `rank`, 2026 absent, `current` = 2027, with no code change. Event status flipped upcoming, ongoing, past across 11 to 13 April 2025, and Home falls back to recent events when none are upcoming.

Deviations from the PRD types, for your attention:
- `EventItem.venue` and `summary` are optional (decision 4: omit rather than guess); `status` is not stored, it is `EventView.status`, derived at runtime (the PRD's own rule).
- `GalleryItem` holds a photo slug instead of `src, alt, width, height`, and event `cover`/`gallery` are slugs: dimensions and alt come from the photo manifest, since built URLs are hashed.
- `Pillar.accent` is optional (the six pillars carry none and no icon until Phase 7 fixes the accent set); `EventItem.category` is a plain string until the real categories are known.

Verification: typecheck, lint (0 warnings), build, `check:bundle` (first visit 157.8KB, unchanged: nothing imports the new modules yet), 54 route checks, style guide and motion leak checks all pass. `verify:shell` fails one check, the pre-existing route-wipe ceiling (see Open items). No pages changed, so there is nothing new to screenshot.

---

## 2026-11-07 Phase 6: hero sequence

Status: done on `phase/6-hero-sequence` (pushed, not merged). You answered "Do recommendation for all", so decisions 1 to 8 went as recommended; deviations are listed below.

Built: `components/motion/HeroSequence.tsx` (all timeline code; `hero` tokens in `lib/motion.ts`; geometry in `styles/hero.css`; copy in `data/site.ts` `heroCopy`). Home renders it with a paper scaffold section after it. Load beat: ring hairlines draw (DrawSVG), seal fades up, headline rises by line (SplitText), lamp lights, cue arrives. Desktop (1024px and up): the hero sticks for 1.5 screens while the seal slides to the centre and grows about its bulb, the ring turns and fades, and the bulb's window outgrows the screen into the paper section (no seam). Phones: no pin; seal and ring scale and fade as the hero leaves. Reduced motion: no pin, no scrub, no turn, one 0.2s fade. Headline is "FETSA" plus the full name inside the `h1`, no tagline. A `<noscript>` block is in `index.html`.

Deviations from the plan, for your attention:
- Desktop uses CSS `position: sticky` in a tall track with a scrubbed ScrollTrigger, not a ScrollTrigger pin: the pin added about 160ms (at 4x CPU) to the route wipe to `/`; sticky did not.
- No separate paper disc: the seal itself scales until its window fills the screen (it re-rasterises sharply; `will-change` on it made it blurry), then fades. The ring grows to 1.6x at most and is gone by 35% of the scroll: scaling it further cost frame rate (SVG lettering re-raster). That was the only fallback-ladder step needed.
- The `<noscript>` block has no links: without JS the routes do not render, so a link would lead nowhere. Real per-route HTML waits for the Phase 10 pre-render.
- `Stamp` now repeats its label to the nearest whole fit (the old rule doubled a long label and squeezed it); short labels render as before.
- The isolated dev-only prototype route (`/lab/hero`) was built and measured, then removed once the hero lived on `/`. The proof script stays: `npm run proof:hero`.
- Gates: `verify:shell` wipe is under 0.8s at 1x and under 1.0s at 4x CPU (decision 1); the `verify` scripts expect Home's `h1` to be the hero headline; `verify:motion` also runs a leak check with the hero as the page left and returned to.

Frame rate (the `?fps` meter bar: median at most 17ms, p95 at most 20ms, jank under 5%, no stall over 50ms), device build of `/`, scroll test through the page: phone 360px at 4x CPU PASS (jank 0.6 to 1.1%); desktop 1440px at 4x CPU PASS (jank 0 to 3%); both PASS at 1x. In the isolated prototype the first version failed on desktop (12 to 15% jank) because the ring scaled with the seal; capping it fixed that. Not proven: a real mid-range Android (Open items).

Verification: typecheck, lint (0 warnings), build, `check:bundle` (Home first visit 161.0KB of 180KB), 54 route checks, style guide checks, `verify:shell` (wipe to `/` at 4x 778ms; worst route at 1x 726ms), the hero run of `verify:motion` (no leaks over 25 round trips, 15 bursts, 10 back/forward steps, 10 reduced-motion flips) and axe on `/` at 360, 1440 and reduced motion (0 violations) all pass. `npm run verify` as one command is red only for the borderline crossfade check in Open items. Screenshots of 0, 25, 50, 75 and 100% of the sequence at 360 and 1440px were read, and the reduced-motion hero at 360, 768 and 1440px.
