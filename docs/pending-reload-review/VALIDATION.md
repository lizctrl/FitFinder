# Validación — revisión antes de recargar desde Edición

Fecha: 2026-12-14. Etapa local con contextos sintéticos aislados.

## Comprobaciones

- 273 pruebas unitarias existentes correctas. No se modifican almacenes, formatos o cálculos; la nueva interacción se prueba en el navegador.
- Regresión completa: 407 casos correctos y uno heredado omitido expresamente (diálogo nativo WebKit), sin fallos. Capturas finales repetidas en ambos navegadores sin cambios de lógica.
- Ocho casos nuevos aprobados en Chromium y WebKit: primer intento no recarga, foco en título, conservar devuelve foco, Escape conserva memoria, reapertura reinicia revisión y enlaces llevan a respaldo o Live sin perder valores.
- Descarte probado únicamente en datos sintéticos: requiere un segundo control explícito, admite el aviso nativo si aparece, pierde el favorito solo en memoria y no crea historial.
- Sin pendientes, la recarga habitual conserva el favorito persistido y no abre la nueva revisión.
- Live con cuota bloqueada conserva 8 repeticiones; revisión visible, enlace propio, teclado, alto contraste, movimiento reducido y 320 px sin desbordamiento horizontal. El diálogo puede desplazarse verticalmente para alcanzar sus controles.
- Los otros 18 casos de edición entre pestañas pasaron en el recorrido específico. Se corrigió el helper de prueba para no cerrar la sección de recarga que permanecía abierta al reabrir el diálogo; no fue un fallo del producto.
- Navegador integrado: abrir opciones, desplegar advertencia de recarga y cerrar en origen vacío 5230, sin cambiar ni descartar datos. Escenarios de cuota y capturas mediante Playwright aislado; ningún dato personal ni origen 5211 utilizado.
- Build, presupuestos y seis muestras de rendimiento correctos. JS inicial gzip 48.070/50.000 bytes; CSS 21.985/22.000. Sin dependencias nuevas. Muestras locales, no métricas de usuarios reales.
- Kit de revisión vigente y regenerado; puertas humanas/profesionales pendientes.

## Capturas reales

Revisión de memoria pendiente durante las pruebas con cuota sintética. Recortes de la sección del diálogo; no son mockups ni pruebas en teléfono físico.

![Revisión en Chromium](review-chromium-desktop.jpg)

![Revisión en WebKit móvil](review-webkit-mobile.jpg)

## Límites

No detecta campos sin confirmar ni evita cierres forzados. La recarga deliberada puede perder cambios en memoria; el aviso nativo depende del navegador. Descargar no confirma persistencia local. Prueba guiada, VoiceOver y dispositivos físicos no ejecutados. Sin publicación o servicios nuevos.
