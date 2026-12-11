# MR3.14 · Validación de valores anteriores

11 de diciembre de 2026. [Alcance de la etapa](../PENDING-VALUES-INTEGRITY.md). Cambios locales sin publicación.

## Resultados técnicos

- Compilación TypeScript, Vite y paquete offline: correctos.
- `npm test`: **233/233**.
- Regresión completa: **302/302**, Chromium escritorio y WebKit móvil emulado, sin reintentos; 2,7 min. Incluye seis recorridos nuevos de referencias y copia.
- Rendimiento: **6/6**, LCP mediano de **128 ms** en escritorio y **100 ms** en móvil emulado, CLS 0. Tres muestras por perfil de laboratorio en localhost, sin acreditar rendimiento físico o de campo.
- Presupuesto: JS inicial gzip **49.962 / 50.000 bytes**, CSS inicial **21.467 / 22.000 bytes**, sin aumentar límites. El CSS de Live sigue diferido.
- Offline: **106 recursos**, **2.578.230 bytes**, versión `8232085cc9762c89`.
- `review:check`: paquete vigente; sus 140 decisiones profesionales permanecen pendientes.

Los casos nuevos prueban: copia completa en una sola revisión; conservación exacta de completadas, notas, esfuerzo y tipo de serie; rechazo de valores o modalidades incompatibles; segundos sin convertir repeticiones; cronómetro activo protegido; pestaña lectora y revisiones antiguas sin escritura; cuota con todas las pendientes en memoria y disco anterior sin mezcla parcial. La compatibilidad se aplica antes del límite de tres referencias.

Los recorridos de navegador utilizan tres sesiones recientes de otro conteo y una sesión anterior compatible con dos series efectivas distintas. Live copia solo la última serie efectiva a las pendientes, conservando la ya completada y el historial original byte a byte. Se comprueba persistencia al recargar, referencia del formulario manual, foco, operación offline y reflujo a 320 px con alto contraste y movimiento reducido. La prueba manual inicial usaba un ID simple como valor de la opción; se corrigió para seleccionar su etiqueta real. No se alteró el comportamiento del producto para corregir ese selector de prueba.

## Inspección y capturas reales

Navegador integrado en un origen nuevo `http://127.0.0.1:5212`, distinto de producción y del origen de la prueba guiada pendiente. Se creó por la interfaz una rutina QA y un registro agregado sintético anterior: 2 series de 6 repeticiones y 7 kg. Después se prepararon tres series y se copiaron los valores, sin completar ni guardar otra sesión. Esta inspección no es una observación de usuaria ni prueba física.

La primera revisión visual detectó que el descanso fijo tapaba parte de la explicación a 320 px. Se corrigió su posición en ventanas estrechas o bajas. Se recargó conservando la preparación y se tomaron estas capturas después del ajuste. Se restauró el tamaño del navegador al terminar.

![Referencia en escritorio](reference-desktop.jpg)

![Referencia y campos sin descanso superpuesto a 320 px](reference-mobile.jpg)

## Archivos modificados

- `src/assistant/record-context.ts`: filtrado compatible antes del corte de referencias.
- `src/components/record-reference.ts`: consulta compatible del formulario manual.
- `src/state/live-workout.ts`: copia validada de todas las pendientes en una mutación.
- `src/components/live-workout.ts`: explicación de procedencia, alcance y acción de copia.
- `src/components/live-workout.css`: descanso sin posición fija en ventanas estrechas/bajas.
- `tests/live-workout.test.mjs`, `tests/record-context.test.mjs`, `tests/rep-sides.test.mjs`, `e2e/pending-reference.spec.ts`: conservación y recorrido.
- `docs/review-kit/index.html`, `manifest.json`: referencia reproducible actualizada.
- `docs/MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `PENDING-VALUES-INTEGRITY.md` y esta carpeta: decisiones y evidencia.

## Límites

La prueba guiada queda pendiente a petición de la usuaria; no se continúan tareas ni se atribuye activación sin ayuda. No se publican resultados personales ni se rellenan formularios humanos. La causa de las discrepancias de interacción anteriores no se considera diagnosticada por esta corrección. Sin migraciones, cambios de historial, dependencias nuevas, llamadas de IA externa, VoiceOver, pruebas físicas, push ni despliegue. Revisión profesional y validación humana completa pendientes.
