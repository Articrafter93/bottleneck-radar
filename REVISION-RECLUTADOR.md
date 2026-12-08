# REVISION RECLUTADOR

**Proyecto:** Bottleneck Radar
**Fecha:** 2026-12-08
**Evaluador:** `reclutador-exigente` (Frente de Bottleneck Radar 1, macro Portafolio Profesional, por encargo del Cuartel General 1)
**Commit evaluado:** `ef510786c2c3af4aa8a009d69d145e559c388500` (`main`; el desplegado es `0bfbef6`, y la diferencia es solo documentación)
**Demo:** https://bottleneck-radar-one.vercel.app · **Repo:** https://github.com/Articrafter93/bottleneck-radar (público)

**Resultado: APTO_PORTAFOLIO** (cierre del 2026-12-08 sobre `6400fc3` y la nueva `DESCRIPCION-PORTAFOLIO.md`; historial abajo)

## Cierre — 2026-12-08

| # | Estado | Evidencia |
|---|---|---|
| R-1 | **Cerrado** | `DESCRIPCION-PORTAFOLIO.md`, reescrita en inglés con la plantilla de `add-to-portfolio` §4 (decisión del developer, «Ya, en inglés»): solo la URL canónica, sin citar sellos ni artefactos de proceso, sin URL tras SSO, y con los niveles de costo en inglés (`rg` de `SELLO`, `Polimatus`, `GATE` y de los hosts de deployment: 0) |
| R-2 | **Cerrado por condición de merge** | Decisión del developer («Sí, squash al mergear»): `vrc` integra `fix/gate9-rereview` en `main` con **squash** y un título y cuerpo en inglés sin jerga, y no se reescribe nada publicado. Queda registrado en el PVC del frente. **Si la rama se integra sin squash, este APTO queda invalidado** |

Las 4 capas pasan: README para reclutador, tests honestos (34 unitarios y 9 e2e con servicios reales), comentarios veraces con su porqué y control de acceso en el servidor, y ninguna red flag (sin debug, sin secretos, `.env*` sin versionar, ruta de admin cerrada, sin 500 en el flujo, sin TODO). El barrido objetivo sobre `src/`, `tests/`, el README y la descripción da 0.

## Re-evaluación — 2026-12-08, rama `fix/gate9-rereview` (`b2a88eb` y la meta description sin commit)

Los 9 cabos de la primera pasada están **cerrados**: el README se reescribió para el reclutador (problema, cómo funciona, stack con el porqué, 6 decisiones técnicas con sus rutas, quick start de 2 comandos, tests y alcance); el e2e pasó a `tests/e2e/leverage-map.test.ts`, con títulos de comportamiento; los comentarios son veraces; y no quedan referencias internas en `src/` ni en `tests/` (barrido `rg` del patrón de la skill más `§[0-9]`: 0 coincidencias). Sigue cumpliendo además lo que se agregó después: el campo de correo es veraz, se quitó la promesa de retención de 90 días, el limitador falla abierto con log (5 tests), y el hero dice lo que hace la herramienta en lugar de «AI».

| # | Capa | Item | Estado actual | Acción requerida | Severidad |
|---|---|---|---|---|---|
| R-1 | 1 · Idioma | Superficie en inglés | `DESCRIPCION-PORTAFOLIO.md` se queda en el repo público (paso 8b de `add-to-portfolio`), pero tiene los títulos en español (`Resumen`, `Que hace`, `Como lo hace`, `Herramientas y frameworks`, `Evidencia`) y no sigue la plantilla de la skill. Además, cita como evidencia `SELLO DE APROBACION FINAL.md` y una URL de deployment protegida por el SSO de Vercel | Reescribirla en inglés con la plantilla de `add-to-portfolio` §4. Que solo enlace a la URL canónica y no cite artefactos de proceso. Puede hacerse en el paso 4 de `add-to-portfolio`, pero tiene que estar hecho antes de que el repo público se muestre como portafolio | bloqueante |
| R-2 | 1 · Barrido objetivo | Mensajes de commit sin jerga interna | 6 de los 11 commits que todavía no están en `origin/main` dicen `gate9`, `GATE 9`, `re-seal` o `re-review`. Si se suben tal cual, quedan en el historial público de `main` | Integrar la rama con **squash merge** y un título y cuerpo en inglés sin jerga (por ejemplo «Harden the leverage-map demo: zod 4, honest copy, rate-limit logging, uptime monitoring»). Así no se reescribe ningún historial ya publicado. Es condición del merge que hace `vrc` | bloqueante |

**Observación, no bloqueante:** el historial que ya está en `origin/main` (`chore: initial scaffold — GATE 3 closed`, `docs: emit final seal (#5)`, `docs: re-issue final seal…`) conserva jerga del proceso. Reescribir historial publicado es BLOCK (KB-ASESOR §1), y el paso 8b de `add-to-portfolio` acepta que el historial guarde el andamiaje de proceso mientras no haya secretos (el gate 2d se encarga de eso). Lo que se revisa aquí es el árbol público y los commits nuevos.

**Siguiente:** con R-1 y R-2 resueltos, la condición pasa a `APTO_PORTAFOLIO`.

## Aplicabilidad

`APLICA`: `tipo_cliente: ficticio` y el proyecto ocupa `CAT-04-S03` en `programa-portafolio-60/ALBUM-PORTAFOLIO-60.md` desde el 2026-12-08, pendiente de `add-to-portfolio`.

## Cabos sueltos (bloquean APTO_PORTAFOLIO)

| # | Capa | Item | Estado actual | Accion requerida | Severidad |
|---|------|------|---------------|------------------|-----------|
| 1 | 1 · README | Abre con el problema, sin jerga interna | `README.md:3` abre con `Current status: FINAL \| Phase: B10 complete — final seal emitted`. `README.md:13` dice «Polimatus self-initiated project (demonstration vehicle for the Allsikes AI Implementation Specialist assessment)». `README.md:46` dice «Self-initiated build inside Polimatus… demonstration of the workspace's agent/skill/MCP orchestration». `README.md:11-12` rotula `Fictitious`. `README.md:18` dice «Provisional from Paso 0.5». | Reescribir el README para el reclutador: abrir con el problema del dueño de una pyme, quitar el estado y la fase internos, Polimatus, la evaluación de origen, el rótulo `Fictitious` y «Paso 0.5». | bloqueante |
| 2 | 1 · README | Stack con el porqué de cada tecnología | `README.md:26` solo lista el stack. `README.md:28` delega la justificación en `PLAN.md`, que la higiene de publicación (8b) retira del repo público: queda un enlace muerto. | Una línea de porqué por tecnología, dentro del README (Groq con salida estricta, React-PDF, Supabase, Upstash, Turnstile). | bloqueante |
| 3 | 1 · README | Quick start en ≤2 comandos | No hay sección de arranque. | Añadir `npm install` + `npm run dev`, con las variables necesarias nombradas por referencia a `.env.example`. | bloqueante |
| 4 | 1 · README | Sin enlaces a andamiaje de proceso | `README.md:38-42` enlazan `BRIEF.md`, `CLASIFICACION-ACTIVO.md`, `PLAN.md`, `QUE-FALTA.md` y `comunicacion-cliente/`, todos del set que retira 8b: quedarán rotos en el repo público. También `README.md:16-22` («Asset classification», con ids internos en español). | Quitar esa sección y la de clasificación; enlazar solo lo que queda en el árbol público. | bloqueante |
| 5 | 1 · README | Idioma inglés en la superficie | `README.md:20-22`: `04-Aplicaciones-web-empresariales`, `02-Chatbots-asistentes-agentes-IA`, `19-Activos-creativos-documentales-multimedia`, `confidence alta`; `README.md:42` «Cronological» (errata). `DESCRIPCION-PORTAFOLIO.md` tiene los títulos en español (`Resumen`, `Que hace`, `Como lo hace`…); `add-to-portfolio` la reescribe en su paso 4. | Todo en inglés y sin erratas (lo resuelve en gran parte el punto 1). | bloqueante |
| 6 | 1 · README | 2-3 decisiones técnicas no obvias explicadas | El README no explica ninguna. El código sí las tiene (rate limit que falla abierto tras Turnstile, `api/submit/route.ts:87-88`; comparación del bearer en tiempo constante, `runs/[runId]/route.ts:10-13`; IP fuera de los logs, `api/submit/route.ts:25-26`; salida estricta de Groq y presupuesto de razonamiento, `lib/ai.ts:10-17`). | Llevar 2 o 3 de ellas al README como «Design decisions». | bloqueante |
| 7 | 1 · barrido objetivo | Sin referencias a contratos internos en código ni tests | `src/app/runs/[runId]/route.ts:8` «Contract §1.2.5». `tests/e2e/placeholder.test.ts:132-265`: los ocho títulos de test llevan el prefijo `§6.T1`…`§6.T8` (numeración del correo corporativo interno, que retira 8b). `tests/e2e/placeholder.test.ts:283` «the B6 form» (fase interna). | Reescribir esos comentarios y títulos sin la referencia interna (el comportamiento ya lo describen). | bloqueante |
| 8 | 2 · Tests | Nombres que describen comportamiento y archivo bien nombrado | La suite e2e real (8 tests) vive en `tests/e2e/placeholder.test.ts`, y `:284` se titula `placeholder: home page renders the form`. `:207` promete «contrast AA», pero el test solo comprueba visibilidad y desborde horizontal: no mide contraste. | Renombrar el archivo (p. ej. `leverage-map.e2e.test.ts`) y el test `placeholder:`; medir contraste (p. ej. axe) o quitar «contrast AA» del título. | bloqueante |
| 9 | 3 · Comentarios | Los comentarios dicen la verdad | `src/app/api/submit/route.ts:141` «Generate leverage map via OpenRouter»: el proveedor es Groq desde el 2026-06-05 (`lib/ai.ts`). | Corregir el comentario. | bloqueante |

## Checklist completo

### Capa 1 — Primera impresión (README)

| Item | Estado | Evidencia |
|---|---|---|
| Abre con el problema de negocio | FAIL | #1 (la descripción del problema está en `README.md:7`, pero detrás del estado interno de la línea 3) |
| Stack con su porqué | FAIL | #2 |
| Quick start ≤2 comandos | FAIL | #3 |
| Credenciales demo visibles | NO_APLICA | La demo es un formulario público sin login |
| Login mock sin fricción | NO_APLICA | Sin login mock |
| Sin jerga interna ni meta-rótulos | FAIL | #1, #4, #7. La UI (`src/`) está limpia: 0 coincidencias de `polimatus/portfolio/fictitious/assessment/demo/sample/mock` como rótulo; los `placeholder=` de `bottleneck-form.tsx` son atributos HTML legítimos |
| Coherencia nombre↔contenido | PASS | Groq, Supabase, Upstash, Turnstile y React-PDF se integran de verdad (VFH del 2026-12-07, pruebas 2, 3, 7 y 8); Resend se declara «deferred» (`README.md:26`) y el envío es opcional (`api/submit/route.ts:237`) |
| Idioma inglés | FAIL | #5. La UI, los mensajes de `/api/*` (`api/submit/route.ts:52-228`, `runs/[runId]/route.ts:30-41`) y los 12 commits están en inglés |
| 2-3 decisiones no obvias explicadas | FAIL | #6 |

### Capa 2 — Honestidad de los tests

| Item | Estado | Evidencia |
|---|---|---|
| Asserts sobre reglas de negocio, no sobre el mock | PASS | `tests/unit/schema.test.ts:62-105` (`applyConfidenceGuard`), `tests/unit/cost.test.ts`; `tests/unit/submit-route.test.ts:90-138` mockea las dependencias pero comprueba lo que decide la ruta (falla abierto, 503 JSON, 500 JSON, IP fuera del log) |
| Nombres de comportamiento | FAIL | #8 (los unitarios sí pasan: «fails open when the rate limiter is down and still delivers the PDF», «never logs the client IP…») |
| Algún test fallaría si se rompe la lógica | PASS | `tests/unit/ai.test.ts:74-125` (recorte de rationale, guiones U+2011), `tests/e2e/placeholder.test.ts:172-185` (inyección de prompt) |
| Servicios: lo calculado, no lo devuelto por el mock | PASS | `tests/unit/cost.test.ts:4-35` llama a `computeRunCost` y `exceedsPerRunCeiling` reales |

### Capa 3 — Profundidad y comentarios

| Item | Estado | Evidencia |
|---|---|---|
| Comentarios con el porqué | FAIL | #9. Por lo demás, buena práctica: `api/submit/route.ts:25-32, 48-49, 87-88`, `bottleneck-form.tsx:90-91`, `runs/[runId]/route.ts:10-13`, `lib/ai.ts:10-17` |
| Afirmaciones implementadas y verificables | PASS (con observación) | Hay rastro auditable (filas en `proj_bottleneck_radar.runs`, VFH prueba 8). Ver observación 1 |
| Control de acceso en frontera real | PASS | Bearer con comparación en tiempo constante en el servidor (`runs/[runId]/route.ts:14-37`); RLS activo y `anon`/`authenticated` revocados (`supabase/migrations/0002_pool_schema.sql:35-45`) |
| Dependencias justificadas | PASS | 9 dependencias de runtime (`package.json`), cada una con un papel en el flujo |

### Capa 4 — Red flags automáticas

| Item | Estado | Evidencia |
|---|---|---|
| Sin `console.log` de debug | PASS | La única aparición, `src/lib/logger.ts:39`, es el destino del logger estructurado JSON con `redact()` |
| Sin credenciales hardcodeadas | PASS | Barrido de presencia (`service_role`, `SERVICE_ROLE_KEY`, `PRIVATE_KEY`, `BEGIN RSA/OPENSSH`): solo nombres de variable y grants SQL, sin valores |
| Sin `.env` versionado | PASS | El único archivo `.env*` en el índice es `.env.example`. El historial no se midió aquí: el hook asesor lo frena, y lo corre el developer (gate 2d de `add-to-portfolio`) |
| Rutas protegidas bloqueadas (medido) | PASS | `GET /runs/test-run-id` en la demo viva, con y sin bearer: `503 {"error":"Admin route not configured"}`, cerrada. Ver observación 1 |
| Sin 500 en el flujo principal | PASS | VFH del 2026-12-07: corridas `46032a83…` y `74b3d618…` `completed`; hoy `GET /` 200 y `POST /api/submit` sin token 400 JSON. No se lanzó hoy una corrida completa, para no crear filas ni gastar cuota de Groq |
| Sin TODO/FIXME/HACK/XXX | PASS | 0 coincidencias en `src/` y `tests/` |

## Observaciones (no bloquean por sí solas)

1. En producción, `ADMIN_SECRET` no está configurado: la ruta de auditoría responde `503 Admin route not configured` en vez de `401`. Está cerrada, pero la afirmación «every run is inspectable» no se puede ejercer sobre la demo y la respuesta delata un detalle de configuración. Opciones: configurar el secreto, para que responda 401 sin bearer, o no anunciar la ruta.
2. El repo ya es público. Los artefactos de proceso (sellos, VFH, `QUE-FALTA.md`, `BRIEF.md`, `PLAN.md`, `comunicacion-cliente/`, `00-ARQUITECTURA-PROYECTO.md`, `docs/GATE9_Revision_Reporte.md`, `reports/devsecops-audit-2026-06-05.md`) están hoy en el árbol público; la higiene 8b de `add-to-portfolio` los retira del árbol, no del historial.
3. `00-ARQUITECTURA-PROYECTO.md:16,132` nombran `revision-final` y Cliente Exigente; queda fuera de este barrido porque 8b lo retira.

## Lo que el reclutador sí va a valorar

La ruta de `/api/submit` está bien diseñada para fallar: siempre responde JSON, el limitador falla abierto detrás de Turnstile, la IP queda fuera de los logs y hay un tope de costo por corrida. La salida estructurada es estricta y valida con Zod. Hay un test e2e contra inyección de prompt y otro de entrada pobre que no inventa. La comparación del bearer es en tiempo constante, y la base tiene RLS con revocación explícita. El código ya está a nivel de portafolio; lo que falla es la presentación (README, títulos y comentarios).

## Nota de alcance de esta corrida

Territorio dado por el Cuartel General 1 el 2026-12-08: escribir **solo** este archivo y no corregir código. No se aplicó la cascada de invalidación de sellos de la skill (borrar `SELLO DE APROBACION PARCIAL.md` y `SELLO DE APROBACION FINAL.md`) ni se registró `GATE BLOQUEADO` en `QUE-FALTA.md`: las dos cosas quedan fuera de ese territorio y se elevaron al Cuartel para que decidan él y el developer.
