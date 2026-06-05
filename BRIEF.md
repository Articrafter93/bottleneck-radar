---
project: Bottleneck Radar
type_client: fictitious
type_fictitious_project: functional
language: en
created: 2026-06-03
---

# BRIEF — Bottleneck Radar

## What we're building

A small web tool that helps a small-business owner figure out, in about five minutes, where AI would actually pay off in their business — without having to talk to a consultant first.

The owner fills out a single short form: how big the team is, what tools they already use, two or three things their team does every week that take longer than they should, and any recent friction they've noticed. The tool reads all of that and gives back one PDF page — a "Leverage Map" — with three things on it:

1. The top three places AI would create real leverage in *their* business, ranked by how much time it would save and how likely the fix is to actually stick.
2. One thing the owner should not automate yet, with a clear reason why.
3. A fourteen-day pilot suggestion — something small they could try, see results from, and reverse if it doesn't work.

That's it. Not a chatbot. Not a thirty-page audit. Not a funnel into a sales call. One honest page on where AI actually moves the needle for *this* specific business.

## Who it's for

Founders and operations leads of small to mid-sized businesses, roughly ten to two hundred people, who know AI matters but feel overwhelmed by the options. They've probably tried ChatGPT, maybe Zapier or Make, but nothing has compounded into real operational change. They want a starting point that respects their reality — legacy systems, limited budget, a team that's already stretched.

## Why it matters

Most AI advice right now lives at one of two extremes. Generic ("use AI to save time!") or tool-specific ("connect this MCP to that API"). The layer in between — opinionated, honest, business-specific guidance that respects what *not* to automate — is mostly absent, or it costs four to six figures in consulting hours.

Bottleneck Radar fills that gap. It's the kind of read a good consultant gives in a thirty-minute discovery call, productized so a busy owner can get it on their own time.

## What it should feel like

Honest. Direct. Anti-hype. The opposite of a vendor brochure.

The output should read like advice from someone who has been burned before, not someone selling tools. It should be willing to say no. It should warn about legacy systems and team change, not just APIs and prompts.

## What it should not be

- Not a chatbot or conversational interface
- Not a long, exhaustive audit
- Not a lead magnet that ends in a hard sales pitch
- Not a tool that pretends every business is the same
- Not a thin wrapper over a single model call

## Constraints and preferences

- End-to-end without manual handoffs: form → processing → PDF → delivery
- Output is one PDF page. One. Not a multi-page deck disguised as a one-pager
- Composed tools first — third-party MCP before custom MCP, skill before bespoke code
- AI analysis runs on a hosted open-source model through a cloud API so external reviewers can test the deployed product without depending on a local machine being online
- Every run leaves evidence of what it decided and why (auditable)
- If an output is wrong, the path to see why and fix it has to be obvious, not buried in code

## Success — informal

If a real small-business owner fills out the form, reads the report, and thinks "huh — that's exactly the thing I've been avoiding thinking about", we've won.

If they read it and think "this is generic AI advice with my company name pasted on top", we've lost.

## Context

This is being built inside Polimatus as a self-initiated project. Part useful tool, part demonstration vehicle. The build process itself — how Polimatus orchestrates agents, skills, and MCPs to produce the asset — is part of what's being shown.

The tool needs to be functional and produce a real, usable output. Not a mock. Not a slide. The audience watching the build is a strategic AI consultant who values judgment over polish, restraint over breadth, and operational maturity over impressive demos. The tool's own output should reflect those same values.
