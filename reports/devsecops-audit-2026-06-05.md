# 🛡️ Reporte DevSecOps de Auditoría — Bottleneck Radar

> **Fecha:** 2026-06-05
> **Auditor:** `vuln` (STRATEGIST)
> **Categoría del activo:** `04-Aplicaciones-web-empresariales` (primaria) + `02-Chatbots-asistentes-agentes-IA` + `19-Activos-creativos-documentales-multimedia`
> **Estatus:** ✅ **PASA** (un hardening aplicado durante la auditoría)

---

## SCA — Software Composition Analysis

- `npm audit --audit-level=low` → **0 vulnerabilities**.
- Override activo `postcss ^8.5.10` (GHSA-qx2v-qp2m-jg93) resuelto previamente; sin regresión.

**Resultado:** sin hallazgos.

## Secrets

- `.gitignore` cubre `.env` y `.env.local` (verificado con `git check-ignore`).
- Único archivo env trackeado: `.env.example` (template, sin valores reales).
- Búsqueda de patrones de claves reales (`gsk_`, `sk-`, `sbp_`, JWT `eyJ...`, `AKIA...`, service_role) en el árbol trackeado → **sin coincidencias**.
- Las Turnstile test keys en `playwright.config.ts` (`1x0000...AA`) son valores dummy **públicos documentados por Cloudflare**, no secretos. No constituyen hallazgo.

**Resultado:** sin hallazgos.

## SAST — Static Application Security Testing

| Superficie | Revisión | Resultado |
|---|---|---|
| `/api/submit` (ruta pública) | Orden de defensa: parse → Turnstile → rate-limit → Zod → proceso. Email NO se persiste (PII). Cost ceiling por run. | OK |
| `/runs/[runId]` (ruta admin) | Bearer `ADMIN_SECRET`. **Comparación no constant-time detectada** (`token !== adminSecret`) — patrón "timing attack against secret". | **CORREGIDO** |
| Validación de input (`FormInputSchema`) | Acotamiento anti-DoS/coste: `teamSize` 1–10000, strings con `max`, `slowTasks` ≤3. | OK |
| Output del modelo (`LeverageMapSchema`) | Zod strict; React-PDF solo renderiza nodos de texto validados (sin vector de inyección HTML/script). | OK |

### Hallazgo corregido

- **`<WARNING>` → Resuelto — Timing-safe bearer comparison.** `src/app/runs/[runId]/route.ts` comparaba el token con `!==` (no constant-time). Reemplazado por comparación constant-time vía `createHash('sha256')` + `timingSafeEqual`, que no filtra longitud ni contenido por timing. Revalidado funcionalmente (e2e T6 + suite completa 9/9).

## Category Risk Controls

- **02 (IA / prompt injection):** system prompt define estructura fija + `response_format json_schema strict` (constrained decoding) acota la salida; clamp defensivo de longitudes antes de Zod. e2e **T3** valida que una inyección de prompt no altera la forma del PDF. → cubierto.
- **19 (documento / PDF):** React-PDF no ejecuta HTML/CSS del usuario; los strings del usuario entran como nodos `<Text>`. Fuentes Source Serif 4 (OFL) bundleadas localmente, sin fetch remoto en runtime. → cubierto.
- **04 (web app):** Broken Access Control mitigado (bearer admin timing-safe); rate limiting Upstash (e2e **T7**); Turnstile como primer gate. → cubierto.

## Full-Stack Risk Mapping (WF-011)

| Capa de la matriz | Estado |
|---|---|
| Security & Permissions | cubierta (timing-safe fix aplicado) |
| Auth & Access Control | cubierta (bearer admin) |
| Rate Limiting | cubierta (Upstash + e2e T7) |
| Compliance & Data Privacy | cubierta (email no persistido, retención 90 días) |
| Observability / Error Tracking | cubierta (audit row `runs` + logger con runId) |
| Cost Management | cubierta (ceiling por run + free tier $0) |

---

## Veredicto

✅ **PASA** — sin hallazgos `<CRITICAL>` ni `<HIGH>` abiertos. El único `<WARNING>` (timing-safe comparison) fue corregido y revalidado dentro de la misma auditoría. SCA limpio, sin secretos expuestos, controles de categoría cubiertos.
