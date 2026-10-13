# FETSA Website — Product Requirements Document

2026-09-21 · @Farhan Segujja

This PRD defines the scope, brand, architecture and build plan for the new website of the Faculty of Engineering and Technology Students Association (FETSA) at Islamic University in Uganda — a Vite + React + Tailwind build, executed agentically with Claude Code and deployed to Vercel or Cloudflare Pages.

## Overview & Objectives

FETSA needs a public home that matches its new identity. The Faculty of Science at Islamic University in Uganda became the Faculty of Engineering and Technology, and its students' body became the Faculty of Engineering and Technology Students Association. A static FOSA-era site exists in a University Coders Club repository but was never hosted, never branded to the new identity, and is not a starting point — this build starts from zero.

This is a personal project by Al-Farhan Segujja, unaffiliated with any company, built to a professional standard and intended to be good enough that FETSA adopts it.

### Objectives

1. Give FETSA a credible public face that reflects the engineering and technology identity, not the old science-faculty one.
2. Make the association legible to students — who leads it, what it runs, how to join, what it offers.
3. Preserve institutional memory: every cabinet, year by year, so leadership history survives handovers.
4. Serve as a portfolio-grade demonstration of a scroll-driven, motion-led React build.

### Non-goals for v1

- No authentication, student accounts, or member portals.
- No payment processing or live e-commerce checkout.
- No content management system or admin dashboard — content ships as structured data files, edited in the repo.
- No multilingual support.
- No migration of any FOSA-era markup, CSS or JavaScript.

### Success criteria

| Criterion | Target |
| --- | --- |
| Lighthouse performance (mobile) | ≥ 90 |
| Lighthouse accessibility | ≥ 95 |
| Largest Contentful Paint (mobile, 4G) | < 2.5s |
| Total page weight, home page | < 1.5MB |
| Cabinet years supported without code changes | Unlimited, data-driven |
| Reaction from a first-time student visitor | "This doesn't look like a university website" |

## Audience & Core Journeys

The primary audience is the current FETSA student — a Gen Z engineering undergraduate on a mid-range Android phone, often on metered mobile data. Every design and performance decision is judged against that person first.

| Audience | Priority | What they come for |
| --- | --- | --- |
| Current FETSA students | Primary | Events, resources, who their leaders are, how to get involved |
| Prospective / first-year students | Secondary | What the faculty and association are, what programmes exist, what student life looks like |
| Faculty staff & university administration | Secondary | Credibility check, official information, contact routes |
| Alumni & past cabinet members | Tertiary | Leadership history, nostalgia, staying connected |
| External partners & sponsors | Tertiary | Legitimacy, reach, how to work with FETSA |

### Journeys that must work flawlessly

1. **"Who runs FETSA this year?"** — Land on home, reach the current cabinet in one click, see names, roles and faces as cards, and step back through previous years without leaving the page.
2. **"What's happening on campus?"** — Find upcoming events from the home page, open one, understand date, venue and what it is, and add it to a calendar or share it.
3. **"I'm new here — what is this faculty?"** — Understand what the faculty and the association are, and what FETSA does, within two minutes of arriving, on a phone.
4. **"I want to join / run for office."** — Reach the Get Involved page from anywhere, see what roles and clubs exist, and submit interest through a working form.

### Device and network assumptions

Mobile-first is not a slogan here: assume 70–80% of traffic is Android phones on 3G/4G with data costs the visitor notices. The site must be usable at 360px width, must not block first paint on animation libraries, and must degrade gracefully when `prefers-reduced-motion` is set or JavaScript is slow to arrive.

## Brand Foundation

The logo is the only asset the rebrand has produced, so the entire visual system is derived from it. It is a circular seal: a rust gear ring carrying "FACULTY OF ENGINEERING AND TECHNOLOGY" in arced caps, a lightbulb whose filament is drawn as a USB symbol at its centre, and a ribbon banner reading "STUDENTS ASSOCIATION".

### Palette

Sampled directly from the logo file. These are the canonical tokens; nothing outside this list ships without a decision recorded here.

| Token | Hex | Role |
| --- | --- | --- |
| `rust-700` (primary) | `#6B1D05` | Brand primary — headings, primary buttons, gear/seal motifs, section accents |
| `rust-600` (highlight) | `#882808` | Gradient top, hover states, lighter fills |
| `rust-900` (shadow) | `#601800` | Gradient bottom, pressed states, deep backgrounds |
| `ink` | `#000000` | Body copy on light surfaces, line art |
| `paper` | `#FFFFFF` | Default surface |
| `graphite` | `#707070` | Secondary text, dividers, muted UI |

The palette is deliberately narrow. Two extensions are permitted and must be defined in the design step, not invented mid-build: a near-black surface for dark sections (suggest `#0F0B09`, warm-shifted rather than neutral black, so it sits under the rust) and a warm off-white (suggest `#FAF7F5`) for alternating light sections. A single accent outside the rust family may be introduced only if the design review proves the site cannot signal interactive states without it.

#### Decisions recorded (2026-10-13)

The design step (CONDUIT) and the Phase 0 build settled these. They are part of the canonical palette now.

| Token | Hex | Role |
| --- | --- | --- |
| `ember` | `#E4572E` | The single accent outside the rust family: CTAs, active states. Accepted because the design review showed interactive states need it. |
| `bone` | `#FAF7F5` | The warm off-white extension. The PRD's `paper` stays `#FFFFFF`. |
| `obsidian` | `#0F0B09` | The warm near-black extension for dark sections. |
| `ink-900`, `bark-700`, `bark-800`, `stone-300`, `stone-500` | `#12100E`, `#4A2E22`, `#3A2218`, `#D6CCC6`, `#8E8078` | Supporting warm neutrals from the design output. |

Contrast was computed, not eyeballed. `ember` fails body text on light surfaces (3.45–3.68:1) and white on `ember` is 3.68:1, so buttons on `ember` use black or `obsidian` text. `stone-500` fails body text on light surfaces (3.81:1). `rust-600` on `obsidian` is 2.2:1, so focus rings on dark sections use `ember`. These rules live in `CLAUDE.md` under "Brand tokens".

### Logo usage

- The seal is the mark. Do not redraw, recolour, restretch or flatten it.
- Minimum display size 48px; below that, use a simplified favicon derivation (gear ring plus bulb, no text).
- Clear space on all sides equal to 25% of the seal's diameter.
- On rust backgrounds, use a white-knockout version — this needs producing, and is listed as a content gap.
- A horizontal lockup (seal plus "FETSA" wordmark) is needed for the header; producing it is a design-step task.

### Typography direction

The seal's arced text is bold, tightly tracked, all-caps and technical. The type system should echo that without copying it:

- **Display / headings**: a confident geometric or neo-grotesque sans with real weight at 700–900 — candidates: Satoshi, General Sans, Clash Display, Space Grotesk. Set large, tight tracking, occasional all-caps.
- **Body**: a highly legible neutral sans at 400–500 — candidates: Inter, General Sans, Geist.
- **Accent / technical**: a monospace for metadata, year labels, counters and technical metadata — candidates: JetBrains Mono, Geist Mono. This carries the engineering flavour cheaply.
- Self-host all fonts as WOFF2 with `font-display: swap`; no render-blocking third-party font requests. Maximum two families plus one mono.
- Poppins is explicitly retired — it belongs to the FOSA-era site.

**Decision (2026-10-13):** display **Archivo** (variable, 100–900), body **IBM Plex Sans** (variable, 100–700), mono **IBM Plex Mono** (400 and 500). Two families plus one mono, self-hosted as Latin-subset WOFF2 with metric-matched fallbacks so the swap causes no layout shift.

### Voice

Direct, warm, student-to-student. Short sentences. Confident without institutional stiffness — the site should sound like a capable student body, not a university press office or a chartered professional institution. Avoid "We are pleased to announce", avoid corporate filler, avoid exclamation marks.

## Design Direction & Motion Principles

Four references survived review. Each contributes one thing and nothing more.

| Reference | What we take |
| --- | --- |
| [Locomotive — L.I.S.A.](https://lisa.locomotive.ca/en) | The motion ceiling. Smooth scroll, scroll-pinned sequences, choreographed reveals. This defines how the site *feels*. |
| [VCU School of the Arts](https://arts.vcu.edu/) | Identity confidence — a single faculty owning a bold colour system, with accent colour and hover differentiation between sections |
| [Imperial College Union](https://www.imperialcollegeunion.org/) | The community model — events and merchandise presented together as one living student experience |
| [Manchester Students' Union](https://manchesterstudentsunion.com/) | Scale and clarity — large type, generous blocks, nothing generic; the circular badge motif over social imagery |

The circular-badge observation from Manchester is worth pushing: our logo *is* a circle, so the seal's ring becomes a repeatable design device — rotating text rings, circular image masks, badge stamps over photography, circular section transitions.

### Motion system

Motion is the differentiator of this site, not decoration. Rules:

- **Smooth scroll is global.** Lenis (or GSAP ScrollSmoother) drives the page; everything else hangs off it.
- **GSAP + ScrollTrigger owns scroll-linked motion**: pinned sections, horizontal scroll sequences, progress-driven reveals, parallax, counters, the hero sequence.
- **Framer Motion owns component and route motion**: page transitions, modals, card hovers, staggered list entrances, layout animations.
- Never animate the same element with both libraries. If a component needs both, the scroll trigger sets state and Framer Motion renders the response.
- **Hero rule**: the home hero must present one deliberate, memorable scroll sequence — not four competing effects.
- **Performance rule**: animate `transform` and `opacity` only. No layout-triggering properties in scroll handlers.
- **Restraint rule**: at most one pinned scroll sequence per page, and interior pages use lighter motion than the home page.
- **`prefers-reduced-motion`**: honoured globally. Reduced mode disables smooth scroll, pinning and parallax, and replaces reveals with instant or short fades. The site must be fully usable and still look intentional in this mode.

These are the principles. The full choreography — motion tokens, the seven signature moments, per-page intensity and the performance guardrails — is specified in the Motion & Animation Specification section, which together with this one forms the binding brief for the design step.

### Layout principles

Large type. Generous vertical rhythm. Full-bleed imagery with rust overlays rather than small boxed thumbnails. Alternating light/dark sections to create pace. Asymmetry over centred symmetry. Content-heavy pages (Resources, News, Events archive) use a tighter, calmer grid — the drama lives on Home, Our Story and Gallery.

### Explicitly avoid

These came directly out of the reference review and are hard constraints:

- Anything that reads as a WordPress theme — boxed three-column card rows, generic slider hero, stock-photo chrome.
- The corporate professional-body look (ASME, IMechE, IET, AIAA were all rejected): navy palettes, dense mega-menus, stock business photography, brochure tone.
- Flat, un-layered pages with no depth or motion (the Academy of Art rejection).
- Text-wall pages (the Michigan Past Presidents rejection) — archival content becomes cards, not paragraphs.
- Utilitarian internal-tool aesthetics (the Skule and VSETH rejections) — no bare link lists as a page's main content.
- Motion so abstract that navigation becomes confusing (the Obys rejection) — every animated section must still answer "where am I and what is this" within three seconds.

## Information Architecture & Routes

| Route | Page | Priority | Notes |
| --- | --- | --- | --- |
| `/` | Home | P0 | The showcase page; hero scroll sequence lives here |
| `/about` | About | P0 | Faculty + association, mission, structure |
| `/story` | Our Story | P1 | FOSA → FETSA history, scroll-driven timeline |
| `/leadership` | Leadership — current cabinet | P0 | Defaults to newest cabinet year |
| `/leadership/:year` | Cabinet by year | P0 | e.g. `/leadership/2026`, `/leadership/2025` |
| `/clubs` | Clubs & Committees | P1 | Sub-groups under FETSA |
| `/events` | Events | P0 | Upcoming + past archive |
| `/events/:slug` | Event detail | P1 | Full detail, share, add-to-calendar |
| `/gallery` | Gallery | P1 | Curated photography, lightbox |
| `/resources` | Resources | P1 | Downloads: papers, handbooks, constitution |
| `/news` | News & Announcements | P2 | Short-form updates |
| `/news/:slug` | News article | P2 |  |
| `/get-involved` | Get Involved | P1 | Join, volunteer, elections, contact form |
| `/shop` | Merchandise | P2 | Catalogue only in v1, no checkout |
| `/contact` | Contact | P0 | Form + direct contacts + socials |
| `*` | 404 | P0 | Branded, with useful routes |

P0 ships in the first release. P1 follows immediately after. P2 can launch as a stub with a "coming soon" state if content is not ready, but the route and layout must exist.

### Navigation model

**Primary header** (desktop): Logo lockup left; links right — About, Leadership, Events, Gallery, Resources; a rust CTA button for Get Involved. The header is transparent over the hero and gains a solid background on scroll.

**Mobile**: full-screen overlay menu, opened by a circular button that echoes the seal. Menu items animate in staggered, large type. Include socials and a contact line in the overlay footer.

**Footer** (every page): four columns — association (About, Story, Leadership, Clubs), student life (Events, Gallery, News, Shop), resources (Resources, Get Involved, Contact), and a brand column with the seal, a one-line description, socials and the university attribution. Bottom bar carries copyright, a credit line, and links to any policy pages.

### URL and content rules

- Lowercase, hyphenated slugs. No trailing slashes. No query-string state for anything that should be shareable.
- `/leadership` renders the newest cabinet from data and does not hardcode a year.
- Year routes are canonical and shareable: a past officer can send `/leadership/2024` directly.
- Every P0/P1 route must render meaningful content or an intentional empty state — never a blank page or a spinner with no fallback.

## Page Specifications — Core Pages

### Home (`/`)

The page that has to land the "wow". Sections, in order:

1. **Hero** — full-viewport. The seal or its gear ring as a motion element, oversized display type ("Faculty of Engineering and Technology Students Association" resolved into a short, punchy line), and one deliberate scroll-linked sequence: the ring rotates and scales as the headline resolves, transitioning into the next section. Scroll cue at the base.
2. **Identity statement** — two or three sentences on what FETSA is, set large, revealed on scroll.
3. **By the numbers** — animated counters: students represented, clubs, events run, years active. Numbers must be real; placeholders are flagged, not invented.
4. **What FETSA does** — the pillars of the association (representation, welfare, academics, events, mentorship, industry links) as a pinned horizontal sequence, each pillar carrying its own accent treatment. This is the section that answers "why does this association matter" without a wall of text.
5. **Upcoming events** — two or three event cards pulled from the events data, with a link to `/events`. Falls back to "recent events" when nothing upcoming.
6. **Leadership teaser** — the current cabinet as a short card row with a link to `/leadership`.
7. **Gallery strip** — a parallax or marquee band of curated photography linking to `/gallery`.
8. **Merch teaser** (conditional) — only if merchandise exists; otherwise this slot is omitted, not left empty.
9. **CTA band** — full-bleed rust section: join FETSA / get involved.

### About (`/about`)

Who FETSA is today. Sections: hero with a short statement; what the association does (the same pillars the home page introduces, expanded — representation, welfare, academics, events, mentorship, industry links); how it is structured (executive, congress/council, class and course representation — rendered as a diagram, not a paragraph); what the Faculty of Engineering and Technology covers, in a short paragraph rather than a programme catalogue — the university's own site owns that detail; the relationship between the association and the faculty; mission and values; a link block to Leadership, Clubs and Get Involved.

### Our Story (`/story`)

The FOSA → FETSA narrative, built as a scroll-driven vertical timeline — this is the second-most-animated page after Home. Beats: the faculty as Faculty of Science and FOSA's era; the rename to Faculty of Engineering and Technology and what drove it; the transition to FETSA; what the new identity means (the gear, the bulb, the USB filament); where the association is heading.

Each beat is a pinned or progress-revealed panel with a year marker in mono type, a headline, two or three sentences, and imagery where it exists. Where photography is missing, the panel uses typographic and geometric treatment rather than a placeholder box. Dates and specifics must be confirmed — see the content gaps section.

### Leadership — Cabinet (`/leadership`, `/leadership/:year`)

The institutional-memory page, and explicitly card-based.

- **Year selector** — a horizontal rail or scroll-snapping strip of years in mono type (2026, 2025, 2024…), current year selected by default. Changing year changes the route and animates the card grid out and in via Framer Motion layout animation.
- **Cabinet grid** — one card per officer: portrait, name, role, course and year of study, term year, and optional short bio and socials. Cards animate in staggered. Hover/tap reveals detail (bio, contact) — either an expanded card state or a modal.
- **Ordering** — executive roles first (President, Vice President, General Secretary, Treasurer…), then the wider cabinet, ordered by a `rank` field in data rather than by array position.
- **Missing portraits** — fall back to a branded monogram tile using the seal's ring and the officer's initials. Never a grey silhouette.
- **Empty years** — a year with no data is simply absent from the selector; the route renders a branded "no records for this year" state with a prompt to contribute.
- The page must support an unlimited number of years with zero code changes.

## Page Specifications — Supporting Pages

### Clubs & Committees (`/clubs`)

The sub-groups under FETSA — technical clubs, coders club, committees, departmental societies. Card grid with logo or monogram, name, one-line purpose, category tag and contact/social link. Filter by category (club, committee, departmental society). Each card expands in place rather than routing to its own page in v1. Include a "start a club" CTA linking to Get Involved.

### Events (`/events`, `/events/:slug`)

Index splits into **Upcoming** and **Past**. Upcoming cards carry date block, title, venue, category tag and a CTA. Past events collapse into a leaner archive grid, filterable by year and category. Empty upcoming state is branded and points to the archive.

Detail page: hero image, title, date/time, venue, description, gallery of that event where photos exist, related events, share buttons and an "add to calendar" link generated as an `.ics` download or a Google Calendar URL. Event detail pages are the most likely thing to be shared into WhatsApp groups, so their Open Graph images and titles matter more than any other page's.

### Gallery (`/gallery`)

Curated photography from FETSA and FOSA-era events. Masonry or justified grid, grouped by event or year, with a lightbox (keyboard navigable, swipeable on touch, focus-trapped). Images lazy-load with blurred placeholders and fixed aspect ratios to prevent layout shift. This page is the heaviest on the site, so it enforces the image pipeline strictly: no image over 250KB, all WebP, all responsive.

### Resources (`/resources`)

Downloads and links: past papers, course handbooks, the FETSA constitution, forms, orientation guides, useful university links. Grouped by category with search or filter, each item showing title, type, file size and download action. A clean, calm page — minimal motion, maximum scanability. File size must be shown; students on metered data need to know before tapping.

### News & Announcements (`/news`, `/news/:slug`)

Short-form updates, distinct from events. Index is a reverse-chronological card list with category tags and a featured lead item. Detail is a readable article layout: max \~70ch measure, generous type, author and date, share actions and related items. Ships as a stub with layout and one seed post if content is not ready.

### Get Involved (`/get-involved`)

How to join, volunteer, run for office, or start a club. Sections: why get involved; membership and how to join; open roles and volunteering opportunities; elections — how they work and when; a working interest form (name, programme, year of study, interest area, message). Form posts to a serverless function or a form service; success and error states are designed, not default browser alerts.

### Merchandise (`/shop`)

Catalogue only in v1 — no cart, no payments. Product cards with photography, name, price in UGX, available sizes/variants, and an order action that opens WhatsApp with a prefilled message or routes to the contact form. Imperial College Union's pairing of merch with events is the model: cross-link merch to the events it belongs to. If no merchandise exists yet, this route ships as a branded "coming soon" with a notify action.

### Contact (`/contact`)

General contact form, direct emails for key roles, physical location (faculty building) with a static map image rather than an embedded map iframe, social links, and office hours if they exist. Form validation is inline and accessible; submission states are designed.

### 404 (`*`)

Fully branded. Oversized type, a nod to the gear/bulb motif, a short human line, and links to the five most useful routes. No default framework error page, ever.

## Motion & Animation Specification

Motion is the product here, not a finish applied at the end. A visitor should form an opinion about this site inside the first three seconds of scrolling, and that opinion should be "someone built this deliberately." Every page below has its motion defined before it has its markup.

The two engines, and the line between them:

- **GSAP + ScrollTrigger** owns anything tied to scroll position or a timeline — pinned sequences, progress-driven reveals, parallax, SVG drawing, text splitting, counters, horizontal sections.
- **Motion** (the library formerly called Framer Motion) owns anything tied to React state or presence — route transitions, layout animation, hover and tap, staggered mounts, modals, the year-switch on the cabinet grid.
- **Lenis** is the single scroll authority. GSAP's ScrollTrigger is synced to it; nothing else listens to raw scroll events.

As of GSAP 3.13 the full plugin set is free, so ScrollTrigger, ScrollSmoother, SplitText, DrawSVG, MorphSVG, Flip, Observer and MotionPath are all available to this build with no licence cost.

### Motion tokens

Defined once, used everywhere. No ad-hoc durations or easings in components.

| Token | Value | Use |
| --- | --- | --- |
| `dur.instant` | 0.15s | Hover, tap, focus states |
| `dur.quick` | 0.35s | Micro-interactions, tooltips, small reveals |
| `dur.base` | 0.6s | Standard element reveals |
| `dur.slow` | 0.9s | Hero beats, large-scale section entrances |
| `dur.epic` | 1.4s | Signature moments only — the hero sequence |
| `ease.out` | `cubic-bezier(0.16, 1, 0.3, 1)` | The default for anything entering |
| `ease.inOut` | `cubic-bezier(0.65, 0, 0.35, 1)` | Transitions between two states |
| `ease.spring` | Motion spring: stiffness 260, damping 28 | Cards, layout shifts, anything tactile |
| `stagger.tight` | 0.04s | Character and word reveals |
| `stagger.base` | 0.08s | Card grids, list items |
| `distance.rise` | 40px | Standard upward reveal travel |
| `distance.drift` | 120px | Parallax travel over a full section |

### Signature moments

Seven moments carry the site. Everything else is supporting motion.

**1. The home hero — the seal sequence.** The single most important animation in the build. On load: the gear ring draws itself with DrawSVG while the headline resolves via SplitText, characters rising with `stagger.tight` and `ease.out`. On scroll, the ring pins and rotates with scroll progress while scaling up and out toward the viewer, the bulb filament's USB mark tracing as the ring expands, until the ring's interior becomes the full-bleed background of the next section. The transition is continuous — the visitor cannot tell where the hero ended and the next section began. Budget a dedicated build session; prototype in isolation.

**2. The rotating text ring.** The seal's arced type becomes a persistent brand device: a circular text ring ("FACULTY OF ENGINEERING AND TECHNOLOGY · STUDENTS ASSOCIATION ·") rotating slowly and continuously, its speed modulated by scroll velocity via Lenis. Appears on the hero, as a section divider, and as a hover state on the footer logo.

**3. Scroll-driven text reveals.** Headlines split by line or character and rise into place as they enter view. Body copy fades and rises as a block, never per character. Large statements use a mask-reveal (text rising from behind an invisible edge) rather than a plain fade — this single choice does more for perceived quality than any other reveal.

**4. Image mask reveals and parallax.** Photography never simply appears. Images reveal via a clip-path or scale-from-overflow mask, and drift at `distance.drift` against their container through the scroll. Rust-tinted overlays lift on entry. On the gallery and story pages, images have a subtle scale-on-scroll so the page feels alive while still.

**5. The pillars horizontal sequence.** On the home page, the "what FETSA does" pillar cards move horizontally while the section is pinned vertically — the classic ScrollTrigger horizontal scroll, with each card scaling and its accent colour saturating as it reaches centre. On mobile this degrades to a snap-scrolling carousel, not a pinned sequence. The same pattern is reusable for any future set of six-or-fewer cards.

**6. The cabinet year transition.** Switching year on `/leadership` is a Motion layout animation: the outgoing grid staggers out downward while the incoming grid staggers in, the selected year in the rail sliding with a shared `layoutId` underline. Officer cards use `ease.spring`. This is the moment that proves the archive is a feature and not a filing cabinet.

**7. Page transitions.** Route changes run a branded overlay wipe — a rust panel sweeping with `ease.inOut`, optionally carrying the seal ring — masking the unmount and mount. Scroll resets to top under the cover, ScrollTrigger refreshes, and the new page's first reveal fires as the panel clears. Transitions must never exceed 0.8s total; anything slower makes navigation feel broken rather than crafted.

### Supporting motion

- **Counters** — statistics count up on entry, once, with easing that decelerates into the final number.
- **Magnetic buttons** — primary CTAs attract the cursor slightly on approach, with the label shifting on a subtle lag. Desktop pointer only.
- **Marquee bands** — infinitely scrolling type or image strips whose direction flips with scroll direction, driven by Observer.
- **Sticky section headers** — on long content pages, section titles pin briefly and hand off to the next, giving structure to the scroll.
- **Card hover** — lift, shadow bloom, image scale at 1.04, accent underline drawing left to right. All on `dur.quick`.
- **Nav scroll state** — the header shifts from transparent to solid with a blur backdrop, and shrinks its lockup, driven by a single ScrollTrigger.
- **Mobile menu** — a full-screen overlay opening as a circular mask expanding from the trigger button, links staggering in at `stagger.base` in large type.
- **Scroll progress** — a thin rust progress line at the top of article and story pages.
- **Cursor** — optional custom cursor that grows and inverts over interactive elements. Desktop pointer only, and the first thing cut if it costs frames.

### Motion by page

| Page | Intensity | Signature elements |
| --- | --- | --- |
| Home | Maximum | Hero seal sequence, rotating ring, horizontal pillars, counters, marquee, parallax gallery strip |
| Our Story | High | Pinned timeline panels, SVG path drawing between beats, year markers counting, image masks |
| Gallery | Medium-high | Masonry entrance stagger, scale-on-scroll, lightbox with shared-element transition |
| Leadership | Medium | Year-switch layout animation, card stagger, portrait mask reveals |
| About | Medium | Text mask reveals, structure diagram drawing itself, pillar card stagger |
| Events | Light-medium | Card stagger, date-block hover, filter transitions |
| Clubs | Light-medium | Card stagger, expand-in-place transition |
| News, Resources, Contact | Light | Standard reveals and hovers only — these pages are read, not performed |
| 404 | Playful | One oversized gear/bulb motion moment; it costs nothing and delights |

### Guardrails

Everything above is subject to these, without exception:

- Animate `transform` and `opacity` only. No animating layout properties in a scroll handler.
- `will-change` is applied at the start of an animation and removed at its end — never left standing on many elements.
- One pinned sequence per page maximum. Two pins fighting for the same scroll is how sites feel broken.
- Mobile drops pinning and heavy parallax by default; reveals and staggers remain. The phone experience is *clean and quick*, the desktop experience is *cinematic*.
- `prefers-reduced-motion` disables smooth scroll, pinning, parallax, marquees, counters and the custom cursor, and replaces reveals with 0.2s opacity fades. The site must still look designed in this mode — test it as a first-class state, not an afterthought.
- Every animated section must remain legible if JavaScript fails: content is visible by default, and animation removes it into a starting state rather than depending on JS to reveal it.
- Frame budget: 60fps on a mid-range Android. If a moment cannot hold it, the moment is simplified — the hero sequence included.

### Implementation patterns

- Use `@gsap/react`'s `useGSAP()` hook for every GSAP animation; it handles `gsap.context()` scoping and cleanup automatically and prevents the leaked-ScrollTrigger class of bug across route changes.
- Register plugins only in a single `lib/gsap.ts` module, which exports one registration function per plugin. Each route chunk calls only the registrations it needs, which reconciles "registered once" with the performance budget's "per-route rather than globally".
- Sync Lenis to GSAP's ticker; call `ScrollTrigger.refresh()` after route transitions, after fonts load, and after images with unknown dimensions settle.
- Reusable motion wrappers live in `components/motion/` — `<Reveal>`, `<SplitHeading>`, `<Parallax>`, `<Counter>`, `<Marquee>`, `<MagneticButton>`, `<PageTransition>`. A page component should never contain raw timeline code; it composes wrappers.
- Every wrapper reads the reduced-motion preference internally, so no page has to remember to handle it.

## Content Model & Data Layer

v1 ships content as typed data files in the repo — no CMS, no database. Every list on the site reads from these; nothing is hardcoded into JSX. Content lives in `src/data/` as TypeScript modules exporting typed arrays, so the compiler catches a malformed record before it reaches the page.

### Core types

```markdown
CabinetYear   { year, theme?, officers: Officer[] }
Officer       { id, name, role, rank, course?, yearOfStudy?, year, bio?, photo?, socials?, email? }
Pillar        { id, title, summary, accent, icon?, body? }
EventItem     { slug, title, date, endDate?, venue, category, summary, body?, cover?, gallery?, status }
NewsItem      { slug, title, date, author?, category, excerpt, body, cover? }
Club          { id, name, category, purpose, logo?, contact?, socials? }
ResourceItem  { id, title, category, fileType, fileSizeKB, url, updatedAt }
GalleryItem   { id, src, alt, width, height, eventSlug?, year, caption? }
Product       { id, name, priceUGX, images, variants?, eventSlug?, available }
```

### Rules

- `rank` on `Officer` drives cabinet ordering; array order is never relied upon.
- `accent` on `Pillar` is a token name from the section accent set, never a raw hex in a component.
- `course` on `Officer` is a free-text label shown on the cabinet card — there is no course or department entity in the data model.
- Every image reference carries `width`, `height` and `alt`. Missing `alt` should fail lint, not ship.
- Dates are ISO strings; formatting happens in one shared utility, never inline.
- `status` on `EventItem` is derived from the date at runtime, not stored stale.
- Slugs are stable and never regenerated from titles at build time — renaming a title must not break a shared URL.

### Adding a new cabinet year

The test of this model: adding the 2027 cabinet must require exactly one action — appending a `CabinetYear` object to `src/data/cabinets.ts` with its officers and portrait paths. The year selector, routes, ordering and archive all follow automatically. If any code change is needed, the implementation is wrong.

### When Supabase enters

Not in v1. Supabase becomes worthwhile only when a non-technical FETSA officer needs to publish without touching the repo — realistically once a handover happens. When that time comes: keep the same type shapes, move `events`, `news` and `gallery` to tables first (the highest-churn content), leave `cabinets` and `pillars` in the repo, and introduce a thin data-access layer now — all pages read through `src/lib/content/*` functions rather than importing data modules directly — so the swap is one file per entity, not a rewrite.

### Consent and privacy

Officer portraits and names, and student faces in gallery photography, are personal data. The build must include a documented route for someone to request removal (an email on the contact page is sufficient), and any photo where consent is unclear stays out of the repo. This is a real constraint, not boilerplate — the legacy image folder was never collected with a website in mind.

## Technical Architecture & Conventions

### Stack

| Layer | Choice | Rationale |
| --- | --- | --- |
| Build | Vite | Your stack; fast HMR, simple static output for Vercel/Cloudflare |
| Language | TypeScript (strict) | Typed content model is the backbone of this build |
| UI | React 18+ | Your stack |
| Routing | React Router | Your stack; client-side routing with data-driven params |
| Styling | Tailwind CSS v4 | Your stack; brand tokens defined in the Tailwind theme, never ad-hoc hex. **Deviation (2026-10-13):** v4 is CSS-first, so tokens live in `src/styles/tokens.css` (`@theme`) instead of `tailwind.config`; "Tailwind token" elsewhere in this document means that file. |
| Components | shadcn/ui, selectively | Use for dialog, sheet, tabs, accordion, form primitives — restyled to brand, not used as a look |
| Scroll motion | GSAP + ScrollTrigger | Scroll-linked sequences, pinning, parallax |
| Smooth scroll | Lenis | Drives GSAP; single scroll authority |
| Component motion | Framer Motion | Route transitions, layout animation, hover/tap, staggers |
| Carousels | Swiper.js | Only where a real carousel is needed (gallery, merch); not as a hero pattern |
| Forms | React Hook Form + Zod | Typed validation shared with the content schemas |
| Icons | Lucide | Consistent, tree-shakeable |
| Data (future) | Supabase | Deferred; see the content model section |

### Rendering model

SPA with client-side routing is acceptable for v1, but the SEO and social-share requirements make pre-rendering strongly preferred. Use `vite-plugin-ssg` or an equivalent static pre-render step so every route emits real HTML with its own meta tags. If pre-rendering proves fragile, the fallback is per-route meta injection plus a pre-rendered `index.html` shell — but event and news detail pages must emit correct Open Graph tags either way, since those are the pages that get shared.

### Folder structure

```markdown
src/
  assets/          fonts, logo variants, static svg
  components/
    ui/            shadcn primitives, restyled
    layout/        Header, Footer, MobileMenu, PageShell
    motion/        reusable animation wrappers (Reveal, Parallax, Counter, Marquee)
    sections/      page-level composed sections (Hero, EventsStrip, CabinetGrid)
  data/            typed content modules
  hooks/           useScrollProgress, useReducedMotion, useMediaQuery
  lib/
    content/       data-access functions (the future Supabase seam)
    utils/         formatting, slug, cn
  pages/           route components, one per route
  styles/          globals.css, tailwind layers
  types/           shared TypeScript types
```

### Conventions

- Components are function components in PascalCase files; one component per file; named exports.
- No hex values, no arbitrary spacing, no magic z-index numbers in components — everything resolves to a Tailwind token defined in `tailwind.config`.
- Animation logic lives in `components/motion/` wrappers or colocated hooks, never inline in a page component.
- All GSAP contexts are created inside `useLayoutEffect` with `gsap.context()` and reverted on unmount — no leaked ScrollTriggers across route changes.
- ScrollTrigger must be refreshed after route transitions and after images load.
- Every interactive element is keyboard reachable with a visible focus ring in the rust palette.
- No `any`. No unused exports. Lint and typecheck must pass before any commit is considered done.

### Third-party and privacy posture

No Google Fonts CDN (self-host), no analytics that requires a cookie banner in v1 (prefer Cloudflare Web Analytics or Vercel Analytics), no embedded map iframes, no chat widgets. Every third-party script added must be justified against the performance budget.

## Asset & Image Pipeline

### What we actually have

The legacy `FOSSA_WEB/images` folder holds 58 files totalling **518MB**: 54 JPGs, 2 SVGs, 1 PNG. The JPGs are unprocessed DSLR originals — **6000×4000 pixels, 12–14MB each, MPO-format**. Straight off a camera, never touched for web. At those dimensions a single photo is roughly 500× heavier than it needs to be on a phone.

This is the single biggest technical risk to the performance budget, and it is also the site's only photography.

### Conversion plan

Every photograph is processed before it enters the repo. Target ladder per image:

| Variant | Width | Format | Quality | Expected size |
| --- | --- | --- | --- | --- |
| `sm` | 640px | WebP | 78 | 30–60KB |
| `md` | 1280px | WebP | 80 | 90–160KB |
| `lg` | 1920px | WebP | 80 | 180–320KB |
| `blur` | 24px | WebP or inline base64 | 40 | < 1KB |

A 12MB original becomes roughly 200–300KB at `lg` — a reduction of about 97–98%. The full 518MB library should land under 20MB once curated and converted, and only the curated subset ships.

Rules:

- **No image over 250KB ships**, at any breakpoint, with the single exception of a hero image capped at 400KB.
- Originals never enter the git repository. They stay on local disk (and ideally a backup drive); `*.JPG`, `*.jpeg`, `*.tif` and `*.png` over 500KB are gitignored.
- Every shipped image is WebP with explicit `width`/`height` attributes and a blur or solid-colour placeholder, so cumulative layout shift stays at zero.
- Filenames are descriptive and slugged — `orientation-2025-hero.webp`, not `DSC_0026.webp`.
- `loading="lazy"` and `decoding="async"` everywhere except the hero image, which is eagerly loaded and preloaded.
- Art direction matters: a 3:2 DSLR frame cropped to a 16:9 hero or a 1:1 card must be cropped deliberately, not squashed by CSS `object-fit` alone. Crops are a design-step decision.

### Curation comes before conversion

The 54 photos are FOSA-era. Before anything is converted, each is triaged into keep (usable, on-brand, consent clear), archive (historical value, Our Story only), or drop (old branding, poor quality, unclear consent). Expect fewer than 25 to survive. Converting all 54 before triage wastes effort on images that will never ship.

### Tooling — confirmed available

I checked both environments. **Yes, I can do this conversion.**

| Environment | ImageMagick | Python + Pillow (WebP) | ffmpeg | Node |
| --- | --- | --- | --- | --- |
| Your computer | 6.9.11 | Pillow 12.3.0, WebP enabled | 4.4.2 | v22 |
| Cloud workspace | present | Pillow 12.2.0, WebP enabled | present | v22 |

Because the folder is connected, the whole conversion runs **on your machine** — nothing uploads, nothing downloads, and 518MB never crosses the network. A Pillow script walks the source folder, generates the four-variant ladder per image, writes to a new output folder beside the originals, and prints a before/after size report.

For the ongoing build, `vite-imagetools` or `sharp` in a prebuild step handles any new photography, so the pipeline is repeatable rather than a one-off cleanup.

### Other assets

- **Logo**: the seal ships as SVG. Needed variants — full colour, white knockout, monochrome rust, simplified favicon mark, and a horizontal lockup. Currently we only hold the raster seal, so vectorising it is a design-step task.
- **Fonts**: self-hosted WOFF2, subset to Latin, preloaded for the display face only.
- **Open Graph images**: 1200×630 per shareable route. Generate a branded template rather than reusing photography, since event pages are the most-shared surface.

## Performance, Accessibility & SEO Targets

These are gates, not aspirations. A phase is not complete until the pages it touched meet them.

### Performance budget

| Metric | Target | Hard ceiling |
| --- | --- | --- |
| Lighthouse performance (mobile) | ≥ 90 | 85 |
| Largest Contentful Paint (mobile, 4G) | < 2.0s | 2.5s |
| Interaction to Next Paint | < 200ms | 300ms |
| Cumulative Layout Shift | 0 | 0.05 |
| Initial JS bundle (gzipped) | < 180KB | 250KB |
| Home page total weight | < 1.2MB | 1.5MB |
| Any single image | < 250KB | 400KB (hero only) |

How we hold the line: route-level code splitting via `React.lazy`; GSAP and Swiper imported only on routes that use them; ScrollTrigger plugins registered per-route rather than globally; fonts subset and preloaded; no unused shadcn components in the bundle; a `vite-bundle-visualizer` check before each phase closes.

### Accessibility — WCAG 2.2 AA

- Colour contrast: rust `#6B1D05` on white passes AA comfortably for text; **white on rust must be verified at every size**, and rust-on-rust tints are forbidden for text.
- Every interactive element reachable and operable by keyboard, with a visible focus ring that meets the focus-appearance criterion.
- Skip-to-content link on every page.
- Modals, the mobile menu and the gallery lightbox trap focus, close on `Escape`, and restore focus to their trigger.
- Landmarks and heading order are correct — one `h1` per page, no skipped levels.
- All imagery has meaningful `alt`; decorative elements are `aria-hidden`.
- Motion: `prefers-reduced-motion` is honoured globally, including smooth scroll, pinning, parallax and counters. No content may be reachable *only* through an animation.
- Forms: labels tied to inputs, errors announced, never colour-only error signalling.
- Target size: interactive controls at least 24×24px, 44×44px for primary touch actions.

### SEO & sharing

- Unique `title` and `meta description` per route, generated from content data.
- Open Graph and Twitter card tags on every route; event and news detail pages get their own images — these are what appear when a link is dropped into a WhatsApp group.
- `sitemap.xml` generated at build time from the route table and content data; `robots.txt` present.
- Structured data: `Organization` on the home page, `Event` on event detail pages, `BreadcrumbList` on nested routes.
- Canonical URLs on every page. Semantic HTML throughout — `nav`, `main`, `article`, `section`, `time`.

### Verification

Each phase closes with: a production build, Lighthouse run on mobile emulation for the touched routes, a keyboard-only pass, a `prefers-reduced-motion` pass, and a check at 360px width. Results recorded in the PR description. Claude Code should treat a failing budget as a blocking bug, not a follow-up ticket.

## The Design Step — Claude Design, superpowers & impeccable

This PRD is approved, then designed, then built. The design step sits between them and produces the prototype Claude Code builds against. Skipping it means the build invents visual decisions one component at a time, which is exactly how a site drifts into the generic look this project rejected.

### What Claude Design receives

Feed it this document, and point it explicitly at four sections as the binding brief: **Brand Foundation** (palette, logo, typography direction, voice), **Design Direction & Motion Principles** (the four references, what to avoid), **Motion & Animation Specification** (the seven signature moments and the motion tokens), and **Page Specifications**. Also hand it the logo file — it is the only real asset and the whole system derives from it.

### What the design step must output

Not pictures — a buildable system. The handoff is complete when it contains:

1. **Token set** — final colour tokens including the two palette extensions (dark surface, warm off-white) and the section accent set used by the pillars, type scale with named steps, spacing scale, radii, shadows, and the motion tokens resolved to real values.
2. **Typography decision** — the display, body and mono families chosen and specimen'd, not a shortlist.
3. **Component inventory** — buttons (all states), cards (officer, event, pillar, club, product), form controls, navigation, footer, tags, year rail, lightbox chrome, empty states, each with hover, focus, active, disabled and loading states drawn.
4. **Page layouts** — at minimum Home, Leadership, Events index and Our Story, at 360px and 1440px. Home should also show the hero sequence as keyframes: start, mid-scroll, end.
5. **Motion annotations** — each section labelled with which signature moment applies, what triggers it, and its token values. A design that does not say how it moves is not finished for this project.
6. **Logo derivatives** — vector seal, white knockout, monochrome, favicon mark, horizontal lockup.

The prototype should be code-shaped (React + Tailwind) rather than a flat mockup, so Claude Code inherits real markup and classes instead of reinterpreting an image.

### Where superpowers and impeccable come in

Both skill sets earn their keep at the two points where quality is normally lost: the divergence at the start of design, and the drift across long build sessions. Use them in both places, not just in the code phase.

**During design**

- **Divergence before convergence.** Use superpowers' brainstorming to generate three genuinely different visual directions off the same brand foundation — for example, one editorial and type-led, one photographic and immersive, one geometric and seal-driven — before committing to one. Judge them against the reference picks and the "explicitly avoid" list, then converge deliberately. The failure mode here is accepting the first direction because it looks fine.
- **Plan the design as a sequence.** Tokens, then components, then layouts, then motion annotation. Planning at that level keeps the design session from producing five beautiful pages with no reusable system underneath.
- **Critique with impeccable before accepting.** Run a structured critique pass over each direction and the final system, checking it against the hard constraints in this document rather than against taste: palette discipline, contrast at every text size, the avoid-list, 360px viability, whether each page's motion is actually specified, and whether components have all their states.
- **Verify the constraints numerically.** White-on-rust contrast, minimum target sizes, and type scale legibility at 360px should be checked, not eyeballed. A design that fails contrast is a design that will fail the accessibility gate three phases later, when it is expensive.

**During the build**

- **Plan at phase level, execute at task level.** Run the planning workflow once per phase from the phase table, not once per file.
- **Close every phase with a verification pass** against that phase's exit criteria plus the performance, accessibility and motion guardrails. Treat this as a gate, not a formality.
- **Guard against visual drift explicitly.** The most likely failure across long sessions is regression toward boxed card grids and default spacing. Keep the brand tokens, the motion tokens and the avoid-list in context for any visual work, and have the review pass check for drift by name.
- **Verify motion, not just markup.** A review that only reads code will pass a page whose animation never fires. Each phase's check should include: does the reveal trigger, does it fire once, does it clean up on unmount, does reduced-motion produce a sensible result, does it hold frames on a mid-range device.

Adapt the specific commands to whatever surface those skills expose in your setup — what matters is that each capability is used at the right moment: divergence early, structured critique before acceptance, and verification at every phase boundary.

### Design acceptance criteria

The build does not start until the design output satisfies all of these:

- Every colour used resolves to a named token, and white-on-rust contrast is verified at body and small sizes.
- Type families are chosen, licensed for self-hosting, and specimen'd at both breakpoints.
- Every component shows all its states.
- Home, Leadership and one content-heavy page are laid out at 360px and 1440px.
- The hero sequence is storyboarded in at least three keyframes.
- Each page section carries a motion annotation.
- Nothing in the output resembles an item on the avoid-list.

## Build Phases & Milestones

Eight phases, each sized to be a self-contained agentic session with a reviewable outcome. Nothing in a later phase starts before the previous phase's exit criteria are met.

| Phase | Scope | Exit criteria |
| --- | --- | --- |
| **D — Design** | Claude Design against this PRD: three directions explored, one chosen, tokens, components, layouts, motion annotations, logo derivatives | Every item in the design acceptance criteria met; prototype is code-shaped and handed to the build |
| **0 — Foundations** | Vite + React + TS scaffold, Tailwind with brand and motion tokens, ESLint/Prettier, router shell, folder structure, CLAUDE.md, git init | `npm run build` and typecheck pass; empty routed pages render; tokens resolve |
| **1 — Assets** | Image triage, WebP conversion of the curated set, logo SVG variants, fonts self-hosted | Curated images in repo, all under 250KB; originals gitignored; fonts loading with no layout shift |
| **2 — Design system** | Typography scale, colour tokens, buttons, cards, form controls, section shells | A `/styleguide` dev-only route renders every primitive in light and dark, keyboard-navigable |
| **3 — Motion foundation** | Lenis + GSAP setup, `useGSAP` patterns, the motion wrapper library (`Reveal`, `SplitHeading`, `Parallax`, `Counter`, `Marquee`, `MagneticButton`, `PageTransition`), reduced-motion handling | Wrappers demoed on `/styleguide`; no ScrollTrigger leaks across routes; reduced-motion verified; 60fps on a real mid-range device |
| **4 — Shell** | Header, mobile overlay menu, footer, route transitions, 404 | Navigation works across all routes; transition under 0.8s; scroll and ScrollTrigger reset correctly on route change |
| **5 — Data layer** | Content types, `src/data` modules seeded with real content, `lib/content` access functions | Types compile strict; every P0 page can read its data; adding a cabinet year requires no code change |
| **6 — Hero sequence** | The signature seal sequence, prototyped in isolation then integrated | Runs at 60fps on mid-range Android; degrades cleanly under reduced motion; readable with JS disabled |
| **7 — Core pages** | Home with the pillars sequence, About, Leadership with year routes and the year-switch transition | All P0 routes complete against spec; Lighthouse budget met on each |
| **8 — Supporting pages** | Events + detail, Gallery + lightbox, Resources, Get Involved, Contact, Clubs | Forms submit and handle errors; lightbox accessible; Gallery meets the image budget |
| **9 — Story, News, Shop** | Our Story scroll timeline, News index + article, Shop catalogue | P1/P2 routes live or shipping as designed stubs |
| **10 — Hardening & launch** | SEO metadata, sitemap, OG images, structured data, full a11y pass, cross-browser and real-device testing, deploy | All budgets green; deployed to production; real-device pass on a mid-range Android |

### Sequencing notes

- Phase D is not optional and not a formality — the build inherits its tokens and component states directly. Everything downstream is cheaper because of it.
- Phase 1 runs before any page work because every page decision depends on knowing which photography survives.
- Motion gets its own phase (3) *before* any page is built. Building pages first and animating them afterwards is how motion ends up bolted on, inconsistent, and leaking ScrollTriggers. The wrappers come first; pages then compose them.
- The hero sequence (phase 6) is the highest-risk item in the build and is deliberately separated from the rest of the home page. Prototype it standalone, prove the frame rate, then integrate.
- Content can lag code: pages ship with real structure and designed empty states, then content fills in. What must not lag is the data model.

## Working With Claude Code

This PRD is the contract. It lives in the repo at `docs/PRD.md` and is the document any agent reads before writing code.

### CLAUDE.md — what it must contain

A `CLAUDE.md` at the repo root, kept short and operational (the PRD holds the detail):

- Project one-liner and a pointer to `docs/PRD.md` as the source of truth.
- Commands: dev, build, preview, lint, typecheck, and the image-conversion script.
- The brand tokens, verbatim, so no agent ever guesses a colour.
- Hard rules: no raw hex in components, no `any`, no image over 250KB, originals never committed, no new dependency without justification.
- The GSAP/Framer Motion division of labour and the `gsap.context()` cleanup requirement.
- Where content lives and the rule that lists read from `src/data`, never hardcoded JSX.
- The definition of done, below.

### Task granularity

One task = one reviewable unit: a component with its states, or a page section with its motion, or a data module with its types. Not "build the Leadership page" in a single shot — rather: cabinet data module → officer card with all states → year selector → grid with transitions → page assembly. Small units keep the diff readable and the regression surface small.

### Using superpowers and impeccable

Their use in the design step is specified in its own section above. In the build, they matter most where quality quietly decays — long agentic sequences.

**Standing orders (binding, not suggestions).** Every decision in this build goes through these skills:

- **impeccable** is used for every visual or UX decision: layout, typography, colour, motion, copy, new components, restyles, critiques, audits and polish. Use `shape` before building a new surface, `critique` or `audit` before accepting one, `polish` before shipping it, `animate` for motion work, and run its detector once when a UI change is finished.
- **superpowers** is used at the points this document names: brainstorming to diverge before converging on a design, one written plan per phase, a verification pass closing every phase, and root-cause debugging before any fix. If superpowers is not installed in the session, the agent says so at the start of the phase and follows this document's written procedure by hand. It does not skip the step silently.
- These skills never override this PRD. Where one suggests a colour, route, dependency or fact that needs a decision, it is escalated, not applied.

Suggested posture for the rest:

- Plan once per phase from the phase table, execute at task level. Planning per file wastes the capability; planning per project loses the thread.
- Close every phase with a structured verification pass against that phase's exit criteria *and* the performance, accessibility and motion guardrails. A phase that has not been verified is not finished.
- Have the review pass name the hard constraints explicitly — budgets, tokens, reduced-motion, keyboard access, bundle size, the avoid-list. These are the things that rot silently between sessions.
- Verify motion behaviourally, not by reading code. Does the reveal fire, fire once, clean up on unmount, behave under reduced motion, and hold 60fps on a real device.
- Keep the brand tokens, motion tokens and the "explicitly avoid" list in context for any visual work. Drift toward generic card grids and default spacing is the single most likely failure mode of this build.

### Definition of done

A task is done when all of these hold:

1. TypeScript compiles with no errors and no `any`.
2. ESLint passes with no warnings.
3. The production build succeeds.
4. The component or page renders correctly at 360px, 768px and 1440px.
5. Keyboard navigation works and focus is visible.
6. `prefers-reduced-motion` produces a sensible, intentional result.
7. No console errors or warnings in dev or preview.
8. No image, font or dependency added outside the budget rules.
9. The change matches this PRD — and where it deviates, the deviation is written down.

### Git conventions

- Conventional commits: `feat:`, `fix:`, `refactor:`, `perf:`, `chore:`, `docs:`, `style:`.
- One phase per branch, e.g. `phase/7-core-pages`; tasks are commits within it. All phase changes are made on that branch (never directly on `main`) and the branch is pushed as the work progresses; it merges into `main` after the phase's verification pass and sign-off.
- PR description states what changed, which exit criteria were verified, and the Lighthouse numbers for touched routes.
- **No AI attribution.** Commit messages and PR descriptions never carry `Co-Authored-By`, "Generated with Claude Code", or any mention of an AI tool as author or co-author. a `commit-msg` hook strips trailers and a `pre-push` hook blocks any push that contains one (`.githooks/`, enabled by `npm install`). `.claude/` is gitignored, so Claude Code's own attribution-off setting is local to each machine.
- Never commit: originals, `.env` files, `node_modules`, build output, or any photo whose consent is unclear.

### What an agent must not decide alone

Escalate rather than improvise: adding a colour outside the palette, adding a page not in the route table, adding a dependency, changing the data model shape, or shipping placeholder text or invented statistics as if they were real content. Invented facts about FETSA — member counts, founding dates, achievements — are the one failure mode that damages the project beyond the code.

## Deployment & Environments

The site is a static build, so both targets work. Recommendation: **Cloudflare Pages as production**, Vercel as a preview/staging mirror.

The reasoning is the audience — Cloudflare's edge presence and bandwidth model suit Ugandan mobile traffic and an image-heavy site better, and it matches the deployment experience already on your stack. Running both costs almost nothing and gives a fallback if one platform has an incident during an event week.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node version | 20 or 22, pinned in `.nvmrc` and platform settings |
| Install command | `npm ci` |
| SPA fallback | Required — rewrite all unmatched routes to `/index.html` unless pre-rendering emits real HTML per route |

### Cloudflare Pages specifics

Add a `public/_headers` file for caching and security: immutable long-cache (`max-age=31536000`) on hashed assets in `/assets/*`, short cache on HTML, plus `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a Content-Security-Policy once third parties are known. Add `public/_redirects` with `/* /index.html 200` for the SPA fallback. Cloudflare Web Analytics for privacy-friendly stats with no cookie banner.

### Vercel specifics

A `vercel.json` with the SPA rewrite and matching cache headers. Preview deployments per pull request are the main value here — a shareable URL per phase means FETSA leadership can review before anything is public.

### Domains

Production should sit on a real domain rather than a platform subdomain before it is shown to the faculty — `fetsa.org`, `fetsaiuiu.org` or similar, subject to availability. A `.ug` domain reads as more institutionally credible locally and is worth checking. Until a domain is agreed, the Cloudflare Pages subdomain is fine for review. Whatever is chosen, enforce HTTPS, set the canonical host (www or apex, not both) and redirect the other.

### Repository and CI

GitHub repository under your account, with the option to transfer to a FETSA or University Coders Club organisation later — which is a reason to keep secrets out of the repo from day one. A minimal GitHub Actions workflow runs typecheck, lint and build on every pull request. Deployment itself is handled by the platform's git integration; the workflow exists to stop a broken build reaching a preview URL.

### Launch checklist

Before the site is shown publicly: real content in place of placeholders, favicon and OG images set, sitemap and robots live, 404 verified in production, forms tested end to end with a real submission, analytics confirmed receiving data, a Lighthouse run on the production URL, and a test on an actual mid-range Android phone on mobile data — not just a throttled desktop emulation.

## Risks, Open Questions & Content Gaps

### Content that does not exist yet

This is the real constraint on the build. The rebrand has produced exactly one asset — the logo.

| Gap | Needed for | Severity |
| --- | --- | --- |
| Current cabinet: names, roles, portraits, terms | Leadership (P0) | Blocking for phase 5 |
| Past cabinets (2025, 2024…) | Leadership archive — the institutional-memory objective | High; page can ship with one year but loses its point |
| Vector (SVG) logo, white knockout, horizontal lockup | Everything | Blocking for phase 1 |
| Real statistics (student numbers, clubs, events run) | Home counters | Medium — omit the section rather than invent numbers |
| FOSA → FETSA dates and the rename narrative | Our Story | Medium |
| Event history and upcoming events | Events | Medium |
| Constitution, handbooks, past papers | Resources | Medium |
| Photography with clear consent | Gallery, Home, Story | High — see below |

### Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Photography is 518MB of unprocessed DSLR originals, all FOSA-era | Performance budget blown; visuals feel dated | Triage then convert (phase 1); design must work with fewer than 25 usable photos |
| Consent for student faces was never obtained for web use | Ethical and reputational | Exclude anything unclear; documented removal route; prefer wide/ambient shots over identifiable portraits |
| Heavy motion versus low-end Android performance | The "wow" kills the experience it is meant to create | Budget gates per phase; test on a real mid-range device, not emulation; one pinned sequence per page |
| Motion drift across long agentic sessions — output slides toward generic card grids | Site ends up looking like everything we rejected | Keep the "explicitly avoid" list in context; phase-end review passes |
| The project is unofficial — FETSA has not commissioned it | Work may not be adopted; names/photos used without sanction | Treat leadership as a stakeholder early; avoid publishing real personal data publicly until someone from FETSA signs off |
| Single maintainer | Site goes stale after handover | Data-driven content, a short contributor guide, and the Supabase path documented for when a non-technical officer takes over |

### Open questions for you

1. **Official sanction** — is this being built to pitch to FETSA afterwards, or with leadership already aware? It changes how boldly we use real names and photos before launch.
2. **Cabinet history depth** — how far back can we realistically source cabinets? Two years, or the full FOSA lineage?
3. **The pillars** — what are FETSA's actual areas of work, in the association's own words? The home page's horizontal sequence, the About page and the accent set all key off this list. It replaces the departments question now that the departments page is gone.
4. **Merchandise** — does FETSA sell anything today, or is `/shop` aspirational for v1?
5. **Domain** — do you want to register one now, or launch on a platform subdomain and move later?
6. **Elections** — is there a defined cycle and process worth documenting on Get Involved?
7. **Dark mode** — full dual-theme support, or a dark-accented single theme? This is much cheaper to decide before the design step than after.

### Approval

With this PRD approved, the order is: it goes into the repo at `fetsa-website/docs/PRD.md` alongside a starter `CLAUDE.md`; you run phase D in Claude Design against the Brand Foundation, Design Direction, Motion & Animation Specification and Page Specification sections; and the image conversion runs on your machine so phase 1 assets are ready before the build begins. The design step gates everything after it — no page work starts until its acceptance criteria are met.
