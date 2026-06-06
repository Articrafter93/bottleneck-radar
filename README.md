# Bottleneck Radar

> **Current status:** `FINAL` | **Phase:** B10 complete — final seal emitted

## Executive description

A small web tool that gives a small-business owner a one-page PDF "Leverage Map" identifying where AI would actually pay off in their business — derived from a single short form, in about five minutes, without a consultant call.

## Client

- **Type:** `Fictitious`
- **Fictitious project type:** `Functional`
- **Name:** Internal — Polimatus self-initiated project (demonstration vehicle for the Allsikes AI Implementation Specialist assessment)
- **Industry:** AI advisory / SMB operations

## Asset classification

> Provisional from Paso 0.5. Full lifecycle in [`CLASIFICACION-ACTIVO.md`](./CLASIFICACION-ACTIVO.md).

- **Primary category:** `04-Aplicaciones-web-empresariales`
- **Secondary categories:** `02-Chatbots-asistentes-agentes-IA`, `19-Activos-creativos-documentales-multimedia`
- **State:** `final` (confidence `alta`)

## Technology stack

Next.js 16 App Router · Tailwind 4 · TypeScript · Groq API (`openai/gpt-oss-20b`, strict JSON-Schema structured output, free tier) · `@react-pdf/renderer` · Supabase Postgres + Storage · Resend (deferred) · Upstash Redis · Cloudflare Turnstile · Zod. Deployed on Vercel. Repository on GitHub (private).

Full justification per layer in [`PLAN.md`](./PLAN.md) (Full-Stack Production Matrix).

## Project URLs

- **Production / canonical:** https://bottleneck-radar-one.vercel.app
- **Verified deployment:** https://bottleneck-radar-q0fuufj4p-articrafter93s-projects.vercel.app
- **Repository:** https://github.com/Articrafter93/bottleneck-radar (private)

## Key documentation

- [`BRIEF.md`](./BRIEF.md) — Initial client brief
- [`CLASIFICACION-ACTIVO.md`](./CLASIFICACION-ACTIVO.md) — Asset classification (20 categories) and applicable security protocols
- [`PLAN.md`](./PLAN.md) — Executive plan (completed after Plan Mode)
- [`QUE-FALTA.md`](./QUE-FALTA.md) — Save State and resume point
- [`comunicacion-cliente/`](./comunicacion-cliente/) — Cronological correspondence history

## Notes

Self-initiated build inside Polimatus. Part useful tool, part demonstration of the workspace's agent/skill/MCP orchestration. The build process itself is part of what is being shown.
