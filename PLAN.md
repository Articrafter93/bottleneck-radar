# PLAN — Bottleneck Radar

> **Status:** `APPROVED — Plan Mode output applied on 2026-06-03`
>
> Source of truth: `comunicacion-cliente/2026-06-03-01-correo-corporativo-inicial.md` (binding contract).
> Mirrored from: `C:\Users\g-cub\.claude\plans\go-ahead-ancient-candle.md` (Plan Mode artifact, approved by developer).

---

## Unblock gate

- [x] `BRIEF.md` complete with literal client input
- [x] Skill `/cliente-exigente` Mode A executed → initial corporate email at `comunicacion-cliente/2026-06-03-01-correo-corporativo-inicial.md`
- [x] GATE 1.0 closed
- [x] Plan Mode activated and approved

---

## Executive plan

### Context

Bottleneck Radar is a fictitious-functional portfolio asset inside Polimatus, built as a demonstration vehicle for the Allsikes AI Implementation Specialist assessment. The product is a single web form that produces a one-page PDF "Leverage Map" for SMB owners (10–200 people) identifying the top three AI leverage points in their business, one thing not to automate yet, and a 14-day pilot suggestion. The build process itself — workflow rigor, agent orchestration, composed-tools discipline — is part of what is being shown.

### Architectural shape (locked by contract §3.4 — NOT renegotiable)

```
form input
  → Turnstile verify
  → IP rate-limit check (Upstash)
  → input validation (Zod)
  → Claude API call (prompt caching, structured output, max_tokens ceiling)
  → output validation (Zod, confidence guard)
  → React-PDF render
  → Supabase Storage upload (private)
  → audit row insert (Supabase Postgres)
  → return signed URL + run ID to client
  → optional Resend email
```

### Stack lock-in

| Surface | Choice |
|---|---|
| Runtime | Node.js 20+ |
| Framework | Next.js 15 App Router on Vercel |
| Styling | Tailwind 4 + custom serif tokens (Source Serif 4 for body/PDF, Inter for UI controls only) |
| AI | `@anthropic-ai/sdk` → Claude Sonnet 4.6 default, Opus 4.7/4.8 escalation; prompt caching on rubric + system prompt; strict JSON via tool-use schema; per-run `max_tokens` ceiling |
| PDF | `@react-pdf/renderer` server-side; Playwright `page.pdf()` as documented fallback |
| DB + Storage | Supabase Postgres + Supabase Storage (private bucket, short-lived signed URLs) |
| Email | Resend (optional path, only when user provides email) |
| Rate limit | Upstash Redis token bucket per IP + daily per-IP ceiling |
| CAPTCHA | Cloudflare Turnstile (server-verified before any AI call) |
| Validation | Zod at every boundary (form input, model output) |
| Repository | GitHub private via `ghnew` after this PLAN approval + GATE 3 close |
| Deploy | Vercel, created only after `revision-final` PASS |
| CI/CD | Vercel auto-deploy on `main`; PR previews |

### Build sequence (Codex-Optimized blocks)

- **B4 — Visual direction.** Already specified in contract §2.3. Materialization codified directly as Tailwind tokens during B5 scaffold; standalone Figma file is optional/deferred for a solo build.
- **Repository gate.** After GATE 3 close: invoke `/ghnew` → private GitHub repo. Vercel still blocked.
- **B5 — Scaffold.** Next.js 15 init, Tailwind 4, Zod, Anthropic SDK, Supabase JS, React-PDF, Resend, Upstash. Install Mode + `asesor` dependency review.
- **B6 — Pages and components.** Form, processing, result. WCAG 2.2 AA from the start.
- **B7 — Persistence + integrations.** Supabase schema/migration/storage policy, Resend, Upstash, Turnstile. All secrets via env vars (Zero-Knowledge protocol).
- **B8 — AI + PDF + audit pipeline.** System prompt + rubric, structured-output schema with `confidence`, prompt caching, per-run token ceiling, length-budgeted PDF render, audit row insert, signed-URL return, prompt-injection regression test.
- **B9 — QA + hardening.** `rotos`, `inspeccion-visual`, `diseño`, `secrets`, `vuln`, `revision-final` ×4 profiles. Pasada funcional. Cero advertencias.
- **B10 — Deploy + cierre.** `vrc` after `revision-final` PASS + `cliente-exigente` Mode B `EXITO TOTAL`. Vercel project created post-revision. Seals issued.

### Critical files to create (representative)

`app/page.tsx`, `app/processing/[runId]/page.tsx`, `app/result/[runId]/page.tsx`, `app/runs/[runId]/route.ts` (audit, gated by `ADMIN_SECRET`), `app/api/submit/route.ts`, `app/layout.tsx`, `app/globals.css`, `tailwind.config.ts`.

`lib/anthropic.ts`, `lib/prompt.ts` (versioned), `lib/schema.ts` (Zod), `lib/pdf/LeverageMap.tsx`, `lib/pdf/fonts.ts`, `lib/db.ts`, `lib/email.ts`, `lib/ratelimit.ts`, `lib/turnstile.ts`, `lib/cost.ts`.

`supabase/migrations/0001_runs.sql` — one `runs` table: `id`, `created_at`, `input_jsonb`, `decision_jsonb`, `pdf_storage_key`, `model_id`, `prompt_version`, `tokens_input`, `tokens_output`, `tokens_cache_read`, `cost_usd`, `confidence`, `status`, `error_message`.

`tests/e2e/` — Playwright, one test per row of contract §6 (eight tests).
`tests/unit/` — Vitest for prompt-injection guard, structured-output validation, confidence guard, rate-limit logic.

`.env.example` — every required env var with safe placeholder. No real values in repo.

### Decisions taken (object before B5 begins, or accept)

1. Anonymous flow, no user accounts. *(Contract §1.5)*
2. Server-side PDF only. *(Contract §1.5)*
3. English only at launch. *(Contract §1.5)*
4. React-PDF first, Playwright `page.pdf()` fallback. *(Contract §3.1)*
5. Sonnet 4.6 default, Opus 4.7/4.8 escalation, prompt caching on stable prefix. *(Contract §3.1)*
6. `fictitious + functional` is the operative classification → `DESCRIPCION-PORTAFOLIO.md` does NOT apply at deploy.
7. Figma materialization deferred; visual direction codified directly in Tailwind tokens during scaffold.

---

## Matriz Produccion Full-Stack

> Closes GATE 3. Architecture is final per Plan Mode approval (2026-06-03).

| Layer | State | Coverage | Decision | Risk | Evidence | Owner | Gate |
|---|---|---|---|---|---|---|---|
| Frontend | `APLICA` | `cubierta` | Next.js 15 App Router + Tailwind 4 + Source Serif 4 / Inter; editorial visual direction from contract §2.3 codified as Tailwind tokens | Visual drift from §2.3 if tokens are added inconsistently | `app/globals.css`, `tailwind.config.ts`, `app/page.tsx` (B6) | BUILDER | GATE 3 |
| APIs and backend logic | `APLICA` | `cubierta` | Next.js server actions / route handlers (Node runtime) implement the pipeline: validate → Turnstile → rate-limit → AI → validate → render → store → audit | Pipeline step failure cascades; mitigated by per-step error handling and graceful UI | `app/api/submit/route.ts` (B8), `lib/anthropic.ts`, `lib/schema.ts` | BUILDER | GATE 3 |
| Database and storage | `APLICA` | `cubierta` | Supabase Postgres (`runs` table) + Supabase Storage (private bucket, signed URLs) | Free-text PII in `input_jsonb`; mitigated by privacy notice + 90-day auto-delete retention | `supabase/migrations/0001_runs.sql` (B7) | BUILDER | GATE 3 |
| Auth and access control | `APLICA` | `cubierta` | Anonymous user flow (no accounts). Admin audit route `/runs/[id]` gated by `ADMIN_SECRET` env-var bearer check. Supabase service-role key strictly server-side | Admin route exposure if `ADMIN_SECRET` leaks; mitigated by Zero-Knowledge env-var injection | `app/runs/[runId]/route.ts` (B7) | BUILDER + ASESOR | GATE 3 |
| Hosting and deployment | `APLICA` | `cubierta` | Vercel, project created post-`revision-final`. Auto-deploy on `main`, PR previews | Vercel cold-start latency under 60s timeout for AI+PDF call; mitigated by Sonnet 4.6 (fast) + max_tokens budget | Vercel project metadata at deploy time | EXECUTOR + ASESOR | GATE 3 |
| Cloud and compute | `APLICA` | `cubierta` | Vercel serverless Node runtime; explicit `runtime = 'nodejs'` on the submit route (React-PDF needs Node, not Edge) | Function memory ceiling for React-PDF; mitigated by limiting PDF to one page + small font set | `app/api/submit/route.ts` runtime config | BUILDER | GATE 3 |
| CI/CD pipeline | `APLICA` | `cubierta` | Vercel auto-deploy on push to `main` (production) and PR (preview). No custom CI pipeline needed for portfolio-scale scope | Failed deploy goes to production silently if checks aren't required; mitigated by branch protection + required PR previews | Vercel dashboard | EXECUTOR | GATE 3 |
| Version control | `APLICA` | `cubierta` | GitHub private repo created via `/ghnew` immediately post GATE 3 (before B5). Branch protection on `main` after first deploy | None at portfolio scale | `/ghnew` invocation evidence in `QUE-FALTA.md` | ASESOR + EXECUTOR | GATE 3 |
| Security and permissions | `APLICA` | `cubierta` | Env-var-only secrets (Anthropic key, Supabase service-role, Resend, Upstash, Turnstile, ADMIN_SECRET). Workspace Zero-Knowledge protocol on every value. Output validation prevents PDF template injection | Secret leak through logs; mitigated by structured logger that redacts known sensitive keys | `.env.example`, `lib/logger.ts` (B7) | ASESOR + BUILDER | GATE 8 |
| Rate limiting | `APLICA` | `cubierta` | Upstash Redis token bucket per IP (e.g. 5 requests / 10 minutes) + per-day per-IP hard ceiling (e.g. 20/day). Turnstile is the first gate before rate limit is even consulted | Bypass via residential proxy rotation; mitigated by daily aggregate ceiling on whole endpoint as second line | `lib/ratelimit.ts` (B7), Playwright test 7 | BUILDER | GATE 3 |
| Caching and CDN | `APLICA` | `cubierta` | Vercel Edge Network for static assets (default). Anthropic prompt caching on system-prompt + rubric prefix. Explicit `Cache-Control: no-store` on submit route. PDF URLs short-lived signed (≤1h) | Prompt-cache stampede on cold deploy; mitigated by Vercel's regional warm-up | Headers verified in deployed run; Playwright test 4 confirms cache hit | BUILDER | GATE 3 |
| Load balancing and scaling | `NO APLICA` | `no_aplica` | Vercel manages load balancing and horizontal scaling at the platform level for serverless functions. This is a portfolio-scale asset; an explicit LB tier would be over-engineering | N/A | Vercel platform documentation | — | GATE 3 |
| Testing strategy | `APLICA` | `cubierta` | Vitest for unit (prompt-injection guard, schema validation, confidence guard, rate-limit). Playwright for e2e (one test per row of contract §6 = 8 tests). Lighthouse ≥ 90 × 4 on deployed URL | Flaky e2e due to model latency; mitigated by deterministic-seed system prompt + retry-with-backoff in test harness | `tests/unit/`, `tests/e2e/` (B9) | BUILDER | GATE 7 |
| Observability | `APLICA` | `cubierta` | Structured server logs with per-run ID on every line. The `runs` Postgres row is the operational source of truth ("evidence of what it decided and why" per contract §1.2.5). Per-run cost computed and stored | Log retention bound by Vercel free tier; the durable record is the `runs` table | `lib/logger.ts` (B7), `runs` table rows | BUILDER | GATE 9 |
| Error tracking and alerting | `APLICA` | `cubierta` | Pipeline failures captured into `runs.status` + `runs.error_message`. Critical failures (5xx) trigger a daily digest email via Resend to the operator address. Graceful, non-blaming user-facing errors preserve form input | Alert fatigue if model provider has a bad hour; mitigated by digest (not per-event) alerts | `lib/logger.ts`, daily digest job (B7) | BUILDER | GATE 9 |
| Cost management | `APLICA` | `cubierta` | Per-run `max_tokens` ceiling enforced in SDK call. Per-run `cost_usd` computed from token counts + Anthropic pricing constants and stored. Daily aggregate ceiling on submit endpoint via Upstash counter; exceeds = graceful error to user | Pricing constants drift if Anthropic changes pricing; mitigated by sourcing constants from a single `lib/cost.ts` artifact reviewed on each model upgrade | `lib/cost.ts` (B8) | BUILDER | GATE 3 |
| Compliance and data privacy | `APLICA` | `cubierta` | Anonymous flow, no required PII. Privacy notice on form states exactly what is stored. 90-day auto-delete on `runs` rows (Supabase scheduled function). GDPR/Ley 1581 deferred — fictitious project posture; if ever flipped to real-client, this gate is revisited | Free-text fields could carry incidental PII; mitigated by retention policy + privacy notice | Privacy notice on form (B6), Supabase scheduled function (B7) | BUILDER + ASESOR | GATE 8 |
| Availability and recovery | `APLICA` | `cubierta` | Stateless app — recovery is `git revert` + Vercel rollback. Supabase managed backups (built-in). Model-provider outage = graceful error to user (no silent failover to a different vendor) | Single-vendor AI dependency; mitigated by clear graceful error UX rather than pretending another provider can substitute | Vercel rollback procedure + Supabase backup config | EXECUTOR | GATE 9 |

---

## Notes de cambio posteriores al plan

> Record here any scope change approved after the initial plan, with date and reference to the change-note file in `comunicacion-cliente/`.
