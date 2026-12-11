# Validación local — segundos por serie

11 de diciembre de 2026. Datos sintéticos; sin publicación ni pruebas sobre datos personales.

## Alcance comprobado

- Dos medidas excluyentes: repeticiones antiguas o segundos explícitos; validación de cero, negativos, fracciones, cadenas, infinitos, doble unidad, ejercicio no temporal y desglose mezclado.
- Serie temporal variable, añadir serie, completar, finalizar una sola vez, recargar, repetir y preparar explícitamente una sesión anterior en segundos sin escribir en la historia original.
- Corrección, cancelación, deshacer y recarga con notas y cargas conservadas. Una edición obsoleta se rechaza y una cuota bloqueada conserva el borrador sin pisar disco.
- Respaldos integrales, multipartes y de Live preservan tiempos; importación en contexto nuevo conserva también registros antiguos.
- Sesión mixta: una serie dinámica de 12 repeticiones más planchas de 45 y 20 s produce 12 repeticiones y 65 s de isometría, sin volumen o récord de carga inventados.
- Diario, Progress y comparación usan segundos separados. Un ejercicio registrado antes en repeticiones no se resta de otro registrado en segundos.
- Rutina anterior conserva 2 × 12 hasta acción explícita; nueva prescripción de 2 × 45 s se conserva en recarga y PDF; registro manual permite realizar 2 × 42 s sin modificar el plan.
- El detalle diferido funciona sin red tras preparar offline; ante descarga fallida presenta aviso visible y conserva foco. Escape cancela apertura pendiente por teclado.

## Revisión visual

Navegador integrado en `http://127.0.0.1:5198/#live-workout`, datos de QA aislados. Entrada de 45 s por teclado, completar y revisar, foco al resumen; 45 s de isometría y 0 repeticiones/volumen. Vista revisada a 320 px: documento 305 px, sin desbordamiento horizontal. Sesión sintética dejada pausada, sin confirmarla como actividad personal.

![Duración por serie](live-integrated.jpg)

![Campo a 320 px](mobile-integrated.jpg)

PDF descargado por el navegador, renderizado con Poppler y revisado visualmente: cabecera y valor «45 s» legibles y alineados.

![PDF de rutina](pdf-preview.png)

Archivo de muestra: [rutina con segundos](plan-chromium-desktop.pdf). Es una prescripción de QA, no un programa profesional. Capturas adicionales `editor-*.png` y `progress-*.png` proceden de Chromium y WebKit emulado. No se usó VoiceOver ni se atribuyen pruebas a un iPhone físico.

## Resultados

- `npm test`: **183/183**, sin fallos ni omitidas; ocho casos de dominio nuevos.
- `npm run build`: TypeScript y Vite correctos; manifiesto offline generado.
- `npx playwright test`: **200/200**, sin fallos, reintentos ni omitidas, 1,7 min; Chromium escritorio y WebKit móvil emulado. Doce escenarios nuevos (seis en cada motor), además de regresión de los flujos existentes.
- `npx playwright test --config=playwright.performance.config.ts`: **6/6**, 7,0 s. Medición de laboratorio local.
- `npm run check:resources`: límites respetados; JS inicial gzip **49.006/50.000 bytes**, CSS **21.418/22.000**. No se elevaron presupuestos.
- Offline: **102 recursos**, **2.542.699 bytes**, versión `7af6495464952472`.
- `git diff --check`: correcto.

Comandos, resultados y lista de archivos modificados en `validation-summary.json`. No usar esta validación automatizada como revisión de técnica, anatomía ni activación observada con personas.

## Límites

[Contrato y compatibilidad](../DURATION-PER-SET.md): entrada manual, sin cronómetro automático por serie, récords temporales ni conversión retrospectiva. Gateway remoto conserva el contrato anterior. Revisión profesional y beta observada pendientes. Sin cambios de dependencias, servicios, costos ni producción.
