# QUE-FALTA — Bottleneck Radar

> **Operational Save State.** Update at the start and end of each work session.

---

## Current state

- **Playbook phase:** `B10 complete — final seal emitted after verified public run on canonical Vercel URL`
- **Asset classification:** `04-Aplicaciones-web-empresariales` — state `final`, confidence `alta` (see `CLASIFICACION-ACTIVO.md`)
- **Client type:** `fictitious`
- **Fictitious project type:** `functional`
- **Portfolio posture:** `portfolio-grade functional asset` — use portfolio/free-tier service setup where possible, without downgrading the real functional pipeline to a mock/demo flow.
- **Last session:** 2026-12-07 — live demo repaired and final seal re-issued (see "2026-12-07 incident" below)
- **AI provider:** **Groq** (`openai/gpt-oss-20b`, free tier, OpenAI-compatible, strict structured output via constrained decoding). Replaced OpenRouter, whose `:free` routes do not support `structured_outputs` (confirmed against the live catalog; 0/11 runs ever completed). Change note: `comunicacion-cliente/2026-06-05-02-cambio-proveedor-ia-groq.md`.
- **Validation status (Claude Code env, 2026-06-05):** `npm run check` ✅, `npm run test` ✅ 17/17, `npm run build` ✅, `npm run test:e2e` ✅ **9/9 with real external services** (Groq + Supabase + Upstash + Turnstile). B7/B8 functionally validated end-to-end.
- **Runtime bugs fixed this session (root-caused from Supabase audit rows, not blind):** (1) Groq 400 `json_validate_failed` — gpt-oss is a reasoning model, 1200 token ceiling truncated JSON; fixed with `reasoning_effort: low` + `max_tokens: 2000`. (2) PDF font 404 — versioned gstatic URL rotated and died; fixed by bundling Source Serif 4 (OFL) locally in `public/fonts/` + `outputFileTracingIncludes`. (3) Groq 429 TPM — inflated ceiling reserved ~7250 of 8000 free-tier TPM; fixed with lower ceiling + `Retry-After`-honoring retry. (4) UI button disabled in headless — real Turnstile site key needs interactive solve; fixed with Cloudflare's documented test keys in the e2e webServer only.
- **Next action:** No immediate blocker. Before showing the demo to a recruiter, confirm the Supabase pool B (`portafolio-45-project-b`) is `ACTIVE_HEALTHY`: free projects pause after inactivity even with the keep-alive ping.

### 2026-12-07 incident — live demo stopped generating the PDF

- **Symptom:** the form showed `Failed to execute 'json' on 'Response': Unexpected end of JSON input`; no PDF.
- **Root causes (measured):** (1) the Upstash REST token stored in Vercel was rejected (`WRONGPASS`) and `checkRateLimit` had no try/catch, so the route returned an empty 500; (2) the original Supabase project `yppusshamktbjjzuzhnv` no longer exists (API: "Resource has been removed", domain NXDOMAIN).
- **Fix:** PR #6 — `/api/submit` always answers JSON, the rate limiter fails open with a log, audit-row updates cannot break the response, and the form shows a readable error. PR #7 — moved to the shared Supabase pool B as schema `proj_bottleneck_radar` (`DB_SCHEMA`, migration `0002_pool_schema.sql`: RLS deny for anon/authenticated, private `leverage-maps` bucket). PR #8 — `next` 16.5.1 for a critical advisory (also closes `sharp`). PR #9 — the result page printed a bare "0" for free-tier runs (`cost_usd && …`); now shows `Cost: $0.0000`. PR #10 — gpt-oss emits U+2011 NON-BREAKING HYPHEN, which Source Serif 4 has no glyph for, so React-PDF dropped it ("POInvoice", "onetime"); model strings now map it to an ASCII hyphen. New Upstash token and Supabase secret key set in Vercel by the developer.
- **Verified:** real runs on the public URL `b5b447d0…`, `c8d54874…`, `46032a83…` and `74b3d618…`, all `completed` with the PDF in the bucket; the last one after PR #10, with hyphens visible. `npm run check` ✅, `npm test` ✅ 24/24, `npm run build` ✅.
- **Known leftover:** PDFs generated before PR #10 (including the June ones) still miss those hyphens; they are not regenerated.

---

## Active blockers

### GATE BLOQUEADO — 2026-12-08 — `reclutador-exigente`: NO_APTO_PORTAFOLIO

- **Verdict:** `REVISION-RECLUTADOR.md`, 9 presentation gaps (recruiter README, internal references in a comment and in the e2e titles, the e2e file named `placeholder`, a T5 title promising contrast it does not measure, a stale "OpenRouter" comment). Logic, tests and security pass.
- **Seal cascade (ordered by the developer through the Cuartel General 1 of the Portafolio Profesional macro):** `SELLO DE APROBACION PARCIAL.md` and `SELLO DE APROBACION FINAL.md` are **invalidated** by this verdict. Their physical deletion was refused to the agent by its permission settings on 2026-12-08 and is with the developer. Until then the files are on disk but **not in force**.
- **Fixes applied (Frente de Bottleneck Radar 1, 2026-12-08, not yet committed):** README rewritten for recruiters; comments in `src/app/api/submit/route.ts:141` and `src/app/runs/[runId]/route.ts:7-9`; `tests/e2e/placeholder.test.ts` → `tests/e2e/leverage-map.test.ts` with behavioural titles.
- **To lift it:** commit the fixes → `revision-final` → `reclutador-exigente` until `APTO_PORTAFOLIO` → local VFH signed by the developer → `vrc` (re-emits both seals).

### Backlog (non-blocking, justified)

| # | Item | Why it does not block the seal |
|---|---|---|
| 1 | `zod` 3 → 4 (high advisory: memory exhaustion validating oversized constrained collections) | Major version change. The advisory concerns oversized collections, and the only collection in the input (`slowTasks`) is capped at 3 items of ≤300 chars. Handled in the Dependabot follow-up session. |
| 2 | Remaining Dependabot alerts on dev dependencies | Not shipped to production (`npm audit --omit=dev` reports only the `zod` item). |
| 3 | Supabase free pool pauses on inactivity | Platform limit shared by all portfolio demos; investigated as a governed change (Polimatus). Mitigation: check `ACTIVE_HEALTHY` before a demo. |
| 4 | Local `.env.local` still has the old Supabase/Upstash values | Production does not use it; the developer updates it before local work. |

### Resolved blockers

| # | Description | Resolution |
|---|---|---|
| 1 | postcss <8.5.10 in next/node_modules/postcss (GHSA-qx2v-qp2m-jg93) | Added `"overrides": { "postcss": "^8.5.10" }` to package.json. All three transitive copies (next, vite, @tailwindcss/postcss) now resolve to postcss@8.5.15. `npm audit` reports 0 vulnerabilities. Tests + typecheck still pass. (2026-06-03) |
| 2 | OpenRouter `:free` routes do not support `structured_outputs` — 0/11 runs ever completed (confirmed against live catalog; multiple models tried: qwen nitro 402, NVIDIA free 404, openrouter/free invalid shape). | Switched AI provider to Groq (free tier, OpenAI-compatible, constrained decoding). All 17 unit tests pass. `npm run build` green. Change note: `comunicacion-cliente/2026-06-05-02-cambio-proveedor-ia-groq.md`. (2026-06-05) |
| 3 | `.env.example` still referenced legacy Anthropic/OpenRouter variable names. | Renamed to `GROQ_API_KEY` and `GROQ_MODEL`; blocker cleared. (2026-06-05) |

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
- [x] B7 persistence + integrations (Supabase, Upstash, Turnstile; Resend deferred) — validated end-to-end with real services; 9/9 e2e green
- [x] B8 AI + PDF + audit pipeline — Groq strict structured output, prompt, React-PDF (local fonts), audit row, confidence guard, rate-limit retry; all contract tests pass
- [x] B9 QA + hardening — `vuln` PASS, `revision-final` approved, Cliente Exigente Mode B `EXITO TOTAL`, partial seal emitted
- [x] B10 deploy + cierre — canonical Vercel URL verified, public run completed, final seal emitted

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
| 2026-06-05 | Developer injected all 10 env vars into `.env.local` (Zero-Knowledge; Groq key verified live via `/models` 200). Ran `npm run test:e2e` and root-caused/fixed 4 runtime bugs from Supabase audit rows: (1) Groq 400 `json_validate_failed` → `reasoning_effort: low` + `max_tokens` 2000; (2) PDF font 404 (dead gstatic `v8` URL) → bundled Source Serif 4 OFL TTFs in `public/fonts/` + `next.config.ts` `outputFileTracingIncludes`; (3) Groq 429 TPM → lower ceiling + `Retry-After` retry in `ai.ts`; (4) headless Turnstile button disabled → Cloudflare test keys in `playwright.config.ts` webServer env. Final: `check` ✅, `test` 17/17 ✅, `build` ✅, `test:e2e` **9/9** ✅ with real services. B7/B8 functionally validated. | Run `vuln` then `revision-final` (+ Cliente Exigente Mode B) to emit the partial seal. `.env.example` var rename still pending (manual). |
| 2026-06-05 | GATE 9 closure completed from local repo evidence. Confirmed visual gates (`DIRECCION-VISUAL.md` = SI, `INSPECCION-VISUAL.md` = SI), versioning doctrine (`origin` points to the project’s private GitHub repo), local validation evidence (`check`/`test`/`build`/`test:e2e` all green in the latest save state), and DevSecOps audit PASS (`reports/devsecops-audit-2026-06-05.md`). Issued `docs/GATE9_Revision_Reporte.md`, Cliente Exigente Mode B approval `comunicacion-cliente/2026-06-05-03-revision-cliente-exigente.md`, and `SELLO DE APROBACION PARCIAL.md`. | Next allowed step is GitHub synchronization of this approved local state, then `vrc` / final-close path if explicitly invoked. |
| 2026-06-05 | Continued `busca-el-sello-final`. Synced approved partial-seal evidence and deployment hygiene to GitHub via protected PRs #1 and #2; local `main` equals `origin/main` at `3fd9cd0488754c1edffa497870e98d492dabfc12`. Vercel auto-deployed that commit and `vercel inspect https://bottleneck-radar-one.vercel.app` reports `Ready`; Node fetch confirmed canonical URL HTTP 200 with expected title/headline and no Vercel error markers. | `SELLO DE APROBACION FINAL.md` not emitted: Vercel env presence check shows legacy `OPENROUTER_*` names but no required `GROQ_API_KEY` / `GROQ_MODEL`. Add those variables to Production and Preview, redeploy `main`, then rerun `vrc`. |
| 2026-06-05 | Final seal route completed. Added Vercel `GROQ_API_KEY` / `GROQ_MODEL`, fixed runtime trimming of Groq env values, merged PR #4, redeployed to `https://bottleneck-radar-q0fuufj4p-articrafter93s-projects.vercel.app`, and re-aliased the canonical URL `https://bottleneck-radar-one.vercel.app`. Public manual submission on the fixed deployment generated PDF `73ad7521-0486-49fa-add3-ab0d56f2eb46.pdf`, confirming end-to-end runtime health. | None. `SELLO DE APROBACION FINAL.md` and `DESCRIPCION-PORTAFOLIO.md` emitted. |
