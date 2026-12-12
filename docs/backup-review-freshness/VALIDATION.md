# Validación — resumen vigente del respaldo

Fecha: 2026-12-11. Validación local en contextos sintéticos aislados.

## Comprobaciones

- 270 pruebas unitarias correctas; sin cambios en los servicios de combinación, transacción, modelos o cálculos.
- Regresión completa: 385 casos correctos, uno omitido expresamente (diálogo nativo de WebKit heredado de MR2.6), sin fallos.
- 22 casos específicos de navegador correctos: cinco escenarios nuevos por Chromium/WebKit y los doce casos existentes de portabilidad.
- Nuevos casos: cambiar favoritos, renombrar rutina o corregir una sesión tras revisar el archivo; primer intento sin escritura, foco en revisión y segundo intento conservando el cambio; cancelación y nueva selección; persistencia tras recarga.
- Sin conexión preparada, teclado, alto contraste y movimiento reducido a 320 px: actualizar la revisión no modifica almacenamiento ni desborda la página; importar sigue siendo explícito.
- Navegador integrado: panel normal de respaldos en origen aislado 5227; revisión visual adicional de las capturas automatizadas del resumen actualizado. No se accedió al origen 5211 ni a datos personales.
- Build y presupuestos correctos: JS inicial 48.049/50.000 bytes gzip; CSS 21.985/22.000. Seis muestras de rendimiento local aprobadas; no equivalen a datos de usuarios reales.
- Kit de revisión regenerado y vigente; dictamen profesional y observación real siguen pendientes.

## Capturas

Capturas reales recortadas al resumen actualizado de las pruebas con archivos sintéticos; no muestran datos de la usuaria.

![Revisión actualizada en escritorio](review-chromium-desktop.jpg)

![Revisión actualizada en WebKit móvil](review-webkit-mobile.jpg)

## Límites

No incluye formularios sin confirmar ni sincroniza datos de otra pestaña. Las guardas de propiedad y revisión existentes siguen protegiendo la escritura. No se ejecutó la prueba guiada, VoiceOver ni pruebas físicas. Sin publicación o servicios nuevos.
