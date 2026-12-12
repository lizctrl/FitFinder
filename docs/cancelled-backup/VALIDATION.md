# Validación de MR2.2

Fecha: 2026-12-11. Compilación local; contextos sintéticos y origen visual nuevo 5221. No se accedió al origen 5211 de la prueba guiada ni al almacenamiento de producción.

## Unidad y pruebas focalizadas

254 pruebas unitarias aprobadas en Node local 25.8.1; CI conserva Node 22, sin ejecución remota de esta etapa. Cuatro casos nuevos comprueban:

- Cancelada: copia exacta con IDs, modalidades, cargas, esfuerzo y notas, sin modificar fuente ni archivar; consulta puede exportar pero no importar sin propiedad.
- Archivos v1 activos y cronómetro: copia detenida, valores por serie sin conversión y fuente intacta.
- Estados completos/corruptos, versión incorrecta, fechas de exportación futuras y límite UTF-8 rechazados.
- Sesión válida de mil series con notas Unicode superior a 1 MiB: ida/vuelta íntegra sin truncar.

62 pruebas focalizadas de navegador aprobadas antes del último ajuste de texto de duración; abarcan nueva portabilidad y compatibilidad de segundos, cronómetros, cuenta atrás y Live. La versión final se cubre además en la regresión completa.

Los casos E2E nuevos descargan un archivo real y lo restauran en un contexto nuevo, conservando estado cancelado y dejando historial intacto. Verifican cancelar sin escritura, recuperación posterior exacta, advertencia de reemplazo, rechazo de revisión obsoleta/activa, y restauración offline a 320 px con teclado, foco, alto contraste y movimiento reducido. Las etiquetas de pruebas anteriores se actualizaron a «Descargar sesión»/«Restaurar sesión».

## Regresión completa

344 pruebas E2E aprobadas en Chromium escritorio y WebKit móvil (2,7 minutos), sin fallos. Incluye compatibilidad de respaldos, registros corregidos, recuperación, progreso, offline y propiedad entre pestañas. Los artefactos históricos generados por otras etapas se conservaron desde HEAD. El kit de revisión profesional continúa vigente y sus aprobaciones humanas siguen pendientes.

## Build y rendimiento

TypeScript/Vite/offline y presupuestos aprobados. JS inicial gzip 49.968/50.000 bytes; CSS 21.985/22.000. Sin ampliar límites ni añadir dependencias. Descarga offline: 117 recursos, 2.737.917 bytes, versión b31879e6b13839f5. Las seis mediciones de laboratorio aprobaron: móvil 660.305 bytes iniciales, sin prometer rendimiento equivalente en dispositivos físicos.

## Revisión visual

Navegador integrado, sesión «Respaldo sintético» con Sentadilla y una serie completada. Se canceló, descargó un JSON real, seleccionó ese archivo, revisó su estado y confirmó la restauración, que permaneció cancelada. No se archivó entrenamiento. Se revisó escritorio y viewport móvil 390 × 844; restablecido al terminar. Las capturas incluyen solo datos sintéticos.

- [Acceso a descarga](export-desktop.jpg).
- [Revisión del archivo en escritorio](preview-desktop.jpg).
- [Revisión móvil antes de confirmar](preview-mobile.jpg).
- [Cancelada después de restaurar](restored-mobile.jpg).

![Revisión móvil](preview-mobile.jpg)

## Archivos principales

`src/services/live-backup.ts` concentra copia detenida y validación/serialización sin persistencia. `src/components/live-backup.ts` muestra estado/destino y protege revisión; `live-workout.ts` ofrece descarga junto a recuperar. `tests/live-backup-portability.test.mjs` y `e2e/cancelled-backup.spec.ts` agregan cobertura; cinco pruebas E2E existentes ajustan etiquetas. Script/artefactos del kit profesional conservan huella de fuentes; roadmap e informes actualizados.

## Limitaciones

Archivos personales sin cifrado; conservarlos privados. Respaldo integral separado de Live; preparar otra sesión sigue reemplazando la copia local. Cuotas y versiones antiguas mantienen los límites documentados. Prueba guiada, revisión profesional y validación física pendientes. Sin VoiceOver, publicación ni verificación remota de Actions/Vercel.
