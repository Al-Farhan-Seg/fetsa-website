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
| 6 | Hero sequence (high risk) | **Next**, in a fresh session (prompt in Next) |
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
| **Chairman verifies the whole build at once** (your note, 2026-11-07), including the six draft pillars in `PILLARS.md` / `src/data/pillars.ts` (proposed objectives, not verified activities), the proposed mission, vision and values kept in `PILLARS.md`, and the officer list in `officers.local`. Keep the pillar copy marked as a draft until then. | You and the chairman |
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
| **`verify:shell` route-wipe check fails on this machine, also on `main`.** Worst `/` at 4x CPU is 850–914ms against the 800ms ceiling (865ms on this branch, 914ms on `main` measured the same session), so it is not from Phase 5. Phase 4 recorded a pass, so the ceiling is machine-sensitive. Raising it, or fixing the wipe, is a decision. | You, before Phase 6 merges (`npm run verify` stays red until then) |
| **Officer names** (14 names and roles) were moved out of the tracked `PILLARS.md` into `officers.local` (git-ignored, never committed). They need the chairman's sign-off before any cabinet year is seeded. | You |
| **Cabinet seed data.** `src/data/cabinets.ts` is empty. Needs: which year the 14 names belong to, officer sign-off to publish names, `course` and `yearOfStudy` per officer if wanted, portraits only with consent (portraits need an image pipeline: `Officer.photo` is an `ImageRef` with width, height and alt). | You |
| **ICT Fest 2025 gaps:** venue, a short summary (optional fields, left out until real). | You |

---

## Next

**Phase 6, Hero sequence (high risk).** Scope (PRD): the signature seal sequence, prototyped in isolation then integrated. Exit: 60fps on a mid-range Android, degrades cleanly under reduced motion, readable with JS disabled. It does not depend on `PILLARS.md`. One pinned sequence per page; animate `transform` and `opacity` only. Decide first the `verify:shell` wipe-ceiling item above.

### Start prompt for the Phase 6 session

Open a new Claude Code session in this folder and paste:

```
Read CLAUDE.md, PLAN.md (Status, Open items and Next), PRODUCT.md and docs/PRD.md (the Home hero in "Page Specifications", "Motion & Animation Specification" including signature moment 1 and 2, and the Phase 6 row of "Build Phases & Milestones"). We are on Phase 6: Hero sequence. Phase 5 was merged into main on 2026-11-07; confirm that with git log and tell me.

Say at the start whether superpowers and impeccable are loaded; if superpowers is not, follow the PRD's written procedure by hand and tell me.

Cut `phase/6-hero-sequence` from an up-to-date main. Plan first and do not build: use superpowers brainstorming and impeccable `shape`/`animate` for the sequence (storyboard of at least three keyframes, the no-JS and reduced-motion states, the fallback if 60fps is missed), and write the plan into PLAN.md as a dated entry with each decision as a numbered question (recommendation, alternative, empty `Answer: _` line), and keep it short. Show me the plan and wait for my answers before building. Prototype the sequence in isolation first and prove the frame rate before integrating it. Do not do pillar work. Do not invent facts. When the phase closes, run npm run verify, push the branch, record the results in PLAN.md, and give me the start prompt for Phase 7 (check:pillars passes as a draft; keep the pillars marked as a draft). Do not start Phase 7 in this session.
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

## 2026-11-07 Phase 6: hero sequence, plan

Status: awaiting answers. Nothing is built. Branch `phase/6-hero-sequence`, cut from `main` at 49bc961 (Phase 5 merge, 2026-11-07, confirmed). Superpowers and impeccable were both loaded; brainstorming and `shape`/`animate` fed this plan. No pillar work.

### What I found that shapes the plan

- The seal (`fetsa-seal.svg`) is 52 filled paths in four colour groups, a trace. There are no strokes, so DrawSVG cannot "draw" it, and the USB filament is a filled shape inside the bulb. The `Stamp` ring (two hairline circles plus ring text) is real strokes and can be drawn.
- No pre-render and no `<noscript>` exist (the PRD's pre-render is not built), so with JS off the site is blank today, hero or not.
- The PRD says mobile drops pinning, but this phase's exit asks for 60fps on a mid-range Android.
- Tools already there: `?fps` meter (dev), 4x CPU throttle in `verify:shell`, `registerDrawSVG`, `registerSplitText`, `Stamp`, `useMotionMode`.

### Concept (impeccable `shape` + `animate`)

**Focal moment:** the seal grows until its bulb window is the whole screen, and that white becomes the page. Hero surface is `paper`, so the window and the next section are the same white; the seal stays in full colour, unaltered.

**Storyboard, desktop (pinned, about 1.5 viewports of scroll):**
1. **Load, 0 to 1.4s (`dur.epic`, time-based).** The ring's hairlines draw (DrawSVG), the seal fades up inside them, the headline rises by line (SplitText, `stagger.tight`, `ease.out`), the scroll cue arrives last. Content is in the DOM and visible by default; JS sets the start state before first paint.
2. **Scroll 0 to 50%.** Hero pins. Seal and ring scale 1 to about 2.5 about the bulb's centre; the ring turns about 90 degrees; the headline lifts and fades out by 35%; the bulb lamp comes on (`spark`, opacity).
3. **Scroll 50 to 100%.** Seal keeps growing and fades out as a paper disc (the bulb window, same size and colour at the hand-off) scales past the viewport. At 100% the screen is paper, the pin releases, and the identity section is already sitting on it: no seam.

**Phones (under 1024px):** same load beat; no pin. The seal scales about 1 to 1.6 and fades as the hero scrolls away (scrubbed, transform and opacity only); the next section rises in with a standard reveal.

**Reduced motion:** no pin, no scrub, no rotation, no draw. The composed hero is simply there (seal, ring, headline, cue), appearing with one 0.2s opacity fade; the hero ends in a hard, clean edge into the next section. It is designed as a poster, not as a broken animation.

**No-JS / failed script:** hero markup is real HTML with the seal as an `<img>` with alt, visible by default. See decision 7 for the blank-page issue.

**Fallback if 60fps is missed (apply in this order, stop when it passes):** (a) split headline by line instead of character; (b) drop the ring turn; (c) cap the seal scale and fade it out earlier, disc does the rest; (d) drop the disc, crossfade to the next section; (e) keep only the load beat and a plain scroll. Chosen at build time from the prototype's numbers; no runtime frame-rate monitor.

**Proof bar** (the existing `?fps` meter): median frame at most 17ms, p95 at most 20ms, jank under 5%, no stall over 50ms, measured in the isolated prototype before integration, in Chromium at 4x CPU throttle, then again once integrated. Headless 4x CPU is a proxy: real Android needs you to run `?fps` on the phone (decision 8).

### Decisions

**1. The `verify:shell` wipe ceiling (carried; blocks the merge).** Worst route-wipe at 4x CPU is 850 to 914ms against 800ms on this machine, on `main` too.
Recommendation: keep the PRD's 0.8s as the real-device rule, raise the 4x-throttle ceiling to 1000ms (4x is harsher than any real phone), and add a check that the wipe is under 800ms at 1x.
Alternative: leave 800ms at 4x and shorten the wipe.
Answer: _

**2. Does the pinned sequence run on phones?**
Recommendation: no, per the PRD guardrail. Phones get the load beat plus the unpinned scrub above.
Alternative: pin on phones too, only if the prototype passes the bar at 4x CPU.
Answer: _

**3. USB filament "tracing" (PRD signature moment 1).** The seal cannot be stroke-drawn without redrawing it, and the brand says never redraw.
Recommendation: skip the trace; the bulb lights up instead, and the ring hairlines are what draw.
Alternative: you approve a hand-built stroke outline of the USB symbol overlaid on the bulb (a derived drawing, needs your sign-off as a brand call).
Answer: _

**4. Headline copy.** The PRD wants the full name "resolved into a short, punchy line". Inventing a slogan risks a claim you have not made.
Recommendation: "FETSA" in display type, with "Faculty of Engineering and Technology Students Association" directly under it (both inside the `h1`), no tagline.
Alternative: you write the line.
Answer: _

**5. Rotating text ring (signature moment 2) in this phase.**
Recommendation: yes, on the hero only: the `Stamp` ring turns around the seal, speed nudged by scroll velocity; it repeats the seal's own words, so it sits outside the seal. Divider and footer uses wait for Phase 7 and 10.
Alternative: leave moment 2 out of Phase 6.
Answer: _

**6. Hero and next-section surface.**
Recommendation: hero and the identity section both `paper` (needed for the seamless hand-off); alternation resumes after.
Alternative: dark hero with the knockout seal, and a disc in the next section's colour (loses the seamless "interior becomes the page" idea, since the knockout interior is not white).
Answer: _

**7. "Readable with JS disabled".**
Recommendation: add a small `<noscript>` block to `index.html` (name, one line, links to the real routes), and make the hero visible by default so a failed animation layer never hides it. True per-route HTML waits for the PRD's pre-render in Phase 10.
Alternative: only the visible-by-default rule now; record no-JS as a Phase 10 item.
Answer: _

**8. Prototype and proof.**
Recommendation: build the isolated prototype as a dev-only route (gated like `/styleguide`, absent from the production build and routes), prove the bar at 4x CPU, then integrate into `/`. I cannot run a real phone: you run the `?fps` meter on a mid-range Android and paste the JSON; until then the exit criterion is recorded as "proved on 4x CPU, device run pending".
Alternative: standalone HTML outside the app; or block the phase close until the device run is done.
Answer: _

Budget: Home chunk gains SplitText and DrawSVG; the 21KB headroom (157.8KB of 180KB) is checked by `check:bundle` and reported at close.
