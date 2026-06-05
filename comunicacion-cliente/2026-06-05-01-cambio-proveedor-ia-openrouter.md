# Change Note 01 — AI Provider Baseline Regularization

> **Date:** 2026-06-05
> **Project:** Bottleneck Radar
> **Client type:** `fictitious`
> **Status:** `SUPERSEDED by 2026-06-05-02-cambio-proveedor-ia-groq.md`
>
> **Why superseded:** No OpenRouter `:free` model supports strict JSON-Schema
> structured output (confirmed against the live catalog; 0/11 runs ever
> completed). The active provider is now Groq. This note is retained as
> historical record only.

---

## Change

The active AI provider baseline changes from Anthropic Claude to OpenRouter
using a hosted open model. The default model is
`nvidia/nemotron-3-super-120b-a12b:free`, selected after validation showed the
paid Qwen Nitro route required credits and OpenRouter's current model catalog
lists the NVIDIA free route with `response_format` and `structured_outputs`
support.

## Reason

The product must be reviewable from a deployed Vercel URL without depending on
the builder's local machine being online. A hosted model provider is therefore
required. OpenRouter preserves the cloud deployment posture while avoiding a
hard dependency on Anthropic billing for the portfolio review path.

## Operative Impact

- The product still performs a real model call; no mock/demo substitution is
  authorized for the functional path.
- The model response must use strict JSON Schema structured output.
- The OpenRouter response-healing plugin may be used to repair imperfect
  non-streaming JSON Schema responses, but local Zod validation remains the
  hard acceptance gate.
- The PDF, audit row, cost ceiling, confidence guard, Turnstile, Upstash,
  Supabase and Vercel controls remain required.
- Resend email delivery is deferred until a verified sending domain exists.
- Anthropic is deferred, not prohibited as a future fallback.

## New Required Variables

- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`

## Variables Removed From Active Path

- `ANTHROPIC_API_KEY`
- `ANTHROPIC_MODEL`

---

Approved as the active baseline for implementation and documentation
regularization.
