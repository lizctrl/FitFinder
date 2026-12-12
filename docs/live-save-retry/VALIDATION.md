# Validación de MR2.4

Fecha: 2026-12-11. Datos sintéticos en contextos aislados y origen visual nuevo 5223. No se accedió al origen 5211 de la prueba guiada ni a datos personales de producción.

## Pruebas de integridad

262 pruebas unitarias aprobadas en Node local 25.8.1; CI mantiene Node 22 y no se ejecutó remotamente. Los casos nuevos verifican:

- Escritura fallida conserva valores en memoria y copia anterior en disco; un reintento fallido mantiene la condición pendiente.
- Recuperar la escritura persiste todos los valores, sin modificar series, IDs, fecha, inicio, estado o marcas de reloj, y permite recarga posterior.
- Sin cambios pendientes, reintentar no escribe otra revisión.
- Una revisión ajena o falta de propiedad impiden escritura, conservando el borrador.
- Preparación, cancelación y cierre completado pendientes pueden guardarse; reintentar el cierre no vuelve a añadir historial.
- Un reintento fallido conserva el deshacer; un guardado exitoso cierra esa recuperación temporal.

## Navegador

22 pruebas focalizadas de Live/reintento aprobaron antes de los últimos ajustes de aviso y deshacer. La comprobación inicial de foco tras clic táctil en WebKit se sustituyó por Enter para verificar el recorrido de teclado. No se cambió el comportamiento para ocultar ese resultado.

Tres casos nuevos en Chromium y WebKit: fallo al editar sin perder foco, exportación real desde memoria y reintento persistente; cierre offline a 320 px sin duplicar historial; y traspaso de edición/conflicto entre dos pestañas conservando el borrador. El caso de aviso comprueba que el error no se anuncia duplicado. Se solicitan también contraste y movimiento reducido por emulación; no se acredita un modo nativo de iOS ni una prueba física.

## Regresión completa final

356 pruebas E2E aprobadas en Chromium escritorio y WebKit móvil (2,7 minutos), sin fallos, sobre la versión final con aviso deduplicado y conservación de deshacer ante reintento fallido. Se revisaron las capturas reales del error y se conservaron desde HEAD los artefactos históricos de otras etapas. Kit profesional vigente; aprobaciones humanas pendientes.

## Compilación y rendimiento

TypeScript/Vite/offline aprobado. JS inicial gzip 49.962/50.000 bytes y CSS 21.985/22.000, sin ampliar límites ni añadir dependencias. Offline: 117 recursos, 2.739.718 bytes, versión 34f87bd1fcd403a8. Las seis mediciones finales de rendimiento de laboratorio aprobaron; no son una medición de campo en dispositivos físicos.

## Revisión visual

En navegador integrado, origen 5223, se preparó «Guardado sintético» con Sentadilla y 8 repeticiones en la primera serie. Se recargó y comprobó el valor persistido, sin comenzar ni archivar; el reintento permanece oculto cuando el guardado funciona. Se revisó escritorio y viewport 390 × 844 y se restableció el tamaño al terminar. Los fallos de cuota se inducen exclusivamente en contextos de pruebas automatizadas: sus capturas son reales y se inspeccionan aparte, sin alterar permisos o cuota del navegador de la usuaria.

- [Fallo de guardado, escritorio](pending-chromium-desktop.jpg).
- [Fallo de guardado, WebKit móvil](pending-webkit-mobile.jpg).
- [Cierre persistido, móvil](saved-webkit-mobile.jpg).
- [Guardado normal, navegador integrado](normal-desktop.jpg).
- [Formulario móvil tras recargar](normal-mobile.jpg).

![Reintentar guardado de sesión](pending-webkit-mobile.jpg)

## Archivos principales

`src/state/live-workout.ts` añade indicador de cambios pendientes y reintento guardado con las mismas guardas; `src/components/live-workout.ts` mantiene el aviso fuera del formulario para conservar foco y evita errores duplicados. `tests/live-workout.test.mjs`, `tests/write-access.test.mjs` y `e2e/live-save-retry.spec.ts` amplían cobertura. Kit de revisión profesional y roadmap actualizados, sin convertir sus áreas humanas pendientes en aprobaciones.

## Límites

Los cambios no persistidos pueden perderse al cerrar o recargar: reintentar o respaldar antes. No aumenta cuota, no resuelve conflictos, no transfiere propiedad automáticamente ni introduce Cloud. Una sesión ilegible mantiene su protección. Sin publicación, VoiceOver ni validación remota de Actions/Vercel. Prueba guiada, revisión profesional y validación física pendientes.
