# Validación de MR3.19

Fecha: 2026-12-11. Compilación local; datos sintéticos, sin acceder al origen 5211 de la prueba guiada ni a datos personales en producción.

## Pruebas de integridad

248 pruebas unitarias aprobadas. Casos nuevos: recuperar una cancelación tras recarga conserva series y reloj, mantiene ID/fecha/inicio, no añade historial hasta confirmar y guarda una vez. Preparada vuelve a preparada; activa vuelve a pausada. Conflicto de revisión, falta de propiedad de edición e ilegibilidad no sobrescriben originales. Cuota insuficiente conserva la copia en disco y el cambio recuperable en memoria con advertencia. La prueba del cronómetro verifica ahora el bloqueo antes de cancelar y permite cancelar tras descarte explícito.

Los tres escenarios E2E nuevos pasan en Chromium escritorio y WebKit móvil: cancelación/conservar/recargar/recuperar/guardar; recuperación de preparación offline con teclado, Escape, alto contraste y movimiento reducido a 320 px; bloqueo de cancelación con cronómetro pendiente. En la primera ejecución focalizada, dos aserciones del mensaje antiguo fallaron: se actualizaron al nuevo texto, sin cambiar el comportamiento para satisfacerlas.

## Regresión completa

332 pruebas E2E aprobadas en Chromium escritorio y WebKit móvil, sin fallos (2,9 minutos). Incluye integridad, portabilidad, corrección/deshacer, Progress y propiedad de escritura entre pestañas. Las capturas generadas de etapas anteriores se conservaron desde HEAD para evitar cambios ajenos.

## Compilación y recursos

TypeScript/Vite/offline aprobado. JS inicial gzip 49.967/50.000 bytes y CSS inicial gzip 21.467/22.000 bytes; límites sin ampliar, sin dependencias nuevas. Offline: 106 recursos, 2.593.080 bytes, versión 287042b54bd65eba. Seis mediciones de rendimiento de laboratorio aprobadas. Kit de revisión profesional vigente; sus aprobaciones humanas siguen pendientes.

## Inspección visual

Navegador integrado, origen nuevo 5219 y sesión «Recuperación sintética» con Sentadilla, una serie completada. Se revisó el resumen de cancelación en escritorio y la recuperación después de recargar a 390 × 844; se confirmó PAUSADO, tiempo detenido y 1 de 3 series completadas conservada. Ningún entrenamiento real se guardó. Capturas de la compilación local; las de revisión y sesión restaurada son de página completa.

- [Revisión de cancelación en escritorio](review-desktop.jpg).
- [Recuperación disponible en móvil](recover-mobile.jpg).
- [Sesión restaurada en móvil](restored-mobile.jpg).

![Recuperación móvil](recover-mobile.jpg)

## Archivos de esta etapa

- `src/state/live-workout.ts`: recuperación validada y protección del cronómetro al cancelar.
- `src/components/live-cancellation.ts` y `live-workout.ts`: revisión, conservar/Escape y recuperación visible con foco.
- `tests/live-workout.test.mjs`, `tests/set-timer.test.mjs`, `tests/write-access.test.mjs` y `e2e/live-cancellation.spec.ts`: pruebas de integridad y flujo; `e2e/live-workout.spec.ts` actualiza el mensaje esperado.
- `scripts/build-review-kit.mjs` y `docs/review-kit`: huella reproducible de las fuentes nuevas.
- Roadmap, Market Readiness, descripción de etapa e informe con capturas.

## Limitaciones

Solo última copia local, reemplazada al preparar/repetir/importar otra. Descanso descartado al cancelar. No recupera un cronómetro que una versión anterior ya eliminó. No hay papelera ni Cloud. Prueba guiada de la usuaria y revisión profesional pendientes; sin VoiceOver ni dispositivos físicos. Sin publicación ni validación remota de Actions/Vercel en esta etapa.
