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

Phase scope and exit criteria: `docs/PRD.md`, "Build Phases & Milestones". The two risky phases are flagged in the table above.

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

---

## Phase 1 — Assets: plan — 2026-10-13

**Status: awaiting answers** (decisions 1 to 7 below; building starts after you answer or say "go with the recommendations").

Branch: `phase/1-assets`, cut from `main`. First commit `a539302` untracks and gitignores `.claude/` (your request). `.claude/settings.json` was one of the three layers that switch AI attribution off. It still works locally, and the `commit-msg` and `pre-push` hooks still enforce the rule. `CLAUDE.md` and the PRD still say "enforced three ways"; I will correct that wording at phase close.

### Start-of-phase report

- **impeccable:** `npx impeccable update` worked this time. The installed skill is now **v4.5.2** (it was 4.1.3; this file named 4.3.1 as the target). Its context check reports no `PRODUCT.md`, and `shape` normally wants `init` first. The approved plan runs `/impeccable init` at the start of Phase 2, so I have not run it now. Phase 1's design calls are narrow (logo derivatives, crop rules) and are bounded by the PRD's logo rules, which is why the brief below is written as a plan and not as a new visual direction.
- **superpowers: not installed.** Only the `frontend-design` plugin is. Per the PRD I follow its written procedure by hand: divergence is the options in each decision below, one written plan is this entry, a verification pass against the exit criteria closes the phase, and root-cause debugging comes before any fix. To install: `/plugin marketplace add obra/superpowers-marketplace`, then `/plugin install superpowers@superpowers-marketplace`.
- **Git correction:** "nothing is pushed" is out of date. `origin` is private and already holds `main`, `phase/0-foundations` and `chore/branch-rule`, and `origin/main` equals local `main` (`56d76a2`). The Phase 0 status line above is stale on this point.

### What I found (inspected, not assumed)

| Finding | Detail |
| --- | --- |
| Photo count | `FOSSA_WEB/images` has 54 JPGs, but **12 are 0 bytes** (`DSC_1913` through `DSC_2060`, a truncated copy in the legacy repo). **42 are real**: 11–15MB each, 6000×4000 (one is 4000×6000), Nikon D3500. |
| One event only | EXIF puts all 42 on **2025-04-12**. The banner visible in frame reads "…FOSSA ICT FEST" and "creativity in ICT". The site's only photography is one event. Freshers' Gala and FETSA Dinner have none, so Phases 7 to 9 need designed no-photo states for them. |
| Old branding | FOSSA yellow/black/green balloons, banner and hi-vis vests with the old cap logo dominate some frames; green and yellow curtains are in most. |
| Consent | Almost every frame has identifiable faces (panel, speakers, audience close-ups, a selfie). No consent record exists. PRD and `CLAUDE.md`: unclear consent stays out of the repo. |
| Other legacy assets | `logo/fossalogo.png` (1.3MB, FOSA branding), `favicon.svg`, `whatsapp.svg`. All old branding; none ship. |
| Logo | Only `fetsa-logo.jpg`: 640×640 JPEG with a shaded gear and ribbon and curved text. The design file (`FETSA Conduit - Standalone.html`) has **no** vector seal, knockout or lockup (one inline `<svg>`, no embedded images), so there is nothing to reuse. |
| Design file notes | "The real seal appears twice only: footer and OG images" (the header uses the lockup). Favicon note: a flat rust disc with an ember filament bar. That conflicts with the PRD's favicon rule (gear ring plus bulb, no text); see decision 5. |
| Tooling here | Python 3.13 with Pillow 11.3 (WebP on), Node 24. No ImageMagick, no `sharp`. Playwright is already a devDependency, so it can rasterise SVG to PNG. |
| Fonts | Self-hosted in Phase 0 (Archivo preloaded). The criterion is re-checked at close; the real-Android check stays with Phase 10. |

### Provisional triage (from contact sheets, to be confirmed in decision 2)

Rules applied: prefer wide or candid frames over close portraits; avoid dominant FOSSA branding; one frame per near-duplicate burst; drop poor frames. File names are `DSC_xxxx.JPG`; the prefix is omitted below.

| Class | Count | Files | Why |
| --- | --- | --- | --- |
| **Keep (candidates)** | 14 | `0004` (panel and trophies, hero candidate), `0018`, `0021` (wide award scenes), `0023` (certificate handover), `0027` (trophy handover), `0103` (medal), `1756` (wide audience), `1738`, `1764` (audience), `1786` (competition floor), `1834`, `1847`, `1867`, `1880` (students working at laptops) | On-brand for a computing association (laptops, competition floor, awards); strongest composition per burst. |
| **Archive** (Our Story only) | 5 | `0007`, `0008`, `0009`, `0013`, `0014` | FOSSA banner, balloons and vests dominate; a historical record, not current identity. |
| **Drop** | 23 | `0002`, `0003`, `0005`, `0006`, `0015`, `0016`, `0017`, `0019`, `0020`, `0022`, `0024`, `0026`, `0029`, `0102`, `1743`, `1744`, `1751`, `1765`, `1766`, `1810`, `1845`, `1848`, `1912` | Near-duplicates of a kept frame, tight identifiable portraits, `1912` out of focus, `0006` weak. |
| 0-byte files | 12 | `1913` to `2060` | Empty on disk. They can be re-exported from the camera or card if wanted; I cannot recover them. |

14 keep + 5 archive + 23 drop = 42. Almost every kept frame still contains identifiable people, so none ships without decision 1. This triage is from thumbnails only; I will re-check each kept frame at full size before conversion.

### Scope and tasks (one commit each, pushed at the end of each task)

| # | Task | Commit |
| --- | --- | --- |
| 1.0 | Untrack and ignore `.claude/` | `chore:` done, `a539302` |
| 1.1 | This plan | `docs:` |
| 1.2 | `scripts/images/manifest.json` (per photo: source file, slug, class, `consent`, alt, focal point, hero flag) and `.photo-staging/` in `.gitignore` | `chore:` |
| 1.3 | `npm run images`: Python/Pillow converter that reads the manifest and writes the WebP ladder (`sm` 640 q78, `md` 1280 q80, `lg` 1920 q80, `blur` 24px q40 as base64). It honours EXIF orientation, drops all EXIF (no GPS or camera serial ships), lowers quality stepwise to meet the size cap and fails if it cannot, and prints a before/after report. `consent: cleared` writes to `src/assets/images/photos/`; anything else writes to gitignored `.photo-staging/`. It emits a generated `manifest.json` (slug, widths, heights, bytes, blur, alt). That file is build output for Phase 5 to consume, not a data-model change. | `feat:` |
| 1.4 | `npm run check:images`: fails on any shipped image over 250KB (hero 400KB), any non-WebP, missing width/height/alt, or any original or large JPG/PNG tracked in git. Wired into `build` beside `check:tokens`, so `verify` runs it. | `feat:` |
| 1.5 | Convert and commit the cleared set | `feat:` (gated on decision 1) |
| 1.6 | Logo: trace the seal, then derive full colour, white knockout, mono rust, favicon mark and horizontal lockup into `src/assets/logo/` | `feat:` |
| 1.7 | Favicon set in `public/` (SVG, ICO, 180px touch icon, 192 and 512 PNG), rendered via Playwright; replace the `data:,` placeholder in `index.html` | `feat:` |
| 1.8 | Close: update `CLAUDE.md` (commands, attribution wording) and PLAN.md status; run `npm run verify` and `npm run shot`, run the impeccable detector once over the changed UI, report | `docs:` |

### Design brief for the logo derivatives (impeccable `shape`; no code until approved)

- **Job:** the mark must hold from a 16px tab to a roughly 400px OG seal. Brand assets, Persuade mode.
- **Fidelity rule (PRD):** the seal is traced, not redrawn. I trace the 640px source in colour layers with a local tracing tool and clean only stray nodes, then check by side-by-side overlay at 640px and at 48px. The lettering stays as the source's glyph shapes; I do not retype it. The source is small, so edges on the curved text will be softer than a true vector. The real fix is the original vector file if one exists (raised again at review).
- **Derivatives:**
  - *Full colour:* the traced seal as is.
  - *White knockout:* rust areas become solid white, the source's white becomes transparent, and the ribbon tails drop to 45% white so depth survives. For rust and dark surfaces.
  - *Mono rust:* the same construction in `rust-700`, for one-colour print.
  - *Favicon mark:* gear ring plus bulb, no text (PRD), simplified from the traced paths and tested at 16, 32 and 48px. It sits on a `bone` plate so it reads on both light and dark browser tabs; `rust-700` alone on a dark tab is too dim.
  - *Horizontal lockup:* seal plus "FETSA" in Archivo 800, tight tracking, outlined to paths so it needs no font. `rust-700` on light and a white version for dark. Clear space is 25% of the seal diameter; minimum seal size 48px.
- **Anti-goals:** no recolouring of the full-colour seal; no new palette colours (all derivatives use `rust-700`, white and `bone`); no cogs-and-blueprint ornament.
- **Photo rules for later phases:** crops are deliberate and per layout (decision 7); photos are never squashed by `object-fit` alone. The yellow and green FOSSA decor will fight the rust palette, so any grading (for example a rust duotone) is a Phase 2 and 7 design call and is not baked into the WebP files.

### Exit criteria and how each is checked

| PRD criterion | Check |
| --- | --- |
| Curated images in repo, all under 250KB (hero 400KB) | `npm run check:images` inside `verify`; the before/after report from `npm run images`. Met in full only for photos cleared in decision 1. |
| Originals gitignored | `.gitignore` plus `check:images` scanning tracked files; a `git ls-files` size audit |
| Logo SVG variants | Five SVGs present; a proof sheet rendered through Playwright at 16, 32, 48, 128 and 512px on light, rust and dark surfaces, and viewed |
| Fonts load with no layout shift | `npm run verify` route checks (CLS ≤ 0.001 at 360, 768 and 1440px) |
| Added by me | lint and typecheck clean; no new npm dependency; `npm run shot -- / --widths 360,1440` to confirm the favicon and title render with no console errors |

Not checkable here: fonts on a real mid-range Android phone, and 60fps (nothing is animated yet). The Android font check stays with Phase 10.

### Decisions

**1. Photo consent (blocking for "images in repo").** No consent record exists for anyone in these photos.
- Recommended: I build the whole pipeline now and convert the shortlist into gitignored `.photo-staging/`, so design work in Phases 2 to 7 can use real frames locally. A photo moves into the repo only when you set its `consent` to `cleared` in the manifest, which means you vouch for a basis (for example: public event, attendees told photos would be published, the photographer's permission). Until then Phase 1's "images in repo" is met by the pipeline and the budget gate, with zero shipped photos.
- Alternative: commit the shortlist to the private repo now. Private is not public, but `CLAUDE.md` says unclear-consent photos are never committed, and git history is permanent. Not recommended.
- Also needed: do you know who took the photos and who attended? Can a FETSA officer sign off?

Answer: _ *all these are consesnted from the faculty office and students. Thats why i even have them so use them USEEEE* 

**2. Triage sign-off.** Approve, change or reorder the table above (14 keep, 5 archive, 23 drop). Also: do you want the 12 empty files re-exported from the original source?

Answer: _ *I dont get this so reohrase it. it is vague and has kess context*

**3. Event name and date for filenames and alt text.** I would use `ict-fest-2025-…` (banner text plus EXIF 2025-04-12) and alt text that describes only what is visible, with no names. I will not state any fact about the event in the site's copy. Confirm the event name, or give the correct one.

Answer: _ *that is it*

**4. Tooling.** (a) Converter in Python/Pillow, which the PRD names and which is installed here, adds no npm dependency. Contributors need Python 3 and Pillow to re-run `npm run images`; the budget gate itself is Node. Alternative: `sharp` as a devDependency (all-Node, but a new dependency with a native binary). (b) Tracing the seal needs a local tracer (`vtracer`, installed with `pip` into a throwaway venv outside the repo and never added to `package.json`).
- Recommended: Python/Pillow for the converter, local `vtracer` for tracing.

Answer: _ *Go as recommended*

**5. Favicon: PRD or CONDUIT?** PRD: gear ring plus bulb from the seal, no text. CONDUIT: a flat rust disc with an ember filament bar (a UI motif, not the seal). The PRD wins where they disagree.
- Recommended: the PRD version, from the traced seal on a `bone` plate. The CONDUIT disc stays as an in-page motif for loading states and the year rail.
- Alternative: use the CONDUIT disc as the favicon. That is a new mark, not the seal.

Answer: _ *PRD*

**6. Horizontal lockup.** The design step did not produce it. Recommended: seal plus "FETSA" in Archivo 800, outlined, no tagline, with a light and a dark version, as in the brief above. Alternative: you supply the lockup.

Answer: _ *recommended*

**7. Photo crops.** Recommended: Phase 1 produces the native 3:2 ladder plus a focal point per photo in the manifest. The converter can emit named crops (16:9 hero, 1:1 card) from the manifest, but I define them only when a page layout needs one (Phase 7), so no crop is guessed now. Alternative: cut 16:9 and 1:1 for all kept photos now (more files and bytes, layouts not yet known).

Answer: _ *recommended*

---

## Phase 1 — Assets: answers recorded — 2026-10-13

**Status: approved** (build in progress on `phase/1-assets`). Decision 2 is re-asked below in plain words; it does not block the build.

| Decision | Outcome |
| --- | --- |
| 1. Photo consent | Al-Farhan states the photos were consented to by the faculty office and the students. Every photo we convert is marked `consent: cleared` in the manifest and ships in the repo. Basis recorded here as his statement, 2026-10-13. If a person later asks to be removed, the route is the contact-page email from the PRD, and the photo is dropped by editing the manifest and re-running `npm run images`. |
| 2. Triage | Asked again below. Meanwhile the build uses my default picks (keep 14 and archive 5 are converted; drop 23 are not). |
| 3. Event name | `ict-fest-2025`, confirmed. |
| 4. Tooling | Python/Pillow converter; local `vtracer` in a venv outside the repo. |
| 5. Favicon | PRD version (gear ring plus bulb, no text) from the traced seal on a `bone` plate. |
| 6. Lockup | Seal plus "FETSA" in Archivo 800, outlined, light and dark versions, no tagline. |
| 7. Crops | Native 3:2 ladder plus a focal point per photo; named crops only when a layout needs one. |

### Decision 2, in plain words

I looked at all 42 usable photos and sorted them into three piles:

- **14 go on the site** (home, gallery, events). These are the clearest shots, one per burst of near-identical frames: the panel with the trophies, the award handovers, the audience, and students working on laptops.
- **5 are kept for the Our Story page only.** They show the old FOSSA banner, balloons and vests, so they belong in the history of the association, not in its current look.
- **23 are left out** because each is a near-copy of a better shot, is out of focus, or is a tight close-up that adds nothing.

Questions (answer in the `Answer:` line; "go" means accept all my picks):

**2a.** Are these three piles right? If you want a specific photo moved, give its number (the `xxxx` in `DSC_xxxx`). The full lists are in the triage table above.

Answer: _

**2b.** 12 photo files (`DSC_1913` to `DSC_2060`) are empty (0 bytes) in the `FOSSA_WEB` folder, so I cannot use them. If you still have them on the camera or memory card, copy them into `FOSSA_WEB/images` and say so, and I will include them in the triage. If not, ignore this.

Answer: _

---

## Phase 1 — Assets: result — 2026-10-13

**Status: built and verified, awaiting your review. Not merged.** Branch `phase/1-assets`, pushed. (The status table at the top of this file still shows Phase 1 as "Next" and says nothing is pushed; both are stale, to be pruned at the next cleanup.)

### Exit criteria

| PRD criterion | Result |
| --- | --- |
| Curated images in repo, all under 250KB (hero 400KB) | **Met.** 19 photos (14 keep, 5 archive) as a 640/1280/1920 WebP ladder plus blur placeholder: 243MB of originals became 4.71MB. Largest file 225KB (the hero, `ict-fest-2025-panel-with-trophies-lg.webp`); every other file is under 180KB. Enforced by `npm run check:images`, which runs inside `npm run build`; I tested that it fails on an oversize file, a non-WebP file, an orphan file and a wrong width. |
| Originals gitignored | **Met.** `.gitignore` covers JPG/TIFF/RAW and `.photo-staging/`; the gate fails if a large original or any staged photo is tracked. No original is in the repo. EXIF (including GPS and camera serial) is not copied to the WebP files. |
| Logo SVG variants | **Met as a trace, pending your approval** (decision 1 below). Five variants plus a knockout lockup in `src/assets/logo/`. |
| Fonts load with no layout shift | **Met.** Route checks: CLS 0.0000 on all 51. Real-Android check still open (Phase 10). |

### Verification run

- `npm run verify`: lint 0 warnings, typecheck clean, build passes (including `check:tokens` and `check:images`), **51 of 51** route checks at 360, 768 and 1440px, zero layout shift, no console errors or failed requests. JS unchanged at 83KB gzipped (the photos and logos are not imported by any page yet, so they add nothing to the bundle).
- Browser: `npm run shot -- / --widths 360,1440` and viewed; `/favicon.svg`, `/favicon.ico` and `/apple-touch-icon.png` all return 200 with the right type. The favicon was rendered at 16, 32 and 48px and viewed; gear, ring and bulb stay recognisable.
- Logo proof sheet (rendered through Playwright, viewed): every variant at 16 to 256px on light, bone, rust-700 and obsidian surfaces, and the two lockups at 40, 64 and 160px.
- impeccable detector run once over the changed UI files: no findings.
- No new npm dependency. Python tools (`vtracer`, `fonttools`, `numpy`, Pillow) are build tooling in a throwaway venv, documented in `CLAUDE.md`, not in `package.json`.

### What was built

- `scripts/images/manifest.json`: per photo the source file, slug, class, consent record, alt text (visible content only, no names), focal point and hero flag; plus the 23 dropped photos with a reason each.
- `npm run images`: Python/Pillow converter. `npm run check:images`: budget gate. `npm run icons`: favicon set from the mark.
- `src/assets/logo/`: `fetsa-seal.svg` (full colour), `fetsa-seal-knockout.svg` (white, tails and rim at 45%), `fetsa-seal-mono.svg` (`rust-700`), `fetsa-mark.svg` (inner ring, gear and bulb on a `bone` plate; the favicon source), `fetsa-lockup.svg` and `fetsa-lockup-knockout.svg` (seal plus "FETSA" in Archivo 800, outlined).
- `public/`: `favicon.svg`, `favicon.ico` (16/32/48), `apple-touch-icon.png`. `index.html` now links them in place of the `data:,` placeholder.

### Caveats and deviations

- **The logo is a trace of a 640px JPEG, not the original artwork.** It matches the source at **96.3% ink overlap** (mean brightness difference 5.1 of 255). Rings, lettering and bulb are crisp at normal sizes; the small "STUDENTS ASSOCIATION" lettering and the ribbon folds are the roughest parts, and edges will look slightly soft if the full seal is shown much larger than about 450px. The original vector, if anyone has it, replaces all of this.
- **Weight:** each seal or lockup SVG is about 47 to 50KB (17.8KB gzipped for the lockup), mark 20KB. Fine for the footer and OG image; the header will use the lockup (design note), so Phase 4 should check its cost or use the lighter mark at small header sizes.
- **Rim and tails:** the gear's light rim is rebuilt as a uniform band around the traced gear (the source shows a uniform rim, but its pixels are too noisy to trace directly). Ribbon tails and rim use two greys sampled from the source (`#7F655D`, `#AA9087`); these are not palette tokens and exist only inside the full-colour seal.
- **Raw hex in SVG files:** the SVG assets necessarily carry hex values (`rust-700`, `bone`, white, black, the two greys). `CLAUDE.md` limits raw hex to `tokens.css` for components, not asset files, so I treated this as allowed; say if you disagree.
- **Not built, from the plan:** the 192 and 512px PNG icons. Nothing uses them without a web app manifest, which is not in the PRD. Add them if you want an installable-app manifest.
- **Photos are all from one event** (ICT Fest, 12 April 2025, banner "FOSSA ICT FEST"). Home, Gallery and Story will be ICT-Fest-heavy; Freshers' Gala and FETSA Dinner have no photography, so Phases 7 to 9 need designed no-photo states for them.
- **Old branding** (yellow/green/black decor) is in many frames and will clash with the rust palette. Grading is a Phase 2 and 7 design call; nothing is baked into the files.

### Carried forward

| Item | Owner |
| --- | --- |
| Fonts on a real mid-range Android phone (fallbacks proven on Windows only) | Phase 10 |
| Header lockup weight; consider the mark at small header sizes | Phase 4 |
| Designed no-photo states for Freshers' Gala and FETSA Dinner | Phase 7 to 9 |
| Photo grading or duotone against the rust palette; per-layout crops from the focal points | Phase 2, Phase 7 |
| Photo `consent` goes in the manifest; removal route (contact-page email) | Phase 8 |
| `/impeccable init` for `PRODUCT.md` | Start of Phase 2 |
| superpowers: installed (`superpowers@claude-plugins-official`) but not loaded in this session | Next session |

### Decisions

**Still open from the plan: 2. Triage sign-off.** Re-asked in plain words in the "answers recorded" entry above (2a: are the three piles right; 2b: the 12 empty files).

**1. Approve the traced logo?** Open `src/assets/logo/` (or the proof sheet I viewed; I can regenerate it as an image file if you want it). Recommended: approve as the working logo for the build, and replace it if the original vector turns up. Alternative: supply the vector files now and I swap them in and rerun `npm run icons`.

Answer: _ Approved

**2. Names legible in two photos.** At full size, a name is readable on the award plaque in `ict-fest-2025-panel-with-trophies` (the hero) and on the certificate in `ict-fest-2025-certificate-handover`. Alt text carries no names. Recommended: keep them, since consent was given for the photos; blurring the name text on those two is a small edit if you or the person prefers it. Alternative: I blur the name on the plaque and the certificate before shipping.

Answer: _Recommended

**3. Merge `phase/1-assets` into `main`?** Recommended: yes, after decisions 1 and 2 (and 2a/2b if you change the triage, which is a manifest edit and a re-run). I will not merge without your go-ahead.

Answer: _Merge

---

## Phase 1 — Assets: answers applied, merged — 2026-10-17

**Status: done.** Phase 1 is merged into `main` and pushed. Phase 2 is next.

| Decision | Outcome |
| --- | --- |
| 1. Traced logo | Approved as the working logo. If the original vector turns up, it replaces `src/assets/logo/` and `npm run icons` is re-run. |
| 2. Names on the plaque and certificate | Kept as is (recommended). No blur. |
| 3. Merge | Merged `phase/1-assets` into `main` (fast-forward) and pushed. |
| 2a / 2b. Triage and the 12 empty files | **Not answered.** Merge went ahead on the existing picks (14 on the site, 5 for Our Story, 23 left out; the 12 empty files stay unused). Changing any pick is a manifest edit plus `npm run images`. |

Also done in this entry's commit: deleted `starterprompt.md` at your request. Its phase order and risk flags already live in the status table and the PRD, and the four reference sites are in the PRD. References to it were removed from `CLAUDE.md`, `.prettierignore`, `src/styles/tokens.css` and this file.

### Next: Phase 2 — Design system

PRD scope: typography scale, colour tokens, buttons, cards, form controls, section shells. Exit: a dev-only `/styleguide` route renders every primitive in light and dark, keyboard-navigable.

Before building:
1. Start a fresh session so superpowers is loaded (it is installed but was not active in earlier sessions). Claude writes the phase plan and shows it first.
2. Run `/impeccable init` to capture `PRODUCT.md`. Approved earlier; the PRD answers most questions.
3. Decisions the phase will raise (each gets a numbered question here): the named spacing scale; how photos are graded against the rust palette (the FOSSA yellow and green decor clashes); a designed no-photo state for events without photos.

After Phase 2: Phase 3 (motion foundation, high risk), then Phase 4 (shell). Open from earlier: the fonts check on a real Android phone (Phase 10), and the 2a/2b triage answers whenever you have them.

---

## Phase 2 — Design system: plan — 2026-10-17

**Status: awaiting answers** (decisions 1 to 7 below; building starts after you answer or say "go with the recommendations").

Branch: `phase/2-design-system`, cut from `main` (`28b1b01`).

### Start-of-phase report

- **superpowers: loaded this session.** The PRD is the written design for this phase, and the visual world is already settled (CONDUIT tokens, the PRD's reference sites and avoid list). So I skipped the open-ended interview and put the divergence into the decisions below. A fresh plan and a verification pass close the phase.
- **impeccable `init`: done.** `PRODUCT.md` is written at the repo root from the PRD and your two answers: personal project, not yet adopted by FETSA, and code-first builds. The code-first choice is saved in `.impeccable/config.json`. Nothing in `PRODUCT.md` adds a fact the PRD does not already contain. A newer impeccable (v4.6.0, installed 4.5.2) exists; I have not updated it this session. Say so if you want it updated.
- **Note on the route:** `/styleguide` is not in the PRD route table, but the PRD's Phase 2 exit criterion names it. I treat that as covered. It is dev-only: absent from the production build and from the sitemap.

### What exists now (inspected)

| Area | State |
| --- | --- |
| Tokens | Colours, fonts, motion tokens and the layer scale are in `src/styles/tokens.css`. There is **no type scale, no radius or shadow tokens and no named spacing**. A component would get Tailwind's default type sizes and 4px spacing today. |
| Base styles | Body, a `rust-600` focus ring (`ember` inside `data-surface="dark"`), selection colour. **No `prefers-reduced-motion` rule at all**; that is correct today only because nothing moves. |
| Components | `components/ui`, `motion` and `sections` hold only `.gitkeep`. The only built UI is `PlaceholderPage`, which stays until Phases 7 to 9. |
| Dependencies | `clsx` and `tailwind-merge` (the `cn` helper). Not installed, though the PRD stack lists them: shadcn/Radix, Lucide, React Hook Form, Zod, Swiper. |
| Photos | 19 WebP ladders plus a generated `src/assets/images/photos/manifest.json` (slug, sizes, alt, focal point, blur). No component consumes it yet. |
| Design file hints | CONDUIT is flat: pill buttons and circles (radius 999px and 50%), hairline borders, almost no shadows, mono caps labels tracked wide (0.14 to 0.16em), display type tracked tight (-0.02 to -0.035em). I use this as the system; it is not a pixel target. |

### Design brief (impeccable `shape`, settled world)

- **Job and audience:** the primitives every page is built from, for a Gen Z student on a 360px Android phone over metered data. `/styleguide` is for you and for later phases: Operate and Read mode, a reference and not a showpiece.
- **Direction:** flat and hairline-drawn, with depth from surface changes (bone, paper, rust gradient, obsidian) and not from shadows. Pill buttons and circular badges echo the seal. Mono caps for labels, years and counters. Large tight Archivo for display. The circular seal ring is a repeatable device (a static `Stamp` here; rotation is Phase 3).
- **Anti-goals (from the PRD):** boxed three-column WordPress card rows, corporate professional-body look, bare link lists as page content, grey silhouette avatars, shadows used as decoration, cogs and blueprints.
- **Binding constraints:** WCAG 2.2 AA; 44px touch targets for primary actions, 24px minimum for the rest; every colour is a token; no `any`; no arbitrary values (lint-enforced); every list in the styleguide reads from `src/data`; styleguide sample content is plainly marked as sample and states no fact about FETSA.

### Scope

**Tokens (added to `tokens.css`, mirrored where TypeScript needs them):**
- **Type scale, named steps:** `display`, `h1`, `h2`, `h3`, `lead`, `body`, `small`, and `label` (mono, caps, tracked). Fluid between 360px and 1440px, with line-height and tracking per step. Values are proposed in the build and tuned by looking at the styleguide at 360 and 1440px.
- **Rhythm:** named section padding, gutter and block gaps on top of Tailwind's 4px scale (decision 4).
- **Radii:** `pill`, `circle`, and one or two small radii for inputs and cards. **Shadows:** none by default; a single token for floating layers (menus, toasts).
- **Surfaces:** `paper`, `bone`, `rust` (rust gradient) and `obsidian`. A surface sets the foreground, secondary text, hairline and focus ring for everything inside it, so a primitive never hard-codes "on light" or "on dark" (decision 1).
- **Reduced motion:** a global `prefers-reduced-motion` rule so every CSS transition becomes instant or a short fade, with no hover travel.

**Primitives (`components/ui`):**
- `Button` and `ButtonLink`: primary, secondary, ghost, quiet link; two sizes; states default, hover, focus, active, disabled and loading. `ember` buttons use black text, per the rules.
- `Tag`, `YearChip` (the mono year pill for the future year rail), `TextLink`.
- Form controls: `Field` (label, hint, error), `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`. Native elements, with visible error text and not colour alone. Presentational, and ready for React Hook Form in Phase 8.
- `Card` shell (media slot, tag, title, meta, action; the whole card is one link target) and two layout variants. Domain cards wait for the data types (decision 5).
- `Photo`: reads the manifest, gives `srcset`, the blur placeholder, a fixed aspect ratio and the focal point, plus a CSS-only overlay option (decision 7). `NoPhoto`: the designed tile for events with no photography, built from the seal ring and type, never a grey box.
- `EmptyState`, `Divider`, `Stamp`, `Skeleton`.

**Layout shells (`components/layout`):** `Container`, `Section` (takes a surface and a rhythm), `SectionHeader` (mono eyebrow, display heading, lead).

**Tooling:**
- `/styleguide`: dev-only and lazy-loaded, gated on `import.meta.env.DEV` so the production bundle never contains it. Every primitive on all four surfaces, with its states shown without hovering by forced-state demos.
- `npm run check:contrast`: a dependency-free Node check that computes the WCAG ratio of every text, surface and focus-ring pair the system uses, and fails the build below 4.5:1 (3:1 for large text and UI borders). It runs inside `build`, next to `check:tokens`.
- A focus and accessibility pass on `/styleguide`: Playwright tabs through every control and fails if one has no visible ring, plus a contrast and naming check with axe (decision 3).

### Tasks (one commit each, pushed at the end of each task)

| # | Task | Commit |
| --- | --- | --- |
| 2.0 | `PRODUCT.md`, impeccable build-path config | `docs:` |
| 2.1 | This plan | `docs:` |
| 2.2 | Type, rhythm, radius, surface and reduced-motion tokens; `check:contrast` | `feat:` |
| 2.3 | `Button`, `ButtonLink`, `Tag`, `YearChip`, `TextLink` | `feat:` |
| 2.4 | `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio` | `feat:` |
| 2.5 | `Container`, `Section`, `SectionHeader`, `Divider`, `Stamp`, `EmptyState`, `Skeleton` | `feat:` |
| 2.6 | `Card`, `Photo`, `NoPhoto` | `feat:` |
| 2.7 | `/styleguide` dev route, sample data in `src/data`, forced-state demos | `feat:` |
| 2.8 | Close: impeccable `critique` and `audit` on the styleguide, detector run once, focus and axe pass, `npm run verify`, screenshots at 360, 768 and 1440px on every surface and under reduced motion; update `PLAN.md` | `docs:` |

### Exit criteria and how each is checked

| PRD criterion | Check |
| --- | --- |
| `/styleguide` renders every primitive in light and dark | Screenshots at 360, 768 and 1440px on all four surfaces, viewed. |
| Keyboard-navigable | Playwright tab traversal: every control reachable, a visible ring on each, no keyboard trap. |
| Added by me: contrast | `check:contrast` in `build`, plus axe on the styleguide. |
| Added by me: reduced motion | Screenshots and a Playwright run with `reducedMotion: reduce`; no transform transitions. |
| Added by me: budgets | `npm run verify` passes; production JS stays under 180KB gzipped (styleguide excluded); no new image; lint and typecheck clean. |
| Added by me: not in production | `dist` contains no styleguide code and `/styleguide` renders the 404 page. |

Not checkable here: real-device feel (touch targets on a phone, 60fps). Real-device checks stay with Phase 3 and Phase 10.

### Decisions

**1. What does "light and dark" mean?** The PRD's exit criterion and its layout principles point at alternating light and dark sections, and PRD open question 7 asks whether this is a full dual theme or a dark-accented single theme.
- Recommended: surface-based. Each section declares a surface (`paper`, `bone`, `rust`, `obsidian`) and everything inside adapts. There is no OS dark mode and no theme toggle in v1, so a visitor's phone setting never changes the brand. A toggle can be added later by remapping the surface tokens.
- Alternative: a full theme too (follow `prefers-color-scheme`, add a toggle). That doubles every colour pair to verify and fights the rust brand on a dark OS theme.

Answer: _

**2. Add `lucide-react`?** It is in the PRD stack. Icons are needed from Phase 2 (arrows, external link, loading, check) and everywhere after (header, share, gallery).
- Recommended: yes, with named imports only. Each icon is a few hundred bytes after tree-shaking, and I will report the bundle change.
- Alternative: draw the roughly eight icons needed now as inline SVG in the repo, and add Lucide when the count grows (Phase 4).

Answer: _

**3. Add `@axe-core/playwright` as a devDependency?** It runs automated WCAG checks (contrast, names, roles) on the styleguide. It never ships to users. It complements, and does not replace, my own contrast script and the keyboard pass.
- Recommended: yes.
- Alternative: rely on `check:contrast`, the focus traversal and the impeccable audit only.

Answer: _

**4. Named spacing.** This carries forward from Phase 0.
- Recommended: keep Tailwind's 4px scale and add a few semantic tokens on top: fluid section padding, page gutter and block gaps. No renaming of the whole scale.
- Alternative: replace the scale entirely with named steps (`space-s`, `space-m`, ...). More consistent in principle, but Tailwind's spacing utilities stop working until remapped.

Answer: _

**5. Domain cards (officer, event, pillar, club, product).** The PRD design step lists them, but each needs its data type from Phase 5 and its page from Phases 7 to 9.
- Recommended: Phase 2 ships the base `Card` shell and two layouts, shown with plainly marked sample data. Each domain card is built in its page's phase on top of the shell, so it is designed against real fields.
- Alternative: build all five now against guessed fields. That risks reworking them when the data model is fixed.

Answer: _

**6. Pillar accent set.** The PRD says each pillar carries its own accent. The pillars (representation, welfare, academics, events, mentorship, industry links) are still an open PRD question for you, and any accent outside the palette needs a decision.
- Recommended: not now. `Section` takes an accent prop that maps only to existing tokens (`ember`, `rust-600`, `bone`). We settle the pillar list and accents together once you have confirmed the pillars, before Phase 7.
- Alternative: I propose two or three extra accents now for review. That costs a palette decision before the pillars are confirmed.

Answer: _

**7. Photo treatment against the rust palette.** This carries forward from Phase 1: the old yellow and green FOSSA decor clashes.
- Recommended: the `Photo` primitive gets a CSS-only overlay prop (none, a rust gradient scrim, a rust duotone via blend mode). The styleguide shows the same frame in each, on a real ICT Fest photo, so you can pick by looking. Nothing is baked into files. The final choice per layout is made in Phase 7.
- Alternative: skip overlays until Phase 7.

Answer: _
