# FitFinder Offline Ready

Publicada el 10 de diciembre de 2026 junto con Live Workout, Offline Ready y Corrección por serie en `08e8bdf`. [GitHub Actions #23 aprobado](https://github.com/lizctrl/FitFinder/actions/runs/48630247493) (4 min 45 s), Vercel Production Ready; 44/44 pruebas de producción aprobadas en Chromium y WebKit móvil emulado, sin reintentos. [Evidencia de publicación](releases/2026-12-10-production.json).

## Resultado

En Datos y respaldo → Uso sin conexión y actualizaciones, la persona elige preparar el navegador. La descarga incluye las pantallas de biblioteca, favoritos, rutinas, agenda, Mi espacio, Body Intelligence, Progress y Live Workout, más sus ilustraciones WebP. Permite abrir una pestaña nueva y recargar la app sin red después de preparar y conservar la descarga.

La preparación no comienza al visitar la página. El panel y su CSS también se cargan a demanda. La compilación actual prepara **93 recursos estáticos, 2 473 199 bytes de contenido** (aproximadamente 2,5 MB; no es una medición del espacio real con sobrecarga del navegador). El perfil, rutinas y sesiones siguen en sus claves existentes de localStorage y en sus respaldos.

La app detecta archivos ausentes al volver a abrir el panel, regresar a la ventana o cambiar la conexión. Permite completar la descarga y eliminarla con confirmación sin borrar datos de entrenamiento. Si se elimina, el worker que todavía controle la pestaña no recrea automáticamente la descarga al solicitar archivos o recargar.

## Actualizaciones que respetan el entrenamiento

Una nueva versión descarga sus archivos y espera. No hay `skipWaiting` automático durante instalación ni recarga automática al detectar una actualización. El botón Actualizar y recargar requiere confirmación y se deshabilita mientras haya un borrador preparado, en curso, pausado o interrumpido; datos ilegibles o desconocidos también bloquean el mantenimiento.

Antes de activar se vuelve a comprobar el borrador y el worker comprueba que solo haya una pestaña de la app. Si hay otras, pide cerrarlas. Tras la activación confirmada se recarga esa pestaña, conservando los datos. Se guarda además la caché estática de la versión anterior; solo se limpian nombres propios de FitFinder.

Si todas las pestañas se cierran, el navegador puede activar una actualización pendiente mediante su ciclo normal. El entrenamiento persistente se recupera al volver a abrir; el bloqueo evita interrumpir una sesión abierta, no congela para siempre la versión del navegador.

## Arquitectura e integridad

- `scripts/build-offline.mjs` obtiene las dependencias estáticas de las pantallas autorizadas del manifiesto Vite, incluye sus CSS, HTML, manifiesto web, iconos e ilustraciones WebP, y genera `dist/sw.js`. No recorre indiscriminadamente todas las importaciones dinámicas.
- El identificador de versión depende del contenido de todos los archivos y del worker. Cada archivo lleva integridad SHA-256; una versión antigua no puede reparar su HTML usando por error otra versión del servidor. Se rechazan rutas inseguras y descargas por encima de 4 MB.
- El worker instala con cuatro descargas simultáneas y tiempo de espera por archivo. Si falla una instalación, elimina su caché parcial y conserva las versiones anteriores. Las reparaciones no declaran disponibilidad hasta comprobar todos los recursos.
- Solo atiende GET del mismo origen y rutas explícitamente incluidas. Las navegaciones por hash utilizan el HTML raíz. API, POST, fuentes externas, URLs arbitrarias, PNG originales y dependencias de PDF pasan por la red normal y no se guardan en esta caché.
- El mantenimiento utiliza mensajes con canal de respuesta, comprueba origen y cuenta pestañas; `src/offline/session-guard.ts` consulta el borrador sin modificarlo. No introduce claves nuevas de datos personales.
- `public/app.webmanifest` reutiliza la identidad Signature, tema y monograma originales y declara apertura independiente en Mi espacio. La opción de instalación depende del navegador: no se instaló una app nativa ni se simuló una instalación en iPhone.
- `/sw.js` tiene `Cache-Control: no-cache` y alcance raíz en Vercel. Los encabezados se dejan preparados; no se verificaron en un nuevo despliegue de esta etapa.

Se siguieron las reglas del [ciclo de vida de service workers de web.dev](https://web.dev/articles/service-worker-lifecycle) y la documentación de [MDN sobre instalación, cachés y actualizaciones](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers). La decisión de esperar antes de activar evita sustituir el worker mientras una sesión abierta utiliza la versión anterior.

## Validación

| Comprobación | Resultado |
| --- | --- |
| Pruebas de lógica, worker, generación y guardas | 123/123 aprobadas |
| Interfaz completa, Chromium y WebKit móvil emulado | 94/94 aprobadas, sin reintentos (44,0 s) |
| Cargas iniciales de laboratorio | 6/6 aprobadas |
| TypeScript, compilación, presupuestos y diff | Aprobados |
| JS inicial gzip | 48 016 / 50 000 bytes |
| CSS inicial gzip | 21 106 / 22 000 bytes |

Las ocho ejecuciones nuevas de interfaz verifican cuatro recorridos en ambos motores:

1. Preparación opcional; entrenamiento con datos sintéticos; pérdida real de red en el contexto del navegador; recarga servida por el worker; recuperación y finalización sin duplicar; volumen de 200 kg para 8×25; Progress, Body, respaldo JSON descargado sin red, nueva pestaña offline con ilustraciones y agenda vinculada.
2. Dos revisiones reales del worker en un servidor de pruebas aislado: actualización pendiente, bloqueo con sesión activa, bloqueo con otra pestaña, activación explícita y conservación del borrador cancelado.
3. Respuesta privada de API excluida de la caché, recurso de la app eliminado para provocar descarga incompleta, reparación y retirada de la descarga; recarga posterior sin registro del worker ni caché recreada, conservando favoritos, rutinas y sesiones reales de prueba. La API no se recupera offline desde caché.
4. Ancho de 320 px, alto contraste, movimiento reducido, teclado, controles de al menos 44 px y protección de un borrador ilegible.

Las seis pruebas nuevas de lógica cubren alcance de caché e integridad, fallos de instalación, conservación de versiones, expulsión y reparación, activación explícita/múltiples pestañas, guardas de sesiones y generación determinista con exclusión de PDF y rechazo de rutas inseguras.

Revisión manual adicional en el navegador integrado: preparación de 93 archivos, estado disponible, nueva comprobación y ancho de 320 px sin desbordamiento. Las pruebas offline completas son automatizadas en motores reales; no se realizaron pruebas en dispositivos físicos, modo avión físico ni lectores de pantalla. No se usó VoiceOver.

[Resultados estructurados y muestras de carga](offline/validation-summary.json).

## Corrección de integración

Se corrigió `#backups` para abrir específicamente el respaldo general. Después de cargar Live Workout existía otro `.backup-panel` en la página y el selector global podía abrir el respaldo del borrador, oculto, en lugar del general. El recorrido offline comprueba la descarga del respaldo general después de finalizar Live Workout.

## Capturas reales

Datos sintéticos, sin datos personales. Los identificadores `0000000000000001/2` de la prueba de actualización pertenecen al servidor aislado; no son versiones publicadas.

| Estado | Escritorio | Móvil emulado |
| --- | --- | --- |
| Descarga preparada | [Ver](offline/ready-chromium-desktop.png) | [Ver](offline/ready-webkit-mobile.png) |
| Sin conexión | [Ver](offline/offline-chromium-desktop.png) | [Ver](offline/offline-webkit-mobile.png) |
| Actualización protegida | [Ver](offline/protected-update-chromium-desktop.png) | [Ver](offline/protected-update-webkit-mobile.png) |
| Descarga reparada | [Ver](offline/repaired-chromium-desktop.png) | [Ver](offline/repaired-webkit-mobile.png) |

![Panel preparado en escritorio](offline/ready-chromium-desktop.png)

## Archivos

`src/components/offline-panel.ts` y `.css`, `src/offline/worker.js`, `src/offline/session-guard.ts`, `scripts/build-offline.mjs`, `public/app.webmanifest`, `src/main.ts`, `index.html`, `package.json`, `vercel.json`, `tests/offline.test.mjs`, `e2e/offline.spec.ts`, `e2e/helpers/offline-server.ts`, documentación, roadmap y ocho capturas. No se añadieron dependencias.

## Límites

- La primera preparación y las actualizaciones necesitan conexión y un contexto seguro (HTTPS o localhost). En desarrollo Vite no se genera el worker; se prueba con `npm run build` y `npm run preview`.
- No se promete toda la app offline: PDF ilustrado y proveedor de IA necesitan red. La búsqueda y generación locales siguen disponibles con la descarga preparada.
- El navegador puede borrar cachés o datos locales, especialmente con poco espacio o navegación privada. La descarga estática no sustituye respaldos ni sincroniza dispositivos.
- Instalar en pantalla de inicio depende de la plataforma. Se comprobó el manifiesto y el uso en pestaña, no instalación nativa ni dispositivos físicos.
- Los avisos sonoros y de segundo plano conservan los límites de Live Workout. Un service worker no convierte el temporizador en una alarma garantizada con el teléfono bloqueado.
- La protección de mantenimiento consulta el estado guardado; no es una transacción distribuida con otras pestañas. Se exige cerrar otras pestañas antes de aplicar la actualización.


### Tipografía local — MR-S3

DM Sans y Manrope se distribuyen con la app, con pesos variables y fallback de sistema. Fuentes y licencias incluidas en preparación offline; sin importación automática de Google Fonts. [Alcance y validación local](LOCAL-TYPOGRAPHY.md). Sin publicar.


### MR-P1 — Carga del buscador guiado (local)

[Asistente bajo demanda](ASSISTANT-ON-DEMAND.md): la interfaz local se inicializa al abrir su pantalla y está incluida en la descarga offline preparada. No añade modelos, permisos de escritura ni proveedores. Conserva historia opcional y filtros; sin publicar.
