# VERIFICACION FUNCIONAL HUMANA

**Proyecto:** Bottleneck Radar
**URL verificada:** https://bottleneck-radar-one.vercel.app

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
