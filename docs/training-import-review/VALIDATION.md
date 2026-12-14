# Validación — revisión de importación independiente

Fecha: 2026-12-14. Etapa local; datos y contextos sintéticos aislados.

## Resultados

- 273 pruebas unitarias correctas. La prueba del manifiesto offline incorpora el nuevo módulo explícito; almacenes, validación y cálculos conservan sus controles existentes.
- Regresión completa: 417 casos de navegador correctos y uno heredado omitido expresamente (diálogo nativo WebKit), sin fallos.
- Después se ajustaron conservación del nombre de archivo seleccionado, singular del contador y descarte de lecturas obsoletas antes de parsear. Repetición final de los 74 casos afectados de importación, concurrencia, material, historial y Progress: todos correctos.
- Diez casos nuevos en Chromium/WebKit: seleccionar/cancelar sin escribir, foco, conflictos reconocibles, confirmación sin duplicados, conservación de las demás claves y tras recarga; edición posterior exige nueva revisión; Escape; JSON inválido y selección vacía; cuota conserva memoria con reintento disponible; módulo realmente cargado por primera vez sin conexión, teclado y reflujo a 320 px con alto contraste/movimiento reducido.
- Navegador integrado, origen nuevo 5231: selección de un TrainingData v1 sintético, revisión antes de guardar y cancelación sin añadir actividad. Archivo de prueba no personal; no se accedió al origen 5211 de la prueba guiada.
- Build y presupuestos finales correctos: JS inicial gzip 48.161/50.000 bytes; CSS 21.985/22.000. Módulo diferido incluido en descarga offline, sin CSS o dependencias nuevas.
- Seis mediciones de rendimiento finales aprobadas. Son muestras locales, no métricas reales de usuarios.
- Kit de revisión regenerado y vigente; ninguna aprobación humana/profesional inventada.

## Capturas reales

Revisión expandida con una sesión nueva y una distinta a la actual, durante los tests sintéticos. Recorte del componente; en móvil puede aparecer navegación fija superpuesta al recorte. No es mockup ni dispositivo físico.

![Revisión en Chromium](review-chromium-desktop.jpg)

![Revisión en WebKit móvil](review-webkit-mobile.jpg)

## Archivos y alcance

Nueva interfaz `src/components/training-import-review.ts`; integración en `training-hub.ts`; manifiesto offline y su fixture; nuevas pruebas y adaptación de los cuatro archivos E2E que importaban al seleccionar. Roadmap, preparación comercial, portabilidad y kit actualizados. No se modifica el formato exportado ni el servicio de combinación de entrenamiento.

## Límites pendientes

No se fusionan conflictos ni se incluyen campos sin confirmar. Cancelar no revierte una importación ya confirmada. Cuota puede seguir impidiendo persistencia; descargar o reintentar antes de cerrar. Una revisión no confirmada se pierde al recargar sin alterar datos guardados. Prueba guiada, VoiceOver, revisión profesional y dispositivo físico no ejecutados. Sin publicación.
