# Bottleneck Radar

**Live demo:** https://bottleneck-radar-one.vercel.app — no sign-up, no install. Fill in the form and get the PDF in about a minute.

## The problem

A small-business owner knows that "AI could help", but not where. Finding out usually means a consultant call or a week of reading. Bottleneck Radar turns five minutes of plain answers about how the team works into a one-page **Leverage Map** (PDF):

- the **top three places** where AI would pay off, each with its rationale and a confidence level;
- **one process not to automate yet**, and why;
- a **reversible 14-day pilot**: what to try, how to know it worked, and how to roll it back.

When the answers are too thin to support a recommendation, the map says so instead of inventing one.

## How it works

```
Form ─► Turnstile check ─► rate limit ─► Zod validation ─► Groq (strict JSON schema)
     ─► Zod validation of the model output ─► React-PDF render ─► private storage
     ─► signed download link + audit row
```

Every run leaves an audit row (input, decision, model, tokens, cost and status) so any result can be traced back to what was asked and what the model returned.

## Stack, and why each piece is there

| Technology | Why |
|---|---|
| **Next.js 16** (App Router, Node runtime) on **Vercel** | One codebase for the form, the API route and the result page. The submit route runs on Node because React-PDF needs it. |
| **Groq** (`openai/gpt-oss-20b`) | Fast hosted inference with **strict structured output** (constrained decoding): the model cannot return a malformed shape, and it runs on a free tier. |
| **Zod** | Validates both sides of the model: the visitor's input before the call and the model's output before it reaches the PDF. |
| **@react-pdf/renderer** | Renders the PDF server-side from typed data, with a bundled font, so the layout does not depend on a headless browser. |
| **Supabase** (Postgres + Storage) | Stores the audit row and the PDF in a private bucket, served only through short-lived signed URLs. Row-level security denies public roles. |
| **Upstash Redis** | Serverless rate limiting (a short window plus a daily ceiling per IP) without running a Redis server. |
| **Cloudflare Turnstile** | Bot check verified on the server before any paid or rate-limited work starts. Usually invisible to a real visitor. |
| **Vitest + Playwright** | Unit tests for the decision rules and the route's failure modes; end-to-end tests against the real services. |

## Design decisions worth a look

- **The API always answers JSON, even when it fails.** Every step of `/api/submit` has its own error path, and a last-resort guard turns an unexpected throw into a readable 500 instead of an empty body the form cannot parse (`src/app/api/submit/route.ts`).
- **The rate limiter fails open.** Turnstile has already gated the request, so a dead Redis credential is logged instead of taking the whole tool offline. The Upstash error echoes the Redis command, which carries the client IP, so only the error code is logged.
- **Strict structured output plus a defensive clamp.** Constrained decoding guarantees the JSON shape, which leaves string length as the only failure surface. Over-long fields are clamped before Zod validates them (`src/lib/ai.ts`).
- **Low-signal input degrades honestly.** A confidence guard marks thin answers as low signal and shrinks the map rather than fabricating three recommendations (`src/lib/schema.ts`).
- **A per-run cost ceiling.** Token usage is priced on every run, and a run over the ceiling is stopped before the PDF is rendered and recorded as failed (`src/lib/cost.ts`).
- **Constant-time admin check.** The owner-only audit endpoint compares bearer tokens through fixed-length SHA-256 digests, so timing reveals neither the length nor the content of the secret (`src/app/runs/[runId]/route.ts`).

## Quick start

Requires Node 20+ and free accounts on Groq, Supabase, Upstash and Cloudflare Turnstile. Copy `.env.example` to `.env.local` and fill in the keys it lists, then:

```bash
npm install
npm run dev
```

Apply `supabase/migrations/` to your Supabase project first.

## Tests

```bash
npm test             # unit tests (Vitest)
npm run test:e2e     # end-to-end against real services (Playwright, Turnstile test keys)
npm run check        # type check + lint
```

The end-to-end suite covers a realistic input, a low-signal input, a prompt-injection attempt, repeat-run consistency, mobile and desktop layout, the audit row, the rate limiter and the signed download link. The audit-row tests need `ADMIN_SECRET` in the local environment.

## Scope

All demo data is synthetic. Email delivery of the link (Resend) is optional and is skipped unless a Resend key is configured; the PDF is always available on screen. The audit endpoint is for the owner only and stays disabled unless `ADMIN_SECRET` is configured. Everything runs on free tiers.
