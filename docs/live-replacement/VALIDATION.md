# Validación de MR3.18

Fecha: 2026-12-11. Compilación local sin publicar. Datos sintéticos en contextos aislados; no se accedió al origen 5211 de la prueba guiada ni se modificó producción.

## Comprobaciones específicas

245 pruebas unitarias aprobadas, incluidas recuperación exacta, cuota insuficiente, revisión obsoleta, solo lectura, pérdida de recuperación al recargar, bloqueo por cronómetro y cambios entre duración y repeticiones sin duplicar cantidades por lado.

20 pruebas focalizadas de Live y sustitución aprobadas en Chromium y WebKit móvil. Los casos nuevos verifican que técnica/vista previa/conservar no escriben, que confirmar limpia solo los valores anunciados y que deshacer recupera el ejercicio. Se compara el almacenamiento de historial, rutinas y favoritos antes/después. La segunda prueba trabaja offline a 320 px con alto contraste, movimiento reducido y teclado: confirma foco, Escape, revisión obsoleta y ausencia de desbordamiento horizontal.

## Regresión completa

326 pruebas E2E aprobadas en Chromium de escritorio y WebKit móvil (2,8 minutos), sin fallos. Incluye flujos de integridad, respaldo/recuperación, corrección/deshacer, progreso y escritura entre pestañas. Se conservaron las capturas históricas de otras etapas para evitar cambios ajenos.

## Compilación y rendimiento

Build TypeScript/Vite/offline aprobado. Presupuestos: JS inicial gzip 49.974/50.000 bytes; CSS inicial gzip 21.467/22.000 bytes. No se aumentaron límites ni dependencias. Offline: 106 recursos, 2.590.703 bytes, versión 2f86d67883243cc1. Las seis mediciones de laboratorio de rendimiento aprobaron; no equivalen a mediciones de campo en dispositivos físicos. Kit de revisión profesional reproducible y vigente; sus aprobaciones humanas siguen pendientes.

## Revisión visual

Navegador integrado, origen local nuevo 5218, Sentadilla sintética. Se revisó el material de Peso muerto rumano, la confirmación, la recuperación de Sentadilla y el foco tras deshacer; escritorio y viewport móvil de 390 × 844. No se comenzó ni guardó un entrenamiento real. Las capturas son reales, tomadas de esta compilación.

- [Vista previa de escritorio](preview-desktop.jpg).
- [Vista previa móvil completa](preview-mobile.jpg).
- [Recuperación inmediata en móvil](undo-mobile.jpg).

![Recuperación en móvil](undo-mobile.jpg)

## Límites

Prueba guiada con la usuaria pendiente por su decisión. Sin VoiceOver, dispositivos físicos ni aprobación de contenido fitness profesional. Deshacer es temporal, de un paso y compartido con eliminaciones; no sobrevive recargas u otro guardado. No se ha publicado ni ejecutado CI remoto en esta etapa.
