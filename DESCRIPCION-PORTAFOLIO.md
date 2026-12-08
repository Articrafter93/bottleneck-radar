# PORTFOLIO DESCRIPTION

**Project:** Bottleneck Radar
**Status:** Final approval in force (verified on the public URL, December 2026)
**Category:** Business Web Applications
**Version:** 0.1.0
**Public URL:** https://bottleneck-radar-one.vercel.app
**Repository:** https://github.com/Articrafter93/bottleneck-radar

## Executive summary

Bottleneck Radar is a one-page diagnostic tool for small businesses. The owner answers a short form about how the team works and, in about a minute, gets a one-page PDF Leverage Map: the three fixes most worth automating, one process to leave alone for now, and a reversible 14-day pilot.

## Purpose and goals

- Give a small-business owner a concrete, honest starting point without a consultant call.
- Say "not enough signal" when the answers are too thin, instead of inventing recommendations.
- Show a production-minded AI workflow: validated input, structured model output, a rendered document, and an audit trail for every run.

## What it can do

- Capture team size, tools in use, slow recurring tasks and recent friction in a single short form.
- Produce a ranked, structured Leverage Map grounded in the visitor's own answers.
- Render the result as a one-page PDF, shown on screen and downloadable through a short-lived signed link.
- Record every run (input, decision, model, tokens, cost, status) so any result can be traced back.
- Resist prompt injection: instructions typed into the form do not change the shape of the report.

## Architecture and framework

A Next.js 16 App Router application on Vercel. The submit route runs a composed pipeline on the server: Turnstile bot check → per-IP rate limit (short window plus a daily ceiling) → Zod validation of the input → Groq model call with strict JSON-schema output → Zod validation of the output → React-PDF render → private storage → signed download link and audit row. Every step has its own error path, so the form always receives a readable JSON answer.

## Tools involved

| Dependency | Cost level | Limit |
|---|---|---|
| Vercel (Hobby) | Free, no relevant limit | — |
| Cloudflare Turnstile | Free, no relevant limit | — |
| Groq API (`openai/gpt-oss-20b`) | Free tier, with limits | Free-tier tokens per minute and per day; a per-run token ceiling keeps each run small |
| Supabase (Postgres + Storage, shared free project) | Free tier, with limits | Free projects can pause after inactivity; the health status is checked before the demo is shown |
| Upstash Redis | Free tier, with limits | Free-tier commands per month, far above demo traffic |
| Resend (optional e-mail copy) | Free tier, with limits | 100 e-mails per day; the e-mail field only appears when delivery is configured |

## Integrations and external services

- **Groq** for structured model output, called only from the server.
- **Supabase** for the audit table (row-level security on, public roles revoked) and a private bucket for the PDFs.
- **Upstash Redis** for rate limiting. If Redis is unreachable, the limiter fails open and the failure is logged.
- **Cloudflare Turnstile** in front of every run.
- **Better Stack** uptime monitoring of the public URL, with e-mail alerts.

## Evidence of final approval

- Unit tests: 34 passing (validation rules, cost ceiling, confidence guard, rate limiter, route failure modes).
- End-to-end tests against the real services: 9 passing (realistic input, low-signal input, prompt injection, repeat consistency, mobile and desktop layout, audit row, rate limit, signed download, form).
- Lighthouse on the public URL, mobile (median of five runs): Performance 95, Accessibility 100, Best Practices 100, SEO 100.
- Uptime monitoring with an e-mail alert.
- `npm audit`: 0 vulnerabilities.

## Guide for recruiter or client

1. Open https://bottleneck-radar-one.vercel.app. No sign-up and nothing to install.
2. Fill in the form with a realistic small business, for example 25 people using QuickBooks, HubSpot and Slack, with invoice reconciliation and lead routing as slow tasks.
3. Submit and wait about a minute. The one-page Leverage Map appears on screen, with a download link.
4. Try a vague answer ("I don't know, things take time") to see the tool say it lacks signal instead of inventing three recommendations.
5. Read the footer of the PDF: it names the model that produced the report and the run ID.

All data in the demo is synthetic. Please do not enter confidential information.
