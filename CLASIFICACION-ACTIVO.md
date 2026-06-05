# ASSET CLASSIFICATION — Bottleneck Radar

> **Official source:** `doctrina/neuronas/00-TAXONOMIA-ACTIVOS-DIGITALES.md` (20 official categories).
> **Why it matters:** the asset category determines `revision-final` profiles, GATE 9 controls and the security protocols that apply to the WHOLE project. That is why this artifact is created from the minimum scaffold, before planning.
> **This is the canonical home** of the classification metadata block. `00-ARQUITECTURA-PROYECTO.md` only references it; it does not duplicate it.

---

## Artifact lifecycle

| Stage | Playbook step | `estado_clasificacion` | Expected confidence |
|---|---|---|---|
| Provisional | Paso 0.5 (Scaffold) | `provisional` | `baja` |
| Confirmed | Paso 1 — GATE 1 | `confirmada` | `media` or `alta` |
| Final | Paso 3 — GATE 3 | `final` | `alta` |

**Blocking rule:** closure, deploy, publication or delivery is not authorized with `estado_clasificacion` other than `final`, nor with `confianza_clasificacion: baja`.

---

## Classification state

- **State:** `final`
- **Last update:** 2026-06-03 — Paso 3 (architecture locked in approved `PLAN.md`)

---

## Official metadata (mandatory block)

```yaml
categoria_activo_primaria: "04-Aplicaciones-web-empresariales"
categorias_activo_secundarias:
  - "02-Chatbots-asistentes-agentes-IA"
  - "19-Activos-creativos-documentales-multimedia"
superficies_detectadas:
  - "ui_web"
  - "api"
  - "ai"
  - "document_export"
  - "observability"
  - "cost_sensitive"
  - "rate_limiting"
confianza_clasificacion: "alta"
evidencia_clasificacion:
  - "BRIEF.md"
  - "comunicacion-cliente/2026-06-03-01-correo-corporativo-inicial.md"
  - "PLAN.md"
revision_final_perfiles_requeridos:
  - "core"
  - "04"
  - "02"
  - "19"
estado_clasificacion: "final"
```

---

## Justification of the classification

The brief describes a **web tool** with a single form, internal AI processing and a one-page PDF "Leverage Map" as the output. That makes it primarily a **business web application** (category 04), not a marketing landing (14): there is real business logic — a multi-input form, an analysis step, an artifact-generation step, and persisted evidence of what was decided ("Every run leaves evidence of what it decided and why — auditable").

Secondary categories declared because the brief explicitly demands those surfaces:

- **02 (Chatbots / asistentes / agentes IA)** — the analysis layer is AI-driven ("a thin wrapper over a single model call" is explicitly forbidden, implying real orchestration). This activates prompt-injection defenses, tool-abuse controls, cost ceilings and hallucination guards.
- **19 (Activos creativos documentales multimedia)** — the user-facing deliverable is a one-page PDF document with strict structural constraints ("One page. Not a multi-page deck disguised as a one-pager"). Activates PDF export quality controls and brand/licensing review.

Surfaces declared from explicit brief constraints:

- `ui_web` — single short web form.
- `api` — form → processing → PDF → delivery pipeline ("end-to-end without manual handoffs").
- `ai` — model-driven leverage analysis.
- `document_export` — PDF output.
- `observability` — "every run leaves evidence of what it decided and why".
- `cost_sensitive` — AI tokens per run; brief frames the tool as an inexpensive alternative to four/six-figure consulting, so per-run cost must stay bounded.

Confidence is now `alta` (upgraded from `baja` at GATE 3): the approved and regularized `PLAN.md` locks the architectural shape, the stack (Next.js + Groq hosted model + Supabase + Upstash + Turnstile + React-PDF on Vercel), the hosting target, and the exact AI orchestration. The `rate_limiting` surface was added to the metadata at GATE 3 because the plan formally adopts Upstash + Turnstile as defense layers on the public AI-backed endpoint.

---

## Security implications and protocols

Combined controls activated by the provisional classification:

- **Core + 04 (web app):** auth strategy if any session/user state is kept (brief currently does not require user accounts); input validation on the form; CSRF/secure cookies if sessions appear; secrets only via env vars, never hardcoded.
- **02 (AI surface):** prompt-injection mitigation on whatever the user types into the form fields (the model must not be coerced into ignoring the leverage-map structure); tool/MCP scoping reviewed by `asesor` before adding any new MCP; output-format guards so the PDF generator always receives a well-formed structure.
- **19 (document export):** PDF generation runs on trusted templates; no user HTML/CSS injected into the rendering pipeline; brand and licensing of any embedded assets reviewed before deploy.
- **Cost surface:** every run logs token usage and a per-run cost estimate; a per-run hard ceiling (configurable) returns a graceful error instead of silently overspending.
- **Observability surface:** the "evidence of what it decided and why" requirement is a first-class product feature, not an afterthought — every run persists inputs (with PII handling decided in Plan Mode), the model's structured decision, and the rendered PDF.

Operational surfaces to confirm in Plan Mode / GATE 3: `storage` (do we persist past reports?), `public_api` (will the form endpoint be public or auth-gated?), `rate_limiting` (defense against abuse of a public AI-backed endpoint), `cdn_cache` (static assets / PDF hosting), `error_tracking` (failed runs visible without digging in code), `availability_recovery` (what happens if the model provider is down mid-run?).

---

## Classification change history

| Date | Step | Change | Reason |
|---|---|---|---|
| 2026-06-03 | Paso 0.5 | Provisional classification created | Derived from the initial brief — web tool with form, AI analysis and PDF output |
| 2026-06-03 | GATE 1 (Paso 1) | Confirmed (no changes to primary/secondary) | Cliente Exigente Mode A corporate email §5 reaffirmed primary 04 + secondary 02 + 19 |
| 2026-06-03 | GATE 3 (Paso 3) | Finalized: `estado_clasificacion: final`, `confianza_clasificacion: alta`. Added `rate_limiting` surface. | Plan Mode approved with locked stack and architectural shape; `PLAN.md` adopts Upstash + Turnstile as rate-limiting layers |
