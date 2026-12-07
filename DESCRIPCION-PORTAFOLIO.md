# DESCRIPCION DE PORTAFOLIO

**Proyecto:** Bottleneck Radar
**URL:** https://bottleneck-radar-one.vercel.app
**Estado:** sello-final-vigente
**Fecha:** 2026-12-07

## Resumen

Bottleneck Radar is a one-page diagnostic tool for small businesses. A user answers a short set of operational questions and receives a PDF leverage map that identifies the top places where AI would create practical value, one process not to automate yet, and a reversible 14-day pilot.

## Que hace

- Captures structured operational inputs from a public web form.
- Generates a one-page PDF with ranked AI leverage opportunities.
- Stores auditable run evidence and serves a signed PDF result link.

## Como lo hace

The app is built as a functional full-stack workflow rather than a simple model wrapper. It validates input with Zod, protects the public endpoint with Cloudflare Turnstile and Upstash rate limiting, generates the recommendation structure through Groq strict JSON-schema output, renders the deliverable with React-PDF, and stores run data and PDF artifacts in Supabase. The deployed version is verified on Vercel as a recruiter-facing exhibition of a working AI implementation surface.

## Herramientas y frameworks

- Next.js 16 App Router
- TypeScript
- Tailwind CSS 4
- Groq (`openai/gpt-oss-20b`) for structured AI output
- Supabase Postgres + Storage
- Upstash Redis rate limiting
- Cloudflare Turnstile
- React-PDF
- Vercel for public deployment and verification

## Evidencia

- Sello final: `SELLO DE APROBACION FINAL.md`
- Commit desplegado: `0bfbef67543b13060544eeaf99b7b2d64c97f21a`
- Deployment: https://bottleneck-radar-ipj8n22py-articrafter93s-projects.vercel.app
