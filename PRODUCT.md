# Product

<!-- impeccable:product-schema 1 -->

Source of truth is `docs/PRD.md`. This file is the durable product record for design work; where the two disagree, the PRD wins. Captured 2026-10-17 from the PRD, the repo, and Al-Farhan's answers.

## Platform

web

## Users

- **Primary: current FETSA students.** Gen Z computing undergraduates at Islamic University in Uganda, on mid-range Android phones over 3G/4G, often on metered data. They come for events, resources, who their leaders are, and how to get involved. Judged first on a 360px screen.
- **Secondary:** prospective and first-year students (what the faculty and association are, what student life looks like); faculty staff and administration (credibility check, official routes, contact).
- **Tertiary:** alumni and past cabinet members (leadership history); external partners and sponsors (legitimacy and reach).
- **Core jobs:** find out who runs FETSA this year and step back through earlier years; see what is happening on campus and add it to a calendar or share it; understand the faculty and association within two minutes on a phone; join, volunteer or run for office through a working form.

## Product Purpose

The public website of the Faculty of Engineering and Technology Students Association (FETSA), Islamic University in Uganda. The faculty was the Faculty of Science and its students' body was FOSA; the site gives the renamed association a credible public face, makes it legible to students, and preserves institutional memory by keeping every cabinet, year by year. It is also a portfolio-grade demonstration of a scroll-driven, motion-led React build.

Success: Lighthouse mobile performance at least 90 and accessibility at least 95; LCP under 2.5s; cabinet years added by data edit only; a first-time student's reaction is "this doesn't look like a university website".

## Positioning

A students' association site built by a student, for students, whose identity is its own circular seal (gear ring, lightbulb with a USB-symbol filament, ribbon) used as a repeatable device. The tone is student-to-student, not a university press office or a professional institution. Cabinet history that survives handovers is the thing a generic faculty page does not keep.

## Operating Context

- Content ships as structured data files in the repo; there is no CMS, no accounts, no checkout in v1.
- Single maintainer for now, so content must be data-driven and a new cabinet year must need no code change.
- Hosting: Cloudflare Pages (the PRD allows Vercel). Domain undecided.
- The three flagship annual events are Freshers' Gala, ICT Fest and FETSA Dinner.

## Capabilities and Constraints

- Routes are fixed by the PRD route table. Stack: Vite, React, TypeScript strict, Tailwind v4, GSAP with ScrollTrigger and Lenis for scroll motion, Motion for state and route motion.
- Budgets: initial JS under 180KB gzipped, no image over 250KB (hero 400KB, all WebP), CLS 0, WCAG 2.2 AA, `prefers-reduced-motion` honoured with a reduced state that still looks designed.
- Voice rules: direct, warm, short sentences, no exclamation marks, no "We are pleased to announce".
- Undecided product facts (record, do not invent): the association's pillars in its own words, whether merchandise exists, election cycle, domain, cabinet history depth, dark-mode scope.

## Brand Commitments

- The seal is the mark: never redrawn, recoloured, restretched or flattened. Minimum 48px, clear space 25% of its diameter. The working logo is a trace of the 640px source, approved 2026-10-17; the original vector replaces it if found.
- Palette and type are fixed in `docs/PRD.md` and `CLAUDE.md` (rust family with `ember` as the working accent; Archivo, IBM Plex Sans, IBM Plex Mono). Poppins is retired.
- The PRD's "explicitly avoid" list is binding: WordPress-theme card rows, corporate professional-body look, flat un-layered pages, text walls, bare link lists, motion so abstract that navigation is unclear.
- No cogs, blueprints or heavy-industry cues; this is a computing association.

## Evidence on Hand

- 19 curated WebP photos, all from one event (ICT Fest, 12 April 2025), consent stated by the faculty office and students, in `src/assets/images/photos/`. Many frames carry old FOSSA yellow and green decor. No photography exists for Freshers' Gala or FETSA Dinner.
- Seal, knockout, mono, mark and lockup SVGs in `src/assets/logo/`.
- Absent, and not to be fabricated: member counts, event history, cabinet names and portraits, FOSA to FETSA dates, constitution and handbooks, merchandise, statistics of any kind.

## Product Principles

1. Students first, on a phone first. Every choice is judged at 360px on a metered connection before desktop.
2. The site is unofficial and personal until FETSA adopts it, so copy never claims to speak for the association, and real names and photos wait for sign-off from someone at FETSA.
3. Never invent a fact about FETSA. If a number or date is not confirmed, the section is omitted or shipped as a designed empty state.
4. Memory is the product: structure everything so history accumulates by data edit, not code.
5. Motion answers "where am I and what is this" within three seconds, or it is cut.

## Accessibility & Inclusion

WCAG 2.2 AA; skip link on every page; focus trapped and restored in modals and menus; targets at least 24px, primary touch actions 44px; no content reachable only through animation; file sizes shown before downloads for students on metered data.
