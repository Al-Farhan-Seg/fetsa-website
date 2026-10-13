# FETSA Website — Build Starter Prompt

Paste this into Claude Code at the start of the build, or tell it: **"Read `starterprompt.md` and begin."**

---

## Mission

Build the website for FETSA — the Faculty of Engineering and Technology Students Association at Islamic University in Uganda. Stack: Vite + React + TypeScript + Tailwind, GSAP + ScrollTrigger + Lenis for scroll motion, Motion (formerly Framer Motion) for component and route motion. Deploys to Cloudflare Pages.

The goal is not "a working student association site". The goal is a site that makes a student stop and think *someone built this on purpose*. Motion is the product, not the polish.

---

## Where truth lives, and what wins

Read these in this order. When they conflict, the one higher up wins.

| Source | Authority | Use it for |
| --- | --- | --- |
| `docs/PRD.md` | **Highest** | Scope, routes, page specs, motion specification, data model, budgets, build phases. The contract. |
| `CLAUDE.md` | High | Operational guardrails, commands, hard rules, definition of done |
| `FETSA Conduit - Standalone.html` | **System layer only** | Colour tokens, type families, the brand motifs. Not the visual target. |
| The four reference sites named in the PRD | **Visual and motion ambition** | How the finished thing should feel |

### The rule that matters most

**The Claude Design output ("CONDUIT") supplies the system. The PRD's reference sites supply the ambition.**

Take from CONDUIT: the palette, the type families, the stamp and USB-filament motifs, and the fact that the three flagship events are siblings in one family. Those decisions are settled — do not re-litigate them.

Do **not** treat CONDUIT as a pixel target to reproduce. It is a direction study, not a finished site. Reproducing it screen-for-screen would produce something flatter and more static than this project is aiming for.

Instead, build toward the four references the PRD approved:

- **Locomotive — L.I.S.A.** (`lisa.locomotive.ca`) — the motion ceiling. Smooth scroll, pinned sequences, choreographed reveals, transitions that feel continuous rather than switched. This is the single strongest influence on how the site should *feel*. When in doubt about whether a section is ambitious enough, this is the bar.
- **VCU School of the Arts** (`arts.vcu.edu`) — identity confidence. A single faculty owning a bold colour system without apology, with accent and hover differentiation carrying meaning.
- **Imperial College Union** (`imperialcollegeunion.org`) — the community model. Events and merchandise presented as one living student experience rather than separate database listings.
- **Manchester Students' Union** (`manchesterstudentsunion.com`) — scale and clarity. Large type, generous blocks, nothing generic, a tone that reads as Gen Z rather than institutional.

Where CONDUIT shows a static treatment and the references suggest something more alive, **follow the references** and note the deviation in your summary. Where CONDUIT settles a token value, follow CONDUIT.

---

## Design tokens — already extracted, do not parse the HTML

`FETSA Conduit - Standalone.html` is a 2MB bundled page. **Do not read it whole — it will flood your context and the markup is minified.** Everything you need from it is below. If you need to see it, open it in a browser and look, or grep for a specific string.

**Palette** (sampled from the design output; the first three are the PRD's logo-derived originals):

| Token | Hex | Role |
| --- | --- | --- |
| `rust-700` | `#6B1D05` | Brand primary — the logo colour |
| `rust-600` | `#882808` | Highlight, hover, gradient top |
| `rust-900` | `#601800` | Shadow, pressed, gradient bottom |
| `ember` | `#E4572E` | The design's live accent — CTAs, active states, energy |
| `paper` | `#FAF7F5` | Warm off-white, default light surface |
| `obsidian` | `#0F0B09` | Warm dark surface |
| `ink-900` | `#12100E` | Deepest surface / text on light |
| `bark-700` | `#4A2E22` | Mid-brown, secondary surfaces |
| `bark-800` | `#3A2218` | Darker brown |
| `stone-500` | `#8E8078` | Warm grey — secondary text |
| `stone-300` | `#D6CCC6` | Light warm grey — borders, dividers |
| `white` | `#FFFFFF` | |
| `black` | `#000000` | |

Note `#E4572E` is the most-used colour in the design — treat it as the system's working accent, with `#6B1D05` as the brand anchor. Verify both against text contrast before shipping anything.

**Type families loaded by the design:** Archivo, Space Grotesk, IBM Plex Sans, IBM Plex Mono.

Likely mapping — **confirm by opening the design file in a browser before committing to it**: a display face (Archivo or Space Grotesk), IBM Plex Sans for body, IBM Plex Mono for metadata, year labels, counters and technical annotation. IBM Plex Mono appears heavily, which matches the PRD's intent that mono carries the engineering character.

Self-host all fonts as WOFF2 subset to Latin. No render-blocking Google Fonts requests in production.

**Motifs the design established:** the seal reads as a *stamp*, and the bulb's *USB filament* is the character-carrying element. Lead with those. The gear is structure, not personality — no cogs, blueprints or heavy-industry cues anywhere.

---

## What FETSA actually is

Read the PRD's Overview for the full picture, but the one fact that should govern every visual call: **this is a computing students' association, not a general engineering one.** Every degree programme is computing — BSc Computer Science, Bachelor of IT, Diploma in CS & IT, MSc IT — plus two Higher Education Certificates in biological and physical sciences inherited from the old Faculty of Science.

Three annual events carry its public life and anchor the home page's pinned horizontal sequence: **Freshers' Gala** (continuing students vs first-years, built-in rivalry), **ICT Fest** (students showcase apps and IoT projects), **FETSA Dinner** (students, freshers and alumni together).

---

## Before you write any code

1. Read `docs/PRD.md` in full. It is long; read it anyway. Pay closest attention to Information Architecture & Routes, both Page Specification sections, the Motion & Animation Specification, Content Model & Data Layer, Technical Architecture, and Build Phases.
2. Read `CLAUDE.md`.
3. Check the existing repo state. There is already a `.gitignore` — extend it, don't overwrite it. There is no scaffold yet.
4. **Plan Phase 0 before executing it** and show me the plan. If you have planning/brainstorming skills available (superpowers, impeccable), use them at phase level — once per phase, not once per file.
5. Ask me anything that is genuinely ambiguous. Do not invent facts about FETSA — member counts, founding dates, achievements, alumni names. If a number isn't in the PRD or from me, omit the section rather than fill it.

---

## This session's scope: Phase 0 — Foundations only

Build the skeleton. No pages, no motion, no content.

- Vite + React + TypeScript (strict) scaffold.
- Tailwind configured with the brand tokens above **and** the motion tokens from the PRD's Motion Specification (durations, easings, staggers, travel distances) defined as named theme values. No raw hex and no ad-hoc durations anywhere in components, ever.
- ESLint + Prettier, with the rules from `CLAUDE.md` enforced where lint can enforce them.
- React Router with every route from the PRD's route table, each rendering a near-empty placeholder page.
- The folder structure specified in the PRD's Technical Architecture section, created with real (even if empty) directories.
- `npm` scripts: `dev`, `build`, `preview`, `lint`, `typecheck`.
- Fonts self-hosted and loading, with no layout shift.
- Extend `.gitignore` for originals, `.env`, `dist`, `node_modules`.

**Exit criteria:** `npm run build` and `npm run typecheck` both pass clean; every route renders without error; brand and motion tokens resolve in Tailwind; fonts load without shift.

**Then stop and report.** Do not continue into Phase 1. Tell me what you built, what passed, and anything in the PRD that turned out to be wrong or underspecified.

---

## Hard rules (full list in `CLAUDE.md`)

1. No raw hex, arbitrary spacing or magic z-index in components — everything resolves to a token.
2. No `any`. TypeScript is strict.
3. All content comes from `src/data` — never hardcoded in JSX.
4. Adding a cabinet year must require only a data edit, never a code change.
5. No image over 250KB (hero: 400KB), all WebP, all with explicit `width`/`height` and `alt`.
6. Originals never enter the repo.
7. `prefers-reduced-motion` honoured everywhere, and the reduced state must still look designed.
8. Animate `transform` and `opacity` only. One pinned sequence per page.
9. Use `useGSAP()` from `@gsap/react` for every GSAP animation — leaked ScrollTriggers across route changes are a bug.
10. Never invent facts about FETSA.

---

## Definition of done, every task

Typecheck passes with no `any`; lint passes with no warnings; production build succeeds; renders correctly at 360px, 768px and 1440px; keyboard navigation works with visible focus; `prefers-reduced-motion` gives a sensible result; no console errors; nothing added outside the budget rules; matches the PRD — and any deviation is written down.

Mobile is the real experience here. The audience is Gen Z computing students in Uganda on mid-range Android phones, often on metered data. A desktop-only check is not a check.

---

## Escalate, don't improvise

Stop and ask before: adding a colour outside the palette above, adding a route not in the PRD's route table, adding any dependency, changing the data model shape, or shipping placeholder statistics as if they were real.

---

## Continuing in later sessions

After Phase 0, work one phase at a time from the PRD's Build Phases table, in order. For each, open the session with:

> Read `starterprompt.md`, `CLAUDE.md` and the relevant sections of `docs/PRD.md`. We're on **Phase N — [name]**. Plan it first and show me the plan before executing. Build to the phase's exit criteria, then run a verification pass against those criteria plus the performance, accessibility and motion guardrails, and report the results. Remember: CONDUIT supplies the tokens, the PRD's reference sites supply the ambition.

Phase order, with the two that carry the most risk flagged:

0. Foundations → 1. Assets (image triage + WebP conversion) → 2. Design system → **3. Motion foundation** → 4. Shell → 5. Data layer → **6. Hero sequence** → 7. Core pages → 8. Supporting pages → 9. Story, News, Shop → 10. Hardening & launch.

Phase 3 comes before any page is built so motion wrappers exist first and animation is never bolted on afterwards. Phase 6 is isolated because the hero seal sequence is the highest-risk item in the build — prototype it standalone and prove 60fps on a real mid-range Android before integrating it.

Close every phase with a verification pass. A phase that has not been verified is not finished.
