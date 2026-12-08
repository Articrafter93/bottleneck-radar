# Revision Cliente Exigente — Bottleneck Radar (re-sellado, segunda pasada)

**Fecha:** 2026-12-08
**Modo:** B — VALIDACION FINAL
**Proyecto:** `Bottleneck Radar`
**Estado auditado:** rama `fix/gate9-rereview` (`f0bac3e`, PR #12): build de producción local, VFH local del developer y el preview `dpl_9KtUrW8bUxHTZuAubEw5SVKVP7C2`
**Contexto:** segunda pasada después de `2026-12-08-04-revision-cliente-exigente.md` (EXIGENCIAS_NO_CUMPLIDAS: tres hallazgos). `revision-final`: `PR_APPROVED` / `WF-011 PASS`.

Estimados:

He revisado los tres hallazgos de mi correo anterior y el resto del contrato contra el estado actual. Los tres están resueltos y verificados.

EXITO TOTAL

| # | Hallazgo anterior | Verificación |
|---|---|---|
| 1 | «AI» en el hero (§2.1) | El hero dice «Where your week actually gets stuck, and what to fix first.», sin «AI» en el título, el hero, el texto de apoyo ni el resultado. El encabezado del PDF dice «Where your week actually gets stuck · {fecha}». Verificado en local y en el `h1` del preview. La divulgación del modelo sigue en el pie del PDF y en la línea del resultado (§5.2) |
| 2 | SEO 60 por `noindex` (§4.1.6) | Se quitó el `noindex` por decisión del developer (`robots` ausente en local y en el preview). Lighthouse 12.8.2, móvil ×3, sobre el build de producción local de `f0bac3e`: **Performance 92, Accessibility 100, Best Practices 100, SEO 100**. Además se corrigió una regresión propia: la precarga de 570 KB de fuentes, que bajaba el LCP |
| 3 | `favicon.ico` 404 en consola | `src/app/icon.svg` responde 200 (`image/svg+xml`) y el HTML del servidor lo declara (`<link rel="icon" href="/icon.svg?…">`). Best Practices 100, sin errores en consola |

**El resto del contrato sigue cumplido y verificado hoy:**
- VFH local firmada por el developer: las 8 pruebas del §6, en vivo en su Chrome.
- e2e 9/9 con servicios reales y unit 34/34.
- `npm audit` 0.
- Limitador con 429 en la sexta petición y fallo abierto con log.
- Ruta de auditoría con 401 sin secreto.
- PDF de 1 página por enlace firmado.
- Aviso de privacidad veraz.
- Campo de correo solo cuando la entrega está configurada.
- Monitoreo con alerta probada.

**Condiciones que quedan en manos de `vrc`** (decisión del Cuartel, no son exigencias abiertas de este correo):
1. Repetir Lighthouse en las cuatro categorías sobre la **URL pública** después del deploy y antes del `SELLO DE APROBACION FINAL`. Si alguna da menos de 90, se revierte al deployment anterior.
2. Comprobar el **Turnstile real** y el flujo completo en la URL pública. En el preview el widget responde `110200`, porque el dominio no está autorizado para la clave del sitio; es lo esperado, porque solo `bottleneck-radar-one.vercel.app` está autorizado, y no se envió nada desde ahí.

## Valor de mercado estimado

- 🇨🇴 **Colombia**: USD $8,000 – $13,000 (justificación: herramienta de diagnóstico con pipeline IA compuesto y auditable, PDF en el servidor, defensa contra abuso que falla de forma visible, monitoreo con alertas probadas y un criterio editorial poco común en entregables para pymes).
- 🇪🇺 **Europa**: EUR €12,000 – €19,000 (justificación: el mismo alcance se cotiza más por trazabilidad de cada corrida, privacidad honesta y un endpoint IA público endurecido y observado).
- 🇺🇸 **Estados Unidos**: USD $16,000 – $26,000 (justificación: producto vertical de diagnóstico operativo con artefacto descargable, consistencia entre corridas medida y una operación lista para mostrarse a clientes de advisory).

Notas: frente a junio, el valor sube por la operación demostrable (monitoreo con alerta probada, fallos visibles en el limitador, cero vulnerabilidades) y por una presentación lista para reclutador. La diferencia entre mercados está en el valor que se da a la auditabilidad y al reemplazo del primer diagnóstico de un consultor.

## Decisión

- **Veredicto:** `EXITO TOTAL`.
- **Impacto:** desbloquea el GATE 9 del lado del cliente. El `SELLO DE APROBACION PARCIAL.md` puede emitirse cuando se cumplan las demás condiciones de `revision-final`: `PR_APPROVED` (cumplido), reclutador `APTO_PORTAFOLIO` (cumplido), VFH `SI` (cumplido), dirección visual y la inspección visual vigentes.

Quedo atento.

— Cliente Exigente — Antigravity Projects
