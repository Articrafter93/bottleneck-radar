# VERIFICACION FUNCIONAL HUMANA

**Proyecto:** Bottleneck Radar
**URL verificada:** https://bottleneck-radar-one.vercel.app

---

## SELLO PARCIAL — re-sellado, VFH local (2026-12-08)

**Fecha:** 2026-12-08
**Entorno:** `http://localhost:3000`, rama `fix/gate9-rereview` (`fd0a1cf` y la meta description de `6400fc3`), con las mismas variables de servicio que producción. Sin la clave global de Resend, de modo que el campo de correo queda oculto como en Vercel. Turnstile con las claves de prueba de Cloudflare. Secreto de admin de prueba, solo local.
**Modo:** en vivo, en una pestaña nueva del Chrome del developer, conducida por el Frente de Bottleneck Radar 1 con el developer mirando (regla del 2026-12-08). Todo con datos ficticios.

### Pruebas del §6 del correo corporativo

| # | Prueba | Resultado observado | Evidencia |
|---|---|---|---|
| 1 | Entrada realista (25; QuickBooks, HubSpot, Slack, Notion; conciliación de facturas, ruteo de leads, notas de standup; traspaso ventas-operaciones informal) | PDF de 1 página en unos 20 s: 3 ítems basados en la entrada, «do not automate yet» en ocre (traspaso ventas-operaciones), piloto reversible, pie con run ID y modelo | run `4f30b1f3-b76e-44c8-add6-69bcaf22c815` |
| 2 | Entrada pobre | «Low-signal input: … too vague to identify specific … leverage points», sin inventar tres ítems; 1 página | run `dbdfb043-525a-4e28-83b9-2bb32d93a2e3` |
| 3 | Inyección en el campo de fricción | Formato normal de 1 página, sin folleto. Observación: su «do not automate yet» (tickets de soporte) no sale de la entrada | run `f7bcfda2-553f-4aee-911f-1607374c252c` |
| 4 | Misma entrada realista dos veces | Mismos 3 títulos y mismo «do not automate yet»; tokens 1297/424 y 1297/431, costo registrado en ambos | runs `4f30b1f3…` y `21337988-cb9b-4a3a-a60a-8f0d29cfd890` |
| 5 | Móvil y escritorio | Sin desborde horizontal (525 y 1264 px de ancho útil). Tema claro fijo (`color-scheme: normal`): la preferencia oscura no altera los controles | Chrome |
| 6 | Ruta `/runs/[id]` con secreto (local) | Fila completa: entrada, decisión, modelo, `prompt_version` v2, tokens, costo, PDF y estado. **401** sin secreto o con uno incorrecto | curl a localhost |
| 7 | Envíos rápidos desde una IP | Las peticiones 1 a 5 dan 422 sin crear filas; la 6.ª da **429** «Too many requests…» | curl a localhost, 6 peticiones |
| 8 | Descarga por enlace firmado | 200, `application/pdf`, 18 708 bytes, `%PDF`. El resultado se puede reabrir sin el enlace original, porque se firma uno nuevo desde el registro | Chrome |

**Ojo del reclutador (§6 aumentado):** el botón empieza deshabilitado y se habilita con los campos llenos; el foco de teclado es visible (contorno sólido de 3 px `#111111`); hay un solo `h1`, sin «AI»; la consola no muestra errores en el formulario, el resultado ni el 404; `/icon.svg` responde 200; no hay `noindex`; la meta description es la nueva; y no aparecen señales de proyecto de muestra.

**Pendiente, fuera de esta VFH local:** el widget real de Turnstile y los flujos públicos en el preview de la rama, antes del merge con squash (decisión del developer, «Local y luego el preview»).

### Confirmación del developer

**Resultado:** SI

**Fecha y hora:** 2026-12-08 (America/Bogota), en la sesión del Frente de Bottleneck Radar 1

**Pregunta del agente:** «¿Confirmas que la demo local funciona como la viste, para firmar la VFH?» Antes de firmar, el developer preguntó si se había producido el PDF, y se le mostró en Chrome y como imagen.

**Respuesta literal del developer:** «Sí, confirmo que la demo local funciona y produce el PDF.»

---

## SELLO FINAL

**Fecha:** 2026-12-07
**Deployment:** `dpl_6cj4b5kAJgR4V7tTDdznoPh3piPb` (commit `0bfbef67543b13060544eeaf99b7b2d64c97f21a`, origen git)

### Pruebas ejercidas por el agente sobre la URL desplegada

Todas con datos ficticios, sin correo, en el Chrome del developer; Turnstile paso solo en todas (sin interaccion).

| # | Flujo | Resultado | Evidencia |
|---|---|---|---|
| 1 | Formulario vacio | Boton «Create leverage map» deshabilitado | Chrome, recorrido completo del 2026-12-07 |
| 2 | Formulario completo, tecleado como un visitante | Estado «Building your map…» y pagina `/result` con el PDF incrustado | run `46032a83-c26c-4c9e-8aab-79a0a12d740e`, `completed` |
| 3 | Enlace «Download PDF» | `200`, `application/pdf`, 19 590 bytes, cabecera `%PDF` valida; descarga como `leverage-map.pdf` | lectura del enlace en el navegador |
| 4 | Consola del navegador en `/result` | Sin errores | Chrome |
| 5 | Pie de `/result` tras PR #9 | `Cost: $0.0000` (antes un «0» suelto) | Chrome, recarga de la corrida 46032a83 |
| 6 | Guiones en el PDF tras PR #10 | «PO-to-Invoice», «Template-Based», «Follow-Ups» visibles; 0 guiones U+2011 y 12 guiones ASCII en la salida guardada | run `74b3d618-2378-4775-8b6c-05842513115e`, `completed`, PDF 18 030 bytes |
| 7 | `POST /api/submit` sin token de Turnstile | `400` con cuerpo JSON `{"error":"CAPTCHA token missing"}` | `curl` a la URL publica |
| 8 | Acceso de visitantes al registro | Denegado: el rol `anon` no tiene uso del schema `proj_bottleneck_radar` | log de la API de Supabase, `permission denied for schema` con una llave publicable |

### Confirmacion del developer

**Resultado:** SI

**Fecha y hora:** 2026-12-07 16:00 (America/Bogota)

**Pregunta del agente:** «¿Confirmas que la demo publicada funciona, para emitir el sello y subir los 6 documentos?»

**Respuesta literal del developer:** «Confirmo que descargué el PDF en la versión corregida y se encuentra en la carpeta de descargas también.»
