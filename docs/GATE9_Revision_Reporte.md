# GATE9 Revision Report

**Estado:** APROBADO  
**Fecha y ejecutor:** 2026-06-05 — `revision-final` / STRATEGIST  
**Proyecto:** `Bottleneck Radar`  
**Ruta de matriz:** `PLAN.md`  
**WF-011:** PASS

---

## Resumen de hallazgos

- Sin fallos `CRITICO` abiertos en `core`, perfil primario `04`, ni perfiles secundarios `02` y `19`.
- `reports/devsecops-audit-2026-06-05.md` registra `vuln` = PASS, con el unico warning ya corregido dentro de la misma auditoria.
- Evidencia funcional existente en `QUE-FALTA.md` registra `npm run check`, `npm run test`, `npm run build` y `npm run test:e2e` en verde el 2026-06-05 con servicios reales.
- `DIRECCION-VISUAL.md` confirma `Resultado: SI`.
- `INSPECCION-VISUAL.md` confirma `Resultado: SI`.
- Versionado propio cumplido: el proyecto vive en su propio repo Git y `origin` apunta de forma inequivoca a `https://github.com/Articrafter93/bottleneck-radar.git`.

## Evidencia de Gate 9

| Verificacion | Estado | Evidencia |
|---|---|---|
| Correo corporativo inicial | PASS | `comunicacion-cliente/2026-06-03-01-correo-corporativo-inicial.md` |
| Clasificacion final | PASS | `CLASIFICACION-ACTIVO.md` |
| Full-Stack Matrix | PASS | `PLAN.md` |
| WF-011 | PASS | Validacion manual de la matriz: sin capas `bloqueada`, sin filas `PENDIENTE`, capas `APLICA` con decision/riesgo/evidencia/owner/gate; capas `NO APLICA` con razon concreta |
| DevSecOps | PASS | `reports/devsecops-audit-2026-06-05.md` |
| Direccion visual | PASS | `DIRECCION-VISUAL.md` |
| Inspeccion visual | PASS | `INSPECCION-VISUAL.md` |
| Versionado propio | PASS | `git rev-parse --show-toplevel`, `git remote -v`, `QUE-FALTA.md` |
| Cliente Exigente Mode B | PASS | `comunicacion-cliente/2026-06-05-03-revision-cliente-exigente.md` |

## Perfiles aplicados

- `core`
- `04-Aplicaciones-web-empresariales`
- `02-Chatbots-asistentes-agentes-IA`
- `19-Activos-creativos-documentales-multimedia`

Perfiles `NO APLICA`: ninguno fuera de los no requeridos por la clasificacion final.

## Cobertura Full-Stack

### Capas `cubierta`

- Frontend
- APIs and backend logic
- Database and storage
- Auth and access control
- Hosting and deployment
- Cloud and compute
- CI/CD pipeline
- Version control
- Security and permissions
- Rate limiting
- Caching and CDN
- Testing strategy
- Observability
- Error tracking and alerting
- Cost management
- Compliance and data privacy
- Availability and recovery

### Capas `no_aplica`

- Load balancing and scaling — Vercel gestiona el escalado horizontal para este activo portfolio-grade; no hace falta un tier explicito de balanceo.

### Capas `bloqueada`

- Ninguna

## Veredicto

**PR_APPROVED**

El activo supera GATE 9 a nivel tecnico. La ruta de sello parcial queda respaldada por:

- `PR_APPROVED`
- `WF-011 PASS`
- `EXITO TOTAL` del Cliente Exigente Modo B
- `DIRECCION-VISUAL.md` = `SI`
- `INSPECCION-VISUAL.md` = `SI`

## Accion requerida

Listo para el siguiente paso permitido por doctrina: **sincronizacion GitHub del estado local aprobado**, y despues la ruta `vrc` / deploy-final-close si se invoca explicitamente.

---

# Re-revisión GATE 9 — 2026-12-08

**Estado:** RECHAZADO (`PR_REJECTED`)
**Fecha y ejecutor:** 2026-12-08 — `revision-final`, Frente de Bottleneck Radar 1 (macro Portafolio Profesional), en solo lectura
**Commit auditado:** `7d96aa2` más el cambio sin commit de H1, H2 y la migración `0003` (formulario, `page.tsx`, `email.ts`, `tests/unit/email-field.test.ts`, migraciones `0001` y `0003`)
**Contexto:** re-sellado después de que `reclutador-exigente` devolvió NO_APTO_PORTAFOLIO, con la cascada de sellos aplicada. El registro del 2026-06-05, arriba, se conserva sin cambios.
**Ruta de la matriz:** `PLAN.md` · **WF-011:** FAIL (ver R3)

## Resumen

El código pasa los controles estáticos críticos. El rechazo viene de cuatro frentes: la doctrina posterior al 2026-06-05 (7.1, observabilidad de un activo vivo), una dependencia de producción con un aviso alto, una matriz con evidencia que ya no es cierta, y métricas de rendimiento y accesibilidad que no se pudieron medir hoy.

## Hallazgos bloqueantes

| # | Control | Evidencia | Acción requerida |
|---|---|---|---|
| R1 | Cero vulnerabilidades sin parchear | `npm audit --omit=dev`: `zod <4.6.6`, **high** (GHSA-mrhx-c7xc-m3w5); la corrección es zod 4, con cambios incompatibles. `npm audit` completo: 4 vulnerabilidades (3 moderate en dependencias de desarrollo, entre ellas `@vitest/mocker <=4.1.11`; 1 high) | Migrar a zod 4 y actualizar las de desarrollo. Hay que instalar dependencias, lo que necesita el sí del developer |
| R2 | 7.1 Observabilidad de un activo que queda vivo | Las filas `Observability` y `Error tracking and alerting` solo tienen logs y la tabla `runs`. No hay herramienta de vigilancia sobre `bottleneck-radar-one.vercel.app`, ni canal de alerta, ni constancia de que una alerta haya llegado | Un monitor (Better Stack, plan gratuito; según `CONTEXTO-PRODUCCION.md` de la vitrina quedan cupos) sobre la URL canónica, con alerta por correo y una prueba de alarma ejercida con su constancia. Es configuración de una cuenta externa: necesita el sí del developer |
| R3 | WF-011, evidencia veraz en la matriz | `Database and storage` y `Compliance and data privacy` dicen «90-day auto-delete (Supabase scheduled function)», que nunca existió (lo corrige la `0003`). `Version control` dice «GitHub private repo», y el repo es público. `CI/CD pipeline` mitiga con «branch protection + required PR previews», pero `gh api …/branches/main/protection` devuelve **404 Branch not protected**. `Testing strategy` declara «Lighthouse ≥ 90 × 4», sin evidencia vigente | Corregir las filas en `PLAN.md` con evidencia real. Para la protección de rama: activarla (cambio de configuración del repo, lo decide el developer) o quitar esa mitigación de la fila |
| R4 | Cero warnings | `npm test` imprime el aviso de Vite «ESM syntax in a file loaded as CommonJS (vitest.config.ts)» | **Resuelto el mismo día:** `vitest.config.mts`, con `import.meta.dirname` en lugar de `__dirname` (el loader nativo de Vite lo pedía). `npm test`: 0 avisos, 29/29 |
| R5 | B1, B2, B3, B10 y B11 (Core Web Vitals y Lighthouse ≥ 90 en móvil) y C8 (axe), todos CRÍTICOS | Sin medir hoy: la API de PageSpeed devolvió «Quota exceeded» y no hay Lighthouse ni axe instalados en el proyecto | Medir con Lighthouse y axe (una herramienta en el scratchpad, con el OK del developer, o la que use el Frente de la Vitrina) sobre la URL canónica en móvil |

## Fallos MAYORES (deuda registrada; dos o más rechazan)

| ID | Criterio | Evidencia |
|---|---|---|
| B9 | Fuentes solo vía `next/font` | `src/app/globals.css:3-19` carga Source Serif 4 con `@font-face`. Se eligió así porque el PDF usa los mismos archivos locales, pero el control pide `next/font` |
| B8 | Scripts de terceros con `lazyOnload` | Turnstile (`bottleneck-form.tsx:119-124`) usa la estrategia por defecto con `async defer`. Es justificable porque el envío depende del widget, pero no cumple el control tal como está escrito |

## Lo que pasa

| Control | Evidencia |
|---|---|
| Correo corporativo | `comunicacion-cliente/2026-06-03-01-correo-corporativo-inicial.md` |
| Clasificación viva | `CLASIFICACION-ACTIVO.md`: `estado_clasificacion: "final"` (l. 53), `confianza_clasificacion: "alta"` (l. 43) |
| A1, A6, A7, A10 | Un solo `<h1>` por página (`page.tsx:11`, `result/[runId]/page.tsx:41`); 0 `any`; `"strict": true`; sin `useEffect` con recursos externos |
| B4 | 0 `<img>` nativos |
| Sin supresiones | 0 `eslint-disable`, `ts-ignore` y `ts-expect-error` |
| Errores | `tsc --noEmit` 0, `eslint .` 0, unit 29/29, `next build` limpio |
| Seguridad | Sin secretos en el árbol; RLS activo y `anon`/`authenticated` revocados; bearer en tiempo constante |
| Datos | Migración `0003` aplicada y verificada en el pool B (solo el `comment on table`; 4 filas intactas) |
| Navegador normal | La demo canónica abre sin login (las URL de deployment y preview están detrás del SSO de Vercel: no se enlazan) |
| Dirección e inspección visual | `DIRECCION-VISUAL.md` y `INSPECCION-VISUAL.md`: `SI` (2026-06-04). Pendiente de confirmar que siguen vigentes tras el cambio del formulario |

## No ejecutado

- `cliente-exigente` Modo B: no corresponde mientras el veredicto propio sea `PR_REJECTED`.
- e2e con servicios reales (9 tests): se corre en la re-revisión, una vez resuelto R1.

## Acción requerida

Resolver R1 a R5, y B8 y B9 o su justificación aceptada. Después, re-revisión con delta audit sobre esos IDs, `cliente-exigente` Modo B, `reclutador-exigente`, VFH y `vrc`.

## Delta audit — 2026-12-08 (rama `fix/gate9-rereview`, sin commit)

| ID | Estado | Evidencia |
|---|---|---|
| R1 | **PASS** | zod 4.6.7 (`z.email()`, `z.flattenError()`) y vitest y `@vitest/coverage-v8` en 4.1.12, instalados con `--ignore-scripts` (alternativa segura del asesor). `npm audit`: **0 vulnerabilidades**. tsc 0, lint 0, unit 29/29 sin avisos, `next build` limpio |
| R2 | **PASS** | Better Stack (plan gratuito, equipo `t578635`): monitor `5379460` sobre la URL canónica, HTTP cada 180 s, alerta por correo, `up` en la API. **Constancia de que la alerta llega, del 2026-12-08:** «Send test alert» falló dos veces del lado de Better Stack («Something went wrong»); en su lugar, el monitor temporal `5379477` sobre `/alert-test` (404) abrió el incidente real `1064859795` («Status 404», 12:16 GMT-5) y el developer confirmó en la sesión del frente que el correo «New incident started» llegó a su bandeja (con captura). Después se borró el monitor temporal; la cuenta queda con 7 de 10 monitores |
| R3 | **PASS** (actualizado el mismo día: protección de `main` activada por el developer y medida con `gh api`: PR obligatorio, 0 aprobaciones, force push y borrado bloqueados) — registro original: | `PLAN.md` corregido: Database, Version control (repo público), Compliance (sin retención automática, aviso veraz, campo de correo condicionado) y Testing strategy (Lighthouse con evidencia). La protección de `main` todavía no está activa (`gh api …/protection` da 404 y los rulesets de `main` están vacíos a esta hora): la activa el developer y se vuelve a medir |
| R4 | **PASS** | Ver arriba |
| R5 | **PASS (sobre el deployment vigente)** | Lighthouse 12.8.2, móvil, 3 corridas sobre la URL canónica (deployment `ef51078`); mediana: Performance **95**, Accessibility **100** (axe-core, 0 auditorías fallidas), LCP **1.92 s**, CLS **0.022**, TBT **182 ms** (proxy de INP). `render-blocking-resources` = 1 (B10); el insight solo señala el CSS de Next, de 3 KB, sin ahorro estimado. Hay que repetirlo sobre el deployment nuevo antes del sello |
| B9 | **PASS** | Source Serif 4 se carga con `next/font/local` en `src/app/layout.tsx`. Se retiraron los `@font-face`; el PDF sigue usando los mismos TTF de `public/fonts` |
| B8 | **Justificado** | Turnstile sin `lazyOnload`: el botón de envío depende del token del widget, y retrasarlo hasta el `onload` de la página dejaría el formulario bloqueado más tiempo. La estrategia por defecto, `afterInteractive`, con `async defer`, es la adecuada para un script que bloquea un flujo crítico |
| Extra | **PASS** | Quitadas tres referencias internas que quedaban en el código: `globals.css` y `LeverageMap.tsx` («contract §2.3») y el comentario «private during development» de `layout.tsx` |

**Bloqueo nuevo, de entorno y no de código:** el e2e local falla en el primer test por credenciales viejas en `.env.local`. Upstash responde `WRONGPASS` y el limitador falla abierto, que es lo esperado. Supabase responde «server credentials are not configured», y la ruta da `503 Storage unavailable`. Las credenciales nuevas del 7-dic están solo en Vercel. No se escribió ninguna fila ni se llamó a Groq. Para correr el e2e, el developer pone las credenciales locales; el agente no toca secretos.

**Estado:** sigue `PR_REJECTED` hasta R2, la protección de rama de R3 y el e2e verde.

## Cierre del delta — 2026-12-08

| Control | Estado | Evidencia |
|---|---|---|
| R1 a R5, B8, B9 | **PASS / justificado** | Ver las tablas de arriba (commits `b3df93b`, `9402679`, `0ba9226`) |
| Rate limiter (hallazgo de la re-revisión) | **PASS** | `@upstash/ratelimit` respondía `success: true` con `reason: "timeout"` sin lanzar error, y el limitador se apagaba en silencio. `src/lib/ratelimit.ts` lo convierte ahora en un error que la ruta registra, con 5 tests (`1ceff73`) |
| E2E con servicios reales | **PASS 9/9** | Pruebas 2 a 6 en la corrida de la tarde. Las pruebas 1, 7, 8 y 9 pasaron después de corregir el entorno: 4/4 en 24.7 s; la 7 da **429** en la sexta petición |
| Unit / tsc / lint / build | **PASS** | 34/34, 0, 0, build limpio |
| `npm audit` | **PASS** | 0 vulnerabilidades |

**Causa del falso `WRONGPASS` (de entorno, no de código):** el Windows del developer tiene `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` definidas de forma global, con un token viejo. Next no reemplaza una variable ya presente en el proceso, así que el `.env.local` nunca se usaba. Comprobado solo con presencia y longitudes, sin imprimir valores. Con esas dos variables quitadas del proceso, el token de `.env.local`, copiado de la consola de Upstash, da `PONG`, y el limitador bloquea la sexta petición. Las e2e de arriba corrieron así (`env -u UPSTASH_REDIS_REST_URL -u UPSTASH_REDIS_REST_TOKEN`).

**Pendiente fuera de este reporte:** producción usa las variables de Vercel, que el developer actualizó y redesplegó (`dpl_rhdnPGdgfWWMfqWYtaMT5k6bPZZP`, READY). El límite en vivo se prueba en la VFH (prueba 7).

## Veredicto de la re-revisión

**PR_APPROVED** (`WF-011 PASS`). Siguiente: `cliente-exigente` Modo B → `reclutador-exigente` → VFH en Chrome → `vrc`.
