# Validación local MR-S4

14 de diciembre de 2026. No publicado. Datos personales y prueba guiada pendientes de intervención intactos.

## Pruebas y evidencias

- `npm test`: 282/282 correctas. Cinco pruebas dedicadas de lectura y una integración nueva de la pasarela: frontera exacta, Unicode fragmentado y multibyte, longitud ausente/falsa/inválida, cabecera excesiva, abortado antes/durante lectura, cancelación bloqueada, fallo del productor, cuerpo ausente, UTF-8 inválido, error sin filtración y plaza concurrente liberada.
- `npm run build`: correcto. Sin cambios de frontend; offline 123 recursos / 2.758.225 bytes, versión b78c45a87beb76c8.
- `npm run check:resources`: correcto. JS inicial gzip 48.929/50.000 bytes; CSS 21.985/22.000 bytes. Sin nuevos paquetes.
- `npx playwright test --config=playwright.performance.config.ts`: 6/6 muestras correctas. Laboratorio, no mediciones de usuarios reales.
- Prueba dedicada `e2e/provider-response-bounds.spec.ts`: 2/2 correctas en Chromium escritorio y WebKit con emulación iPhone 13. Respuesta 502 interceptada en el origen de QA, una solicitud, propuesta local con Plancha, todos los valores de localStorage idénticos antes/después; no confirmar guardado. No hay proveedor real ni credenciales.
- Navegador integrado: origen aislado 5234, Asistente → Core principiante; coincidencias Plancha y Dead bug, selección sin guardar, jerarquía y controles revisados visualmente.
- `npm run review:check`: paquete vigente; 140 áreas humanas permanecen pendientes. No se sustituye evaluación profesional con pruebas automatizadas.

Resultado definitivo de la suite general: **439 correctas, 1 omitida, 0 fallos**, de 440 casos en Chromium escritorio y WebKit móvil emulado. Incluye los dos casos nuevos de recuperación del proveedor.

Incidencia de QA: la primera suite obtuvo 435 correctas, 1 omitida y 2 errores ENOENT al cerrar trazas. Una ejecución dedicada concurrente compartió por error `test-results` y retiró archivos temporales; no fueron fallos de aserciones del producto. Se separó su directorio de salida y se repite la suite completa sin esa concurrencia. La repetición completa terminó correctamente con el resultado definitivo indicado arriba.

## Capturas reales

Buscador local, regresión sin cambios visuales de producto:

![Buscador local con coincidencias](assistant-local.jpg)

Mi espacio: fallo simulado del proveedor y alternativa local, escritorio:

![Recuperación local escritorio](fallback-chromium-desktop.jpg)

La misma recuperación en WebKit móvil emulado; captura de ventana, barra inferior real conservada:

![Recuperación local móvil](fallback-webkit-mobile.jpg)

No se usó VoiceOver. No se probó un iPhone físico, infraestructura externa, facturación o despliegue. La cancelación de lectura no garantiza cancelar el cálculo en un proveedor remoto. Acceso compartido, cuotas distribuidas, presupuesto, política de retención y revisión independiente siguen pendientes antes de una IA pública.
