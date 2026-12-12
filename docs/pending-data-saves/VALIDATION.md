# Validación — guardados pendientes por colección

Fecha: 2026-12-11. Compilación local; no producción ni datos personales.

## Comprobaciones

- 269 pruebas unitarias: cuota, reintento, reapertura, colecciones independientes, propiedad de edición, revisión externa, corrupción, borrado y restauración confirmada.
- Suite de 370 casos: 369 pasaron en la ejecución completa y el caso restante se corrigió tras identificar una recarga de la prueba que reiniciaba su simulación de cuota en WebKit. Repetición final de los seis casos nuevos: todos correctos. No hubo cambios de código funcional después de la suite.
- Navegación automatizada en Chromium escritorio y WebKit móvil: respaldo con cambios en memoria, recuperación parcial y total, ausencia de duplicados, persistencia tras recarga y conflicto entre pestañas.
- Sin conexión, teclado, foco en confirmación, alto contraste y movimiento reducido a 320 px. Son emulaciones; no sustituyen dispositivo físico ni lector de pantalla.
- Navegador integrado: panel normal de respaldos en origen aislado 5225, sin avisos falsos cuando no hay pendientes. No se accedió al origen 5211 de la prueba guiada.
- Build y presupuestos correctos: JS inicial 47.978/50.000 bytes gzip; CSS 21.985/22.000. Sin dependencias nuevas.
- Seis mediciones locales de carga: LCP 80–112 ms escritorio, 64–76 ms móvil; CLS máximo 0,000737. No equivalen a rendimiento real de usuarios.
- Kit de revisión regenerado; las revisiones humanas siguen pendientes.

## Capturas reales

Capturadas por Playwright con fallos de cuota sintéticos en contextos aislados. No son maquetas ni registros de la usuaria.

![Tres colecciones pendientes en escritorio](pending-chromium-desktop.jpg)

![Confirmación en escritorio](saved-chromium-desktop.jpg)

![Pendientes en WebKit móvil](pending-webkit-mobile.jpg)

![Confirmación en WebKit móvil](saved-webkit-mobile.jpg)

![Sin conexión y alto contraste a 320 px](offline-webkit-mobile.jpg)

## Límites

Los cambios en memoria se pierden si se cierra antes de persistir o descargar. Un conflicto requiere conservar la copia y resolverlo; no se fuerza la escritura. La prueba guiada con la usuaria continúa pendiente. Sin VoiceOver ni publicación.
