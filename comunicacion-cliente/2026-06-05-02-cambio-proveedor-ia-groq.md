# Change Note 02 — AI Provider Substitution to Groq (free strict structured output)

> **Date:** 2026-06-05
> **Project:** Bottleneck Radar
> **Client type:** `fictitious`
> **Status:** `APPROVED — baseline regularization`
> **Supersedes:** `2026-06-05-01-cambio-proveedor-ia-openrouter.md`

---

## Change

The active AI provider baseline changes from **OpenRouter** to **Groq**, using
the OpenAI-compatible chat-completions endpoint with **strict structured
outputs** (`response_format: { type: "json_schema", strict: true }`). The
default model is `openai/gpt-oss-20b` (override via `GROQ_MODEL`).

## Reason (Cliente Exigente substitution)

The OpenRouter path could not satisfy the locked architecture's hard
requirement of strict JSON-Schema structured output on a **free** route.
Evidence:

- OpenRouter's live model catalog confirms **no `:free` model advertises
  `structured_outputs`**. Every free route returned either `404` (no such
  route under `provider.require_parameters=true`) or non-schema JSON.
- The configured default `nvidia/nemotron-3-super-120b-a12b:free` returned
  `404` on every call (non-existent slug). The Qwen Nitro paid route returned
  `402` (no credits).
- Across 11 real `runs` rows, **zero** ever reached `completed`: 9 `failed`
  (7×404, 1×402, 1 non-JSON), 2 stuck `processing`.

Groq resolves this structurally: its **strict mode uses constrained decoding**,
which guarantees schema-compliant JSON on `openai/gpt-oss-20b` /
`openai/gpt-oss-120b`, and it offers a **free tier** with a cloud endpoint —
preserving the Vercel-deployable, no-local-PC-dependency posture the portfolio
review requires. Because Groq is OpenAI-compatible, the existing
`response_format` contract in `src/lib/ai.ts` is reused with minimal change and
**no new dependency** (direct `fetch`).

## Operative Impact

- The product still performs a real model call; no mock/demo substitution is
  authorized for the functional path.
- The model response uses strict JSON-Schema structured output (constrained
  decoding). Local Zod validation remains the hard acceptance gate.
- Constrained decoding guarantees JSON *shape* but not string `maxLength`, so
  `src/lib/ai.ts` clamps each string field to its budget at a word boundary
  before Zod. The system prompt also states explicit character ceilings.
- The OpenRouter-specific `provider.require_parameters`, `plugins`
  (`response-healing`), and the `/generation` cost endpoint are removed.
- The PDF, audit row, cost ceiling, confidence guard, Turnstile, Upstash,
  Supabase and Vercel controls remain required and unchanged.
- Per-run cost is `$0` on the Groq free tier; the token-based estimator and
  per-run ceiling remain in place for any future paid route.
- Resend email delivery remains deferred until a verified sending domain exists.
- OpenRouter and Anthropic are deferred, not prohibited as future fallbacks.

## New Required Variables

- `GROQ_API_KEY` (server-only; free API key from console.groq.com, no billing)
- `GROQ_MODEL` (optional override; default `openai/gpt-oss-20b`)

## Variables Removed From Active Path

- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`

---

Approved as the active baseline for implementation and documentation
regularization. The prior OpenRouter change note is retained as historical
record and marked superseded.
