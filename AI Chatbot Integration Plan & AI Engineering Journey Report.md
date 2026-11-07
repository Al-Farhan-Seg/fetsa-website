# AI Chatbot Integration Plan & AI Engineering Journey Report

Nov 6, 2026 · @Farhan Segujja

`banking-ai-application` is small but structurally correct: in three short scripts it already covers the three mechanics a real chatbot needs — calling a model, forcing structured output, and grounding answers in real documents. The GitHub history and farhansegujja.com both show a developer who is frontend-strong and shipping production client work fast (34 live sites through Embiro since March 2026), with Django/Python and one earlier ML side project as secondary depth, and almost no prior AI-feature work. That makes this workshop the single highest-leverage thing on the roadmap right now: it is the one skill that is both new and directly reusable, on FETSA, on Embiro client work, and on your own earlier SACCO projects. The recommendation below is to treat a FETSA chatbot as a deliberate, approved future phase — not a build to start this week — because it is not in the current PRD or PLAN.md phase list, and FETSA has never needed a backend before.

## Part 1 — The banking-ai-application workshop

## Part 1 — The banking-ai-application workshop

The repo is a "Banking Seminar, Day 1" exercise: three scripts plus a line-by-line `learning-explanation.md`, run with `uv`, pointed at OpenRouter through LangChain. Each script is a deliberate, minimal step — and each maps almost one-to-one onto a piece a real FETSA chatbot would need.

| Script | What it teaches | Why it is vital |
| --- | --- | --- |
| `01_chat.py` | A single `ChatOpenAI` client pointed at OpenRouter's OpenAI-compatible endpoint, with explicit `.env` loading and `temperature=0` | Any chatbot needs exactly this call shape. Using OpenRouter rather than a single vendor's SDK means the model is swappable later without rewriting the app — important for a budget-constrained student project |
| `02_prompts.py` | A fixed system role + a filled-in template, and **structured output**: a Pydantic model with a `Literal` field forces the model to return `{action, amount}` instead of a paragraph | This is intent classification. A FETSA bot does not need free text back — it needs to know "this is an events question" or "this is a contact question" so the app can route to the right data, the same way this script turns "deposit fifty thousand shillings" into `{action: "deposit", amount: 50000}` |
| `03_rag_policies.py` | Retrieval-Augmented Generation with **no vector database** — markdown files are chunked and indexed with BM25 (keyword search), the two best-matching chunks are retrieved, and the model is told: *"Answer using ONLY the context below... If the answer is not in the context, say: 'I could not find this in the bank's policies.'"* — with the source file cited | This is the single most important pattern in the whole repo for FETSA specifically. It is a direct, working template for CLAUDE.md's hard rule 10 ("Never invent facts about FETSA... Omit the section instead") and rule 5 ("All lists read from `src/data`"). No embeddings, no vector infra, no extra hosting — which also respects rule 8 ("No new dependency without justification against the performance budget") |

Two details in `pyproject.toml` point at what comes next in the course, not yet built: `langgraph` is installed but unused (the next lesson is almost certainly multi-step agents / tool-calling — needed for a bot that can *act*, e.g. look up a specific event by date, not just quote prose), and `pypdf` and `streamlit` are installed but unused (PDF ingestion — relevant to FETSA's constitution and handbook PDFs on `/resources` — and a throwaway test UI, respectively).

**Verdict:** this workshop is directly, not abstractly, vital. All three mechanics a FETSA chatbot needs — a swappable model call, structured intent routing, and grounded retrieval with a refusal path — are already demonstrated end to end in under 150 lines of code.

## Part 2 — Developer profile

## Part 2 — Developer profile

From the GitHub account (`Al-Farhan-Seg`, created 2024-11-07, 13+ public repos) and farhansegujja.com, read together, not from either alone.

**Education:** BSc Computer Science, Islamic University in Uganda, Class of 2027 — the same university FETSA belongs to, which is the direct motive for this project.

**Trajectory visible in the repos**, roughly foundations to current:

- Web fundamentals: `roadmap.sh-builds`, `cohort-26-projects`, `html-css-js-learn` — semantic HTML/CSS/vanilla JS, structured as folder-per-project exercises
- Procedural/OOP Python: `oop-practice`, `sacco-mgt-system` (classes, inheritance, encapsulation modeling a SACCO's members, staff, savings and loans)
- Server-side web frameworks: `django-learn`, `sacco-web-app` (Django templates), `mentorlink` (Django + DRF API + React frontend, role-based auth, server-enforced ownership, booking-conflict validation — the most "full-stack" of the personal projects, explicitly still in active development)
- Frontend specialization: `react-challenges` (a Vite/React/Tailwind npm-workspaces monorepo of Frontend Mentor and devChallenges solutions), `first-pwa`, `gsap-playground` (a personal runnable reference for every GSAP 3 concept — the same motion library this very site, `fetsa-website`, is built on)
- Machine learning: `traffic-sign-recognition-app`, a Streamlit + TensorFlow/Keras image classifier built, by its own README, "to practice model deployment, Streamlit app development, and basic ML application structure" — a group university exercise, not production work
- AI engineering (current): `banking-ai-application`
- Professional/client work: `fetsa-website` itself, `taya-inc-website`, two `kazo-muslim-hs` sites, and — per the portfolio, not the repo list — 34 live client sites shipped through **Embiro Technologies** (Kampala) since joining as a Software Engineering Intern in March 2026, promoted to Software Developer in mid-August 2026

**Self-positioning on farhansegujja.com:** "Software Developer at Embiro Technologies, building clean, reliable web applications while growing into a well-rounded full-stack developer." Listed strongest day-to-day tools: JavaScript, React, Tailwind CSS, Git, API integrations. Stack shown: React, Vite, Tailwind, Framer Motion, GSAP, Supabase, Sanity CMS, Cloudflare deployment, and AI-assisted tooling already in professional use (Claude Code, Lovable) — as a *user* of AI dev tools, not yet as a builder of AI-powered product features. Python/Django are mentioned only in an FAQ, with no projects shown using them in production, which matches the repo evidence: real Django work exists (`mentorlink`, `sacco-web-app`) but is academic-stage, not hardened.

**Net read:** a fast-moving, frontend-and-motion-strong developer with genuine production delivery experience (34 shipped sites in eight months), solid but not yet production-proven backend fundamentals, and essentially one prior AI/ML exercise. The portfolio's own breadth is almost entirely CRUD/content sites; there is close to no algorithmic or AI depth on display anywhere — which is exactly the gap this new workshop starts to close.

## Part 3 — What this unlocks in your journey

## Part 3 — What this unlocks in your journey

1. **It converts "uses AI tools" into "ships AI features."** Embiro work already leans on Claude Code and Lovable — that is using AI to build software faster. This workshop teaches the different, more valuable skill of building software that *is* an AI feature, which is what client work will start asking for next.
2. **It directly fills the one visible gap in the portfolio.** Everything on farhansegujja.com is strong frontend/content delivery (34 sites) with almost no algorithmic or AI depth beyond one classroom ML project. A shipped RAG chatbot — even a small one — is the highest-signal possible addition toward the self-stated goal of "growing into a well-rounded full-stack developer."
3. **It reuses domain knowledge already built twice.** The workshop is bank/SACCO-themed; `sacco-mgt-system`, `sacco-web-app` and `mentorlink`'s booking logic already modeled savings, accounts and eligibility rules. Embiro's own client roster includes a fintech client (RESTORE Women Fintech). The same RAG-plus-structured-output pattern applies to a SACCO member FAQ bot, a booking assistant for `mentorlink`, or a FETSA assistant — one new skill, several already-in-progress projects it slots into.
4. **It is a close, not a distant, fit for FETSA specifically.** FETSA's content rules (every list reads from `src/data`, never invent facts, omit rather than guess) are *already* what `03_rag_policies.py` enforces by construction. Little translation is needed between "workshop exercise" and "FETSA-compliant feature."
5. **The natural next step is already signposted.** `langgraph` and `pypdf` are installed in the workshop repo but unused — tool-calling/agents and PDF ingestion are coming. Those are exactly the pieces needed to let a future bot query structured event/cabinet data directly and read the FETSA constitution PDF, rather than only answering from prose chunks.

## Part 4 — FETSA AI chatbot: integration plan

## Part 4 — FETSA AI chatbot: integration plan

Checked directly against the repo: `docs/PRD.md`'s route table has no chatbot route, and `PLAN.md`'s phase list (0 through 10, ending at "Hardening and launch") has no AI phase. Per `CLAUDE.md`'s "Escalate, don't improvise" rule, adding a chatbot needs Al-Farhan's decision before any code is written — it is a new feature, a new dependency, and, for the first time, a new piece of architecture: FETSA today is a pure static SPA (Vite build, SPA-fallback rewrite to `index.html`, deployed to Vercel or Cloudflare) with no backend at all. An LLM API key can never be shipped inside the client bundle, so a chatbot is the first feature that would require a server-side piece.

**This section is therefore a proposal to review, not a build plan to start.** The recommendation is to land it as a new, explicitly future phase — tentatively **Phase 11, "AI assistant"** — after Phase 10 closes, written into `PLAN.md` as a dated decision entry once Al-Farhan has read this document.

### Architecture

## Architecture

A chat widget in the browser can never hold the OpenRouter API key, so a chatbot is the first FETSA feature that needs a server-side piece alongside the static site.

&#91;embedded content: chatbot architecture · 4 stages\]

The browser only ever talks to the chat widget. The serverless function is the only thing that holds the API key, runs the BM25 lookup over `src/data`, and calls the model; the reply, with its source citation, flows back along the same path.

**Client-side footprint:** the browser only needs the widget component and a `fetch` call — no LangChain, no BM25, no API key in the bundle. PLAN.md's last status line leaves about 21KB of headroom against the 180KB JS budget; the widget must be measured against that before it ships. **Server-side footprint:** avoid porting the full LangChain/LangGraph stack into a Node function for what is a small FAQ bot — a plain `fetch` to OpenRouter's OpenAI-compatible endpoint plus a minimal BM25-over-markdown implementation, the same algorithm `03_rag_policies.py` already proves, is enough, and keeps the new-dependency footprint small enough to justify against hard rule 8.

### Data grounding and anti-hallucination design

## Data grounding and anti-hallucination design

Mapped directly to hard rule 10 ("Never invent facts about FETSA... Omit the section instead") and rule 5 ("All lists read from `src/data`"):

- **Single source of truth.** The bot's retrieval index is built only from the same `src/data` modules every page already reads — never a separate copy of FETSA facts — so an answer can never drift from what is actually published on the live site.
- **The exact grounding prompt from the workshop, reused almost verbatim:** "Answer using ONLY the context below. Cite the page it came from. If the answer is not in the context, say: 'I don't have that information — try the Contact page.'" The model is never allowed to guess a member count, a date, or any FETSA fact it wasn't given.
- **Every answer cites its page**, with a link back to the live route it was drawn from, so a wrong-looking answer is always checkable against a real page rather than trusted blindly.
- **A hard refusal path for anything off-topic** — general banking questions, unrelated chit-chat, or anything not covered by FETSA's own content — keeps the bot scoped, which also bounds cost and liability.
- **No accounts, no stored chat history, no PII collection in v1.** The privacy footprint should match a small public association site, not a product.

### Phased build plan

## Phased build plan

Mapped onto the project's existing phase/branch convention (`phase/N-name`, one phase per session, `npm run verify` before merge). Numbered 11 because it sits after Phase 10 in `PLAN.md`; renumber when Phase 10 is actually scheduled.

&#91;embedded content: chatbot phase roadmap · 4 phases, each gated\]

- **11a — Foundations:** scaffold the serverless function, wire the API key as a platform secret, prove a hello-world round trip with no retrieval yet. Branch `phase/11-ai-assistant`.
- **11b — Retrieval and grounding:** build the BM25 index from `src/data` at deploy time, add the "answer only from context, else refuse" prompt and source citations.
- **11c — Widget UI:** a floating chat affordance built from `shadcn/ui` + Motion — open/close, typing state, reduced-motion fallback, full keyboard operation, brand tokens only.
- **11d — Hardening:** rate limiting on the function, error states, 360px mobile layout, an axe pass, and extending `npm run verify` to smoke-test the widget.

### Risks and hard-rule compliance

## Risks and hard-rule compliance

| Risk | Mitigation |
| --- | --- |
| **Cost.** A public, unauthenticated endpoint can take unlimited requests | Rate-limit per IP per day on the function; start on a free/cheap OpenRouter model (the workshop already defaults to one); set a monthly spend alarm |
| **New dependency** (hard rule 8) | Keep the server-side footprint to a plain `fetch` call plus a minimal BM25 implementation — not the full LangChain/LangGraph stack, which targets far more than a FAQ bot needs |
| **First-ever backend.** Every architecture assumption in `CLAUDE.md` currently describes a static SPA | Escalate explicitly before building (Part 4); pick the function host to match wherever the site ultimately deploys, so there is only one hosting relationship |
| **Hallucination / reputation.** A student-run, unofficial site putting words in FETSA's mouth is the single biggest risk here | The grounding and refusal design above; a visible "I'm an unofficial assistant — verify anything important with FETSA directly" disclaimer, consistent with the PRD's own existing risk entry that the project is unofficial |
| **Accessibility and motion** (hard rule 7, definition of done) | The widget must honour `prefers-reduced-motion` and be fully keyboard-operable, same bar as every other component |
| **Performance budget.** \~21KB of JS headroom remains against the 180KB target (`PLAN.md`, last status) | Measure the widget's client bundle against that headroom before it ships; keep retrieval and the LLM call entirely server-side |

### Decisions needed

## Decisions needed

Written in `PLAN.md`'s own format, ready to paste in as a dated entry once this document has been reviewed.

1. **Should an AI assistant be added to the PRD at all, and at what priority against the remaining P1/P2 routes already queued (Story, News, Shop)?** Recommendation: a post-launch Phase 11, after Phase 10 (Hardening and launch) — it is not in the original PRD, and the site's own core content should ship first. Alternative: slot it earlier as a differentiator before launch. Answer: \_
2. **Which LLM provider should the function call — OpenRouter, or a direct provider API?** Recommendation: OpenRouter, for provider flexibility and cost control, the same pattern already proven in `banking-ai-application`. Alternative: a direct Anthropic or OpenAI key if a free-tier OpenRouter model's quality proves insufficient. Answer: \_
3. **Which platform hosts the serverless function — Vercel Functions or Cloudflare Pages Functions?** Recommendation: whichever the site is ultimately deployed to (the PRD currently names both as options), to avoid a second hosting relationship. Answer: \_
4. **Who reviews the system prompt and refusal wording before launch, given it speaks in FETSA's voice in public?** Recommendation: Al-Farhan drafts it; a FETSA leadership contact (once engaged, per the PRD's existing leadership-stakeholder risk) reviews before the bot goes live. Answer: \_

## Next steps

1. **Finish the rest of the workshop**, not just RAG — the unused `langgraph` and `pypdf` dependencies signal the next lessons are tool-calling/agents and PDF ingestion, both needed for anything beyond pure Q&A.
2. **Prototype outside FETSA first.** Port `03_rag_policies.py`'s pattern into a small standalone script against FETSA's real `src/data` content, as a throwaway test, before touching the live site or its dependency list.
3. **Bring this document to Al-Farhan via `PLAN.md`** as a dated entry carrying the four decisions above, rather than building ahead of approval — per `CLAUDE.md`'s "Escalate, don't improvise."
4. **Once approved, build Phase 11 with the same discipline as every other phase:** brainstorm, plan in `PLAN.md`, branch, verify, merge.
5. **Reuse the pattern beyond FETSA.** The same RAG approach fits `mentorlink`'s tutor Q&A or a future Embiro client project — this is now a repeatable skill, not a one-off exercise.
