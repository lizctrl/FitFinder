# Validación — aviso de salida pendiente

Fecha: 2026-12-11. Datos sintéticos en contextos aislados; sin publicación.

## Pruebas

- 270 pruebas unitarias correctas. La nueva comprueba consulta del estado vigente, aviso repetido mientras persiste el pendiente, ausencia de bloqueo tras resolverlo y retirada del manejador.
- Regresión completa: 375 casos correctos y uno omitido expresamente (diálogo nativo WebKit), sin fallos.
- Casos nuevos en Chromium y WebKit: cuota bloqueada en favoritos, navegación interna, recuperación y retirada del aviso; Live persistido activo no bloquea, fallo al editar sí, aviso conservado fuera de Live y reintento sin cambiar series.
- Chromium: diálogo nativo real de recarga, elegir quedarse conserva el favorito en memoria y permite reintentar. Después de guardar, recarga normal y dato conservado. Se limita el tiempo de espera de la navegación cancelada para no confundir cancelación con fallo del producto.
- WebKit: evento cancelable verificado; diálogo nativo omitido por dependencia del anfitrión. No se declara validación física en iPhone.
- Navegador integrado: apertura y recarga normal de Datos y respaldo en origen 5226 sin pendientes ni falsos avisos. No se accedió a la prueba guiada de 5211 ni a datos personales.
- Build, presupuestos y seis muestras de rendimiento locales correctos. JS inicial gzip 48.051/50.000; CSS 21.985/22.000 bytes. Sin dependencias nuevas.
- LCP local: 84–128 ms escritorio y 72–76 ms móvil; CLS máximo 0,000737. Son muestras de laboratorio, no métricas de usuarios reales.
- Kit de revisión vigente; puertas profesionales y observación humana permanecen pendientes.

## Capturas reales

El diálogo nativo pertenece al navegador y no está incluido en estas capturas de contenido. Estas imágenes muestran el acceso al reintento con un favorito pendiente, capturado durante las pruebas sintéticas, antes de guardar y retirar la protección.

![Pendiente en escritorio](pending-chromium-desktop.jpg)

![Pendiente en WebKit móvil](pending-webkit-mobile.jpg)

## Límites

No cubre campos sin confirmar, terminación forzada, cierres móviles sin evento ni garantiza persistencia. El navegador controla la advertencia; el respaldo sigue siendo necesario. Prueba guiada, lector de pantalla y dispositivos físicos no ejecutados en esta etapa.
