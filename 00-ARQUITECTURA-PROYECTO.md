# PROJECT ARCHITECTURE — Bottleneck Radar

> **Status:** `LOCKED — derived from approved PLAN.md`
> **Date:** 2026-06-04
> **Source of truth:** `PLAN.md` and `comunicacion-cliente/2026-06-03-01-correo-corporativo-inicial.md`

---

## Asset Classification Reference

The canonical classification metadata lives in `CLASIFICACION-ACTIVO.md`.
This document does not duplicate the metadata block.

- Primary profile: `04-Aplicaciones-web-empresariales`
- Secondary profiles: `02-Chatbots-asistentes-agentes-IA`, `19-Activos-creativos-documentales-multimedia`
- Required `revision-final` profiles: `core`, `04`, `02`, `19`
- Classification state: `final`
- Classification confidence: `alta`

---

## Architecture Shape

```text
form input
  -> Turnstile verify
  -> IP rate-limit check
  -> Zod input validation
  -> Groq hosted model call (OpenAI-compatible, strict structured output)
  -> Zod output validation and confidence guard
  -> React-PDF render
  -> Supabase Storage private upload
  -> Supabase Postgres audit row
  -> signed PDF URL returned to the browser
  -> optional/deferred email delivery
```

The architecture is anonymous by design. There are no user accounts. The audit
trail is operator-facing and accessed through the admin-gated run route.

Portfolio posture: this is a portfolio-grade functional asset. Free-tier or
development service resources are acceptable, but the signed B7/B8 validation
path still requires real configured integrations rather than mock/demo
substitution.

---

## Stack Decided

| Surface | Decision |
|---|---|
| Framework | Next.js App Router |
| Runtime | Node.js server runtime for API/PDF routes |
| Styling | Tailwind 4 + project CSS tokens |
| AI | Groq API (OpenAI-compatible), `openai/gpt-oss-20b` free tier, strict JSON-Schema structured output (constrained decoding) + defensive length clamp before Zod |
| Validation | Zod at form and model-output boundaries |
| PDF | `@react-pdf/renderer` server-side |
| Database | Supabase Postgres |
| Storage | Supabase Storage private bucket + signed URLs |
| Email | Optional/deferred; Resend can be enabled later with a verified sending domain |
| Abuse defense | Cloudflare Turnstile + Upstash rate limit |
| Hosting target | Vercel after partial-seal gates pass |

---

## Routes

| Route | Purpose | Runtime / Access |
|---|---|---|
| `/` | Single-screen landing form | Public |
| `/api/submit` | End-to-end form processing pipeline | Node.js server route |
| `/result/[runId]` | Signed-PDF result page | Public with opaque run ID |
| `/runs/[runId]` | Audit row inspection | Bearer token via `ADMIN_SECRET` |

---

## Environment Variables

Real values must be injected outside chat using the workspace Zero-Knowledge
protocol. No secret values belong in source, logs, screenshots, or chat.

| Variable | Purpose | Server-only |
|---|---|---|
| `GROQ_API_KEY` | Hosted model call (Groq, free tier) | Yes |
| `GROQ_MODEL` | Model override; default `openai/gpt-oss-20b` | Yes |
| `NEXT_PUBLIC_SUPABASE_URL` | Shared portfolio Supabase pool B (`https://qwcvhrekgcfwxpcbwtaf.supabase.co`) since 2026-12-07; the original project `yppusshamktbjjzuzhnv` no longer exists | No secret |
| `DB_SCHEMA` | Dedicated schema inside the pool (`proj_bottleneck_radar`, migration `0002_pool_schema.sql`); defaults to `public` | No secret |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side DB/storage access | Yes |
| `SUPABASE_PDF_BUCKET` | PDF bucket name (`leverage-maps`) | No secret |
| `RESEND_API_KEY` | Deferred optional email delivery | Yes |
| `RESEND_FROM_EMAIL` | Deferred email sender | No secret |
| `UPSTASH_REDIS_REST_URL` | Rate limit Redis URL | Yes |
| `UPSTASH_REDIS_REST_TOKEN` | Rate limit Redis token | Yes |
| `TURNSTILE_SECRET_KEY` | Server CAPTCHA verification | Yes |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Browser CAPTCHA widget | No secret |
| `ADMIN_SECRET` | Admin audit route bearer token | Yes |
| `MAX_COST_PER_RUN_USD` | Per-run cost ceiling | No secret |
| `PROMPT_VERSION` | Versioned prompt label | No secret |

---

## Security Controls

- Secrets are server-only unless explicitly marked public.
- Free-text form input is treated as untrusted data before reaching the model.
- The model must return strict JSON Schema output; the PDF renderer never parses
  model prose as executable layout.
- Groq strict mode (constrained decoding) guarantees schema shape; a defensive
  length clamp trims over-budget strings before Zod, which remains the final
  validator. Outputs that still miss required fields fail closed.
- PDFs are stored privately and delivered through short-lived signed URLs.
- The admin audit route is unavailable unless `ADMIN_SECRET` is configured.
  Local Playwright runs configure a non-production test value in
  `playwright.config.ts`; deployed/`BASE_URL` runs still require a real env var.
- Local/test Turnstile bypass accepts only `test-*` tokens outside production.
- Supabase is initialized lazily so build-time route collection does not require
  secret values.

---

## Validation Requirements Before Partial Seal

- `npm run check`
- `npm run test`
- `npm run build`
- `npm run test:e2e`
- Secrets validation without printing secret values.
- Functional pass with real configured services.
- `diseño` -> `DIRECCION-VISUAL.md` with `Resultado: SI`.
- `inspeccion-visual` -> `INSPECCION-VISUAL.md` with `Resultado: SI`.
- `vuln` with zero open findings.
- `revision-final` + Cliente Exigente Mode B with `EXITO TOTAL`.

---

## Open Gate Notes

- B7/B8 code exists locally and `npm run check`/`test`/`build` pass, but the
  full pipeline cannot be functionally passed until `GROQ_API_KEY` (and
  `SUPABASE_SERVICE_ROLE_KEY`, Upstash, Turnstile values) are injected outside
  chat. Supabase project, `runs` table, RLS deny policies, and private
  `leverage-maps` bucket exist. Resend is deferred until a verified sending
  domain exists.
- The eight contract-level Playwright tests in `tests/e2e/leverage-map.test.ts`
  are now executable contract tests (one per contract §6 row); they go green
  once the external integrations are configured with real env values.
- Supabase project `bottleneck-radar` exists in `us-east-1` at
  `https://yppusshamktbjjzuzhnv.supabase.co`. Vercel, Upstash and Turnstile
  were configured globally/local-user side during the 2026-06-05 setup pass.
  The AI provider is Groq (`openai/gpt-oss-20b`, free tier), whose strict mode
  guarantees schema-compliant structured output — replacing the OpenRouter
  free-route path, which no `:free` model supported.
