# Revision Cliente Exigente — Bottleneck Radar (re-sellado)

**Fecha:** 2026-12-08
**Modo:** B — VALIDACION FINAL
**Proyecto:** `Bottleneck Radar`
**Estado auditado:** rama `fix/gate9-rereview` (`d8ea367`) y la demo viva `https://bottleneck-radar-one.vercel.app` (deployment `dpl_rhdnPGdgfWWMfqWYtaMT5k6bPZZP`, commit `ef51078`)
**Contexto:** re-sellado tras la cascada del 2026-12-08 (`reclutador-exigente` NO_APTO). `revision-final` re-revisión: `PR_APPROVED` / `WF-011 PASS` (`docs/GATE9_Revision_Reporte.md`).

Estimados:

He revisado el activo punto por punto contra el correo corporativo del 2026-06-03, que sigue siendo el contrato vinculante. Gran parte del contrato se cumple y con evidencia mejor que la de junio. Pero hay tres exigencias incumplidas, una de ellas explícitamente no negociable, y en Modo B no existe aprobación condicional.

EXIGENCIAS_NO_CUMPLIDAS

| # | Sección del correo | Exigencia | Estado actual | Acción requerida | Severidad |
|---|---|---|---|---|---|
| 1 | §2.1 Voice and tone (non-negotiable) | «No "AI" in the page title or hero. Say what it does, not what powers it.» | El hero de la portada dice «Where AI would actually move the needle.» (`src/app/page.tsx:11`) y su texto de apoyo «the top three places to use AI» (`page.tsx:14`). La misma frase titula la página de resultado (`src/app/result/[runId]/page.tsx:58`) y el encabezado del PDF (`src/lib/pdf/LeverageMap.tsx:142`). | Reescribir el hero para que diga lo que el producto hace, sin «AI»: por ejemplo «Where your week actually gets stuck, and what to fix first.» Aplicar el mismo criterio al subtítulo del resultado y al encabezado del PDF. Actualizar los dos tests e2e que buscan el texto del heading. La divulgación del modelo en el pie del PDF y en la línea del resultado **se mantiene**: el contrato la exige (§5.2). | crítica |
| 2 | §4.1.6 Acceptance criteria | Lighthouse ≥ 90 en Performance, Accessibility, Best Practices y SEO, sobre la URL desplegada | Lighthouse 12.8.2, móvil, 3 corridas sobre la URL canónica (mediana): Performance **97**, Accessibility **100**, Best Practices **96**, **SEO 60**. La única auditoría SEO que falla es `is-crawlable` («Page is blocked from indexing»), por `robots: { index: false, follow: false }` en `src/app/layout.tsx`. | Quitar el `noindex`: una demo pública de portafolio, que además se mostró en una vacante de SEO, debe ser indexable. Si el developer decide mantenerlo, tiene que quedar como nota de cambio firmada al contrato; sin esa nota, el criterio no se cumple. | mayor |
| 3 | §4.1 / política de cero warnings | Sin errores en consola en el flujo público | La única falla de Best Practices es `errors-in-console`: `GET /favicon.ico` → **404** en cada carga. Además, la pestaña del navegador del reclutador queda sin ícono. | Añadir un ícono de la app (por ejemplo `src/app/icon.svg`: una «B» en la serif del proyecto, `#111111` sobre `#FAFAF7`, sin gradientes), coherente con §2.3. Es interfaz del navegador, no iconografía de la página. | menor |

## Lo que sí cumple (verificado hoy)

- **§1.2 Alcance funcional:** formulario, pipeline compuesto (forma de la entrada → Groq con salida estricta → validación Zod → React-PDF → almacenamiento privado → fila de auditoría), PDF de una página y descarga por enlace firmado. e2e 9/9 con servicios reales el 2026-12-08.
- **§1.3 Lo que no debe hacer:** sin chatbot, sin CTA de venta, un solo campo opcional de correo, que hoy solo aparece si la entrega por correo está configurada (`isEmailDeliveryEnabled`).
- **§1.4 No funcionales:** degradación con error legible (tests de la ruta: 503 y 500 en JSON); consistencia entre corridas (e2e «identical input…»).
- **§1.5 / §3.4 Abuso:** Turnstile primero y limitador después. El limitador ya no se apaga en silencio: ante un timeout registra el fallo (`1ceff73`), y bloquea la sexta petición (e2e 7: 429).
- **§2.4 Accesibilidad:** Lighthouse Accessibility 100, con 0 auditorías axe fallidas.
- **§4.3 Privacidad:** el aviso del formulario dice que es una demo pública, que las respuestas y el PDF se guardan de forma privada para auditoría, y pide no ingresar datos confidenciales. Se retiró la promesa falsa de borrado a 90 días (UI y migración `0003`).
- **§5.2 Seguridad:** clave del modelo solo en el servidor, bucket privado con URL firmada, RLS activo y roles públicos revocados, `npm audit` en 0.
- **Señales de muestra en la superficie visible:** ninguna (barrido de `src/`).

## Decisión

- **Veredicto:** `EXIGENCIAS_NO_CUMPLIDAS`.
- **Impacto:** GATE 9 sigue bloqueado del lado cliente. `SELLO DE APROBACION PARCIAL.md` **no** se emite. Los sellos ya estaban eliminados por la cascada del 2026-12-08, así que no hay nada más que invalidar.
- **Para re-evaluar:** corregir los tres puntos, volver a medir Lighthouse en las cuatro categorías sobre el deployment nuevo (o sobre el preview de la rama, que está detrás del SSO de Vercel y se mide desde la sesión del developer) y repetir este Modo B.

Quedo atento.

— Cliente Exigente — Antigravity Projects
