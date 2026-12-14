# Validación MR-S5 — Informe técnico mínimo

14 de diciembre de 2026. Local, datos sintéticos y contextos nuevos. Sin publicar ni acceder al origen personal 5211; prueba guiada pendiente.

## Resultados

- `npm test`: **285/285**, sin fallos. Tres pruebas nuevas verifican lista permitida, exclusión de marcadores privados y campos arbitrarios, sanitización del identificador del arranque, tipos/enums desconocidos, null explícito y captura sin mutación.
- `npm run build`: TypeScript/Vite y paquete offline correctos, **124 recursos, 2.762.862 bytes**, versión `4011a420168faf06`.
- `npm run check:resources`: correcto. JS inicial gzip **48.936/50.000 bytes**, CSS **21.985/22.000 bytes**. Sin ampliar límites, añadir dependencias o CSS.
- Prueba dedicada inicial: **8/8** casos en Chromium escritorio y WebKit móvil emulado, revisión/descarga/cancelación/Escape, ausencia de contenido privado, errores de módulo y descarga con reintento, original ilegible, offline preparado, teclado, 320 px, alto contraste y movimiento reducido. La suite general añade el caso de pestaña de consulta en ambos navegadores.
- Rendimiento: **6/6** muestras correctas con `playwright.performance.config.ts`, laboratorio aislado. No son mediciones de campo.
- `review:build` y `review:check`: paquete vigente; 20 fichas / gates humanos pendientes. Las fuentes nuevas forman parte de la huella de revisión; no se aprobaron personas ni contenido profesional.
- Navegador integrado: origen 5235, Datos y respaldo → Ayuda → Preparar informe; título enfocado, campos permitidos y Live desconocido comprobados. Revisión visual de capturas de ventana reales; no son un iPhone físico y la barra inferior no se ocultó.

Suite general `npx playwright test`: **449 correctas, 1 omitida, 0 fallos**, de 450 casos. Incluye **10/10** casos del informe, también la pestaña de consulta en ambos navegadores. Sin retries.

## Evidencia visual

Captura de escritorio: revisión y primeros campos del JSON; los botones de descarga/cierre quedan más abajo y se ejercitan en las pruebas.

![Revisión técnica en escritorio](review-chromium-desktop.jpg)

WebKit móvil emulado: acceso y explicación del alcance, con navegación inferior real. El informe continúa al desplazar; no hay desbordamiento horizontal a 320 px.

![Informe técnico en móvil emulado](review-webkit-mobile.jpg)

## Conservación y límites

Las pruebas comparan todos los valores de localStorage antes/después de revisar, descargar, cerrar y fallar. Un archivo descargado coincide exactamente con el texto revisado. Marcadores privados de nombre, ID, notas, búsquedas y texto ilegible quedan fuera del informe. Las pruebas de la función incluyen credenciales, URL y errores arbitrarios como campos extra: no se proyectan. No hay telemetría, llamada al proveedor, subida, ticket, nueva migración o reparación.

`readable` y `pendingSave` describen el store cargado, no verifican de nuevo el disco ni la durabilidad del dispositivo. Live no se carga ni diagnostica. No se garantiza descarga física, compatibilidad universal, anonimización de archivos modificados por terceros, recuperación de datos o atención de soporte. Canal, responsable, política de adjuntos, revisión profesional y observación humana siguen pendientes. No VoiceOver ni pruebas físicas de móvil.
