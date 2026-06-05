# QUE-FALTA — Bottleneck Radar

> **Operational Save State.** Update at the start and end of each work session.

---

## Current state

- **Playbook phase:** `B6 complete → B7/B8 runtime validation; AI provider regularized OpenRouter → Groq; local triad green; e2e pending secret injection`
- **Asset classification:** `04-Aplicaciones-web-empresariales` — state `final`, confidence `alta` (see `CLASIFICACION-ACTIVO.md`)
- **Client type:** `fictitious`
- **Fictitious project type:** `functional`
- **Portfolio posture:** `portfolio-grade functional asset` — use portfolio/free-tier service setup where possible, without downgrading the real functional pipeline to a mock/demo flow.
- **Last session:** 2026-06-05
- **AI provider:** **Groq** (`openai/gpt-oss-20b`, free tier, OpenAI-compatible, strict structured output via constrained decoding). Replaced OpenRouter, whose `:free` routes do not support `structured_outputs` (confirmed against the live catalog; 0/11 runs ever completed). Change note: `comunicacion-cliente/2026-06-05-02-cambio-proveedor-ia-groq.md`.
- **Validation status (Claude Code env, 2026-06-05):** `npm run check` ✅, `npm run test` ✅ 17/17, `npm run build` ✅. The Codex `spawn EPERM` blocker does not apply in this environment.
- **Next action:** Developer injects real values into `.env.local` (outside chat, Zero-Knowledge): `GROQ_API_KEY` (free key from console.groq.com), `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `TURNSTILE_SECRET_KEY` (plus `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_PDF_BUCKET`). Then run `npm run test:e2e` for the functional WF-011 pass, then `vuln` + `revision-final` (which invokes `cliente-exigente` Mode B). Also: rename `OPENROUTER_API_KEY`/`OPENROUTER_MODEL` → `GROQ_API_KEY`/`GROQ_MODEL` in `.env.example` (agent blocked from editing `.env*` by the security deny rule).

---

## Active blockers

| # | Description | Type | Priority |
|---|---|---|---|
| 1 | `npm run test:e2e` requires real external service credentials injected into `.env.local` outside chat (Zero-Knowledge protocol). Required: `GROQ_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `ADMIN_SECRET`. Non-secret values `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_PDF_BUCKET` also needed. | External service credentials | P0 |
| 2 | `.env.example` still contains `OPENROUTER_API_KEY`/`OPENROUTER_MODEL` from prior baseline. Agent cannot edit `.env*` files (security deny rule). Developer must rename these two vars to `GROQ_API_KEY`/`GROQ_MODEL` manually. | Documentation drift | P1 |

### Resolved blockers

| # | Description | Resolution |
|---|---|---|
| 1 | postcss <8.5.10 in next/node_modules/postcss (GHSA-qx2v-qp2m-jg93) | Added `"overrides": { "postcss": "^8.5.10" }` to package.json. All three transitive copies (next, vite, @tailwindcss/postcss) now resolve to postcss@8.5.15. `npm audit` reports 0 vulnerabilities. Tests + typecheck still pass. (2026-06-03) |
| 2 | OpenRouter `:free` routes do not support `structured_outputs` — 0/11 runs ever completed (confirmed against live catalog; multiple models tried: qwen nitro 402, NVIDIA free 404, openrouter/free invalid shape). | Switched AI provider to Groq (free tier, OpenAI-compatible, constrained decoding). All 17 unit tests pass. `npm run build` green. Change note: `comunicacion-cliente/2026-06-05-02-cambio-proveedor-ia-groq.md`. (2026-06-05) |

## Pending tasks

- [x] Produce signed corporate email (Cliente Exigente Mode A) from `BRIEF.md`
- [x] Close GATE 1.0
- [x] Developer activates Plan Mode
- [x] STRATEGIST produces `PLAN.md` from Plan Mode output (approved 2026-06-03)
- [x] Lock stack decisions in `PLAN.md`
- [x] Close GATE 3 (Full-Stack Production Matrix complete; CLASIFICACION-ACTIVO finalized)
- [x] Run `/ghnew` → private GitHub repo (Gate de Versionado Inicial) — https://github.com/Articrafter93/bottleneck-radar
- [x] B5 scaffold — Next.js 16.2.7 init, 0 vulnerabilities (postcss override), 9/9 tests pass
- [x] B6 pages and components — homepage form, submit state, result page, and audit route wired; local UI sanity passed
- [ ] B7 persistence + integrations (Supabase, Upstash, Turnstile; Resend deferred) — code path present, real-service pass blocked only at OpenRouter model/credits; Supabase/Upstash/Turnstile env presence verified without printing values
- [ ] B8 AI + PDF + audit pipeline — OpenRouter route, prompt, PDF, audit row and confidence guard present; contract tests are executable but fail until OpenRouter returns strict JSON Schema output
- [ ] B9 QA + hardening
- [ ] B10 deploy + cierre

## Session history

| Date | What was done | What is pending |
|---|---|---|
| 2026-06-03 | Minimum scaffold instantiated from templates. Provisional classification registered as `04 / 02 / 19` (web app + AI + document export). | — |
| 2026-06-03 | Cliente Exigente Mode A: signed corporate-email contract produced at `comunicacion-cliente/2026-06-03-01-correo-corporativo-inicial.md` with 6 sections and 8 verifiable functional tests. GATE 1.0 closed. | Developer to activate Plan Mode. |
| 2026-06-03 | Plan Mode approved. `PLAN.md` rewritten with locked stack, build sequence and complete 18-row Full-Stack Production Matrix. CLASIFICACION-ACTIVO finalized (`estado: final`, `confianza: alta`). GATE 3 closed. | Run `/ghnew` for private GitHub repo, then begin B5 scaffold under Sonnet 4.6 + Medium. |
| 2026-06-03 | Gate de Versionado Inicial: private repo created at https://github.com/Articrafter93/bottleneck-radar (`repoReady=clean`). Initial scaffold commit `10f9677` on `main`. | B5 scaffold under Sonnet 4.6 + Medium. |
| 2026-06-04 | Resumed mid-B6/B7/B8. Implemented the usable homepage form, wired `/api/submit` client flow to `/result/[runId]`, added production-safe local Turnstile fallback, fixed lazy Supabase client initialization, updated Next 16 ESLint scripts/config, and cleared placeholder e2e lint warnings. Validation: `npm run check`, `npm run test`, `npm run build`, `npm run test:e2e` all pass; e2e has 1 active homepage test and 8 skipped contract placeholders. | Finish B7/B8 external integration validation with real secrets injected outside chat, replace skipped contract placeholders with executable tests, then run pasada funcional. |
| 2026-06-04 | Continued `busca-el-sello-parcial`. Created `00-ARQUITECTURA-PROYECTO.md`; added B8 confidence guard with unit coverage; created `DIRECCION-VISUAL.md` (`Resultado: SI`); ran canonical visual inspection and fixed the form controls so `INSPECCION-VISUAL.md` now reports `Resultado: SI`. Validation passed: `npm run check`, `npm run test` (11/11), `npm run build`, `npm run test:e2e` (1 active / 8 skipped), `npm audit --audit-level=low` (0 vulnerabilities). | Partial seal is blocked until real service env vars are injected outside chat and the full B7/B8 pipeline can be exercised with executable contract tests. |
| 2026-06-04 | Portfolio posture confirmed by the user. Supabase connector discovery found no obvious Bottleneck Radar project; organization/project creation is blocked pending Supabase app reauthentication plus explicit org/cost confirmation. No session connector is exposed for Anthropic, Upstash, Cloudflare Turnstile, Resend or Vercel env injection. | Configure missing external services outside chat, then rerun the functional B7/B8 validation path. |
| 2026-06-05 | Baseline regularized from Anthropic to OpenRouter hosted open-source model. Implemented `src/lib/ai.ts`, switched `/api/submit` to OpenRouter JSON Schema output, removed `@anthropic-ai/sdk`, added AI/cost tests, and created change note `comunicacion-cliente/2026-06-05-01-cambio-proveedor-ia-openrouter.md`. Global setup now has Vercel, Turnstile and Upstash; Resend remains omitted. | Inject `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, and Supabase values outside chat; then execute full B7/B8 functional validation. |
| 2026-06-05 | Supabase project `bottleneck-radar` created in organization `Flashcore seven`, region `us-east-1`, project URL `https://yppusshamktbjjzuzhnv.supabase.co`. Applied migrations `create_runs_and_pdf_bucket` and `deny_public_runs_access`; created private `leverage-maps` bucket and verified security advisor returns no lints. | Inject `SUPABASE_SERVICE_ROLE_KEY` outside chat. Local/global `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_PDF_BUCKET` still need to be saved by the user because the command broker blocks `setx`/PowerShell env writes. |
| 2026-06-05 | Continued `busca-el-sello-parcial`. Replaced skipped Playwright placeholders with executable contract tests for the eight Cliente Exigente §6 rows; made e2e dev port configurable; fixed OpenRouter request field from `max_completion_tokens` to official `max_tokens`; regularized the documented default to `qwen/qwen3.6-35b-a3b:nitro` because OpenRouter documents structured-output support for that route. Validation passed: `npm run check`, `npm run test` (17/17), `npm run build`. | `npm run test:e2e` remains blocked at OpenRouter: Nitro returns `402` without usable credits; tested free routes do not satisfy the strict JSON Schema functional path. |
| 2026-06-05 | Added OpenRouter `response-healing` plugin and tightened the system prompt / JSON Schema field descriptions. Retested `openrouter/free` and `openai/gpt-oss-20b:free` with fresh Playwright ports. | `openrouter/free` improved from non-JSON to JSON with missing required fields, then timed out on retry; `openai/gpt-oss-20b:free` returned `404` under `provider.require_parameters=true`. Usable OpenRouter credits or a verified strict-schema route are still required. |
| 2026-06-05 | Switched the configured default and local Playwright route to `nvidia/nemotron-3-super-120b-a12b:free` after OpenRouter's live catalog showed zero-cost `response_format` + `structured_outputs` support. Local Playwright now supplies a non-production admin token for dev-server e2e; production and deployed `BASE_URL` runs still require `ADMIN_SECRET`. Validation: `npm run check` passed. | `npm run test` and scoped `npm run test:e2e -- --grep "§6.T1"` could not run in the sandbox due `spawn EPERM`; escalation was rejected by the Codex platform usage limit, so runtime validation and partial-seal attempt remain pending. |
| 2026-06-05 | (Claude Code session — continued from Codex context) AI provider regularized to **Groq** (`openai/gpt-oss-20b`, free tier). Rewrote `src/lib/ai.ts` (single fetch to Groq OpenAI-compatible endpoint, constrained decoding strict mode, `clampLeverageMapLengths()` before Zod). Updated `src/lib/cost.ts` (Groq pricing, removed `resolveRunCost`). Bumped PROMPT_VERSION to v2 in `src/lib/prompt.ts`. Updated `playwright.config.ts` env var names. Rewrote `tests/unit/ai.test.ts` (5 tests, Groq assertions) and `tests/unit/cost.test.ts` (6 tests). Updated `README.md`, `PLAN.md`, `00-ARQUITECTURA-PROYECTO.md`, `CLASIFICACION-ACTIVO.md` to reflect Groq. Created change note `comunicacion-cliente/2026-06-05-02-cambio-proveedor-ia-groq.md`; marked 01 as SUPERSEDED. Local triad: `npm run check` ✅, `npm run test` 17/17 ✅, `npm run build` ✅. | `npm run test:e2e` blocked pending developer injection of `GROQ_API_KEY` and other service credentials into `.env.local` outside chat (Zero-Knowledge). `.env.example` var rename also needed manually. Next: inject secrets → `npm run test:e2e` → `vuln` → `revision-final` + Cliente Exigente Mode B → partial seal. |
