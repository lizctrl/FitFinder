# MR2.1 — una pestaña editora, sin escrituras simultáneas

Entrega **local, sin publicar**, sobre `abdfbe2`. Revisión del 11 de diciembre de 2026, America/Costa_Rica. Cierra el riesgo de escritores simultáneos **entre pestañas que ejecutan este protocolo, del mismo origen y perfil del navegador**. Conserva schema, claves, respaldos, cálculos y edición existente; no añade dependencias ni servicios.

## Decisión y garantía

Se usa un Web Lock nativo exclusivo, `fitfinder-data-writer-v1`, durante la vida de la pestaña editora. Es una elección de escritor, no una cola de escrituras a ciegas: las demás pestañas pueden consultar, buscar y descargar respaldos, pero **no mutan memoria del store ni persistencia** al intentar guardar. Pueden solicitar edición y cancelar la espera. No se utiliza `steal`, heartbeat ni una marca localStorage con vencimiento para simular exclusión.

La API coordina exclusión por origen; un lock exclusivo no se concede a otra instancia mientras sigue retenido. La tarea asíncrona del escritor mantiene el lock hasta resolver su promesa. Fuentes de diseño consultadas: [Web Locks API, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API), [request, opciones y señal de cancelación](https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request). No confundir esta coordinación con cifrado, control de acceso de cuentas o protección frente a scripts maliciosos del mismo origen.

Concesión nativa → permiso síncrono de escritura → mutaciones sincrónicas protegidas por snapshots → revocación síncrona del permiso → resolución de la tarea nativa. Como ningún otro escritor participante puede entrar durante esa tarea, se elimina la carrera entre comprobación y escritura que persistía con snapshots solos. Estos últimos se conservan para rechazar datos antiguos **después** de un traspaso.

## Funcionamiento para la persona

- La barra superior indica **Edición activa**, **Solo consulta**, comprobación inicial o espera. El botón abre un diálogo accesible; no añade una sección de navegación.
- Al solicitar edición, la pestaña espera al gestor nativo. Se concede cuando la editora libera el control, se cierra o deja su documento. Cancelar espera no roba ni cambia el control de la editora.
- Liberar edición conserva formularios y datos de visita; los cambios solo en memoria no se transfieren a otra pestaña. No hay recarga ni fusión automática.
- Si los snapshots cambiaron, guardar sigue rechazado tras adquirir control. Respaldar la visita y **Confirmar recarga**, con advertencia de campos no confirmados, permite cargar datos actuales mediante una decisión explícita.
- Las copias son del estado de esa visita; una lectora antigua puede no incluir cambios recientes de otra pestaña. Los campos aún sin confirmar no se incluyen.
- Sin API disponible, contexto seguro o permiso válido, **guardado bloqueado**. Consulta y exportación siguen disponibles. No se ofrece un fallback inseguro; usar HTTPS o localhost y un navegador compatible.

La comprobación inicial espera hasta un segundo para tolerar que el documento anterior termine de liberar su lock al recargar. Si no se concede, aborta **esa solicitud** y pasa a consulta. Ese plazo nunca vence ni revoca un lock ya adquirido. La espera solicitada explícitamente no tiene ese plazo y puede cancelarse. El navegador puede retrasar temporizadores; la autoridad siempre la concede el lock nativo, nunca el reloj.

## Cobertura técnica

| Capa | Control implementado |
| --- | --- |
| Adaptador de persistencia | `storage.ts` deniega escrituras por defecto hasta instalar el gate. `writeStoredValue`, `removeStoredValue`, commit y recuperación de journal requieren propiedad. No quedan `setItem/removeItem` de la app fuera de este adaptador. |
| Rutinas/favoritos/training | Guardas antes de cambiar memoria: crear, editar, eliminar, arrastre, undo, importar, perfil, series y metadatos. |
| Live Workout | Preparar, repetir, series, descanso, notas, cancelar y finalizar necesitan propiedad. Una lectora no convierte una sesión ajena en «interrumpida». |
| Recuperación de Live | Se espera la comprobación inicial antes de construir el panel. La editora puede recuperar al recargar; una lectora muestra el estado sin escribirlo. |
| Revisión antigua de Live | No absorbe silenciosamente otra revisión ni permite un segundo clic sobre datos obsoletos: conserva el borrador y exige revisión/recarga. Repetir/finalizar comprueban el snapshot de training incluso si había un aviso previo de cuota. |
| Respaldo integral | Validar/vista previa/exportar en consulta; confirmar y materializar journal solo con propiedad. La nueva editora puede completar una restauración pendiente bajo el mismo lock. |
| Historial opcional del asistente | Guardar/borrar usa adaptador y snapshots; un traspaso no sustituye búsquedas recientes con la lista antigua. Buscar sin guardar permanece disponible. |
| Offline | Misma exclusión sin red; el diálogo diferido se incluye en la descarga estática. Actualización/eliminación no se ejecutan desde una pestaña sin propiedad. |
| Ciclo de vida | `pagehide` revoca primero permiso y resuelve la tarea; `pageshow` persistido vuelve a comprobar. Al destruir el documento, el gestor nativo libera su lock. No se considera «inactiva» una pestaña solo por estar en segundo plano. |

La lectura no requiere propiedad ni implica sincronización de pantallas. Una respuesta asíncrona de IA o de un archivo no salta las guardas al volver. Los cambios de persistencia ordinarios que fallan por cuota conservan los avisos y la recuperación de visita de las etapas anteriores.

## Compatibilidad y límites que permanecen

**La garantía exige participantes actualizados.** Una versión antigua, una pestaña offline anterior, DevTools o un script ajeno puede ignorar este protocolo y escribir directamente en localStorage. La API no puede impedirlo retroactivamente. Antes de publicar/usar esta etapa en producción: descargar copia desde la versión actual, cerrar todas las pestañas/PWA antiguas de FitFinder y comprobar que las nuevas usan esta versión; no editar simultáneamente desde una versión antigua. Esta condición de transición sigue siendo un riesgo de publicación, no una garantía automática inventada. No se publicó en esta entrega.

No es sincronización entre dispositivos, cuentas ni una transacción de servidor. Persisten cuotas, corrupción irreparable, borrado del navegador y pérdida del dispositivo. El journal conserva el protocolo MR2 de restauración; no se afirma atomicidad física universal de todos los flujos de Live ante fallos de energía. Los orígenes distintos y perfiles privados tienen almacenes distintos.

No se transfiere edición a la fuerza si otra pestaña permanece abierta/retiene el lock; debe liberarlo o cerrarse. Una pestaña solo de consulta puede tener datos antiguos: no sustituir un respaldo reciente por su copia sin revisarla. Ante excepción del gestor, se revocan permisos y se requiere revisar/recargar; nunca se permite seguir guardando por heurística temporal.

## Validación

- Unidad: kernel deniega sin permiso; concesión/revocación, cancelación, concesión tardía, timeout inicial, API/getter ausente, pérdida del lock y ciclo de vida. Los modelos de dominio reciben un permiso explícito de contexto único; **no simulan pruebas nativas entre procesos**.
- Navegador: **Web Locks reales** en dos páginas del mismo contexto Chromium/WebKit. Apertura y guardados simultáneos, exactamente una editora mediante `navigator.locks.query`, borrador lector intacto, espera/cancelación/traspaso, cierre de editora, datos obsoletos, API ausente, journal pendiente, offline, Live y búsquedas del asistente.
- Accesibilidad/visual: teclado, Escape y retorno de foco, control táctil de 44 px, 320 px, colores forzados y movimiento reducido. Se corrigieron un desbordamiento de cabecera y foco al ocultar el botón de liberación. Sin VoiceOver; pruebas físicas omitidas siguen sin validar.
- La regresión detectó una carrera al recuperar Live antes de resolverse el permiso inicial; se corrigió con una comprobación inicial acotada y un límite de construcción del panel. La suite final es posterior a esos cambios, sin retries.

Resultados y muestras reproducibles en [validation-summary.json](write-access/validation-summary.json). Capturas reales: [editora escritorio](write-access/editor-desktop.jpg), [lectora escritorio](write-access/reader-desktop.jpg), [lectora móvil](write-access/reader-mobile.jpg), [espera móvil](write-access/waiting-mobile.jpg), [alto contraste Chromium](write-access/contrast-chromium-desktop.png), [WebKit móvil emulado](write-access/contrast-webkit-mobile.png).

El navegador integrado verificó dos pestañas en `127.0.0.1:5196`, conservando dos registros QA existentes: editora, lectora, espera y cancelación. No se registraron entrenamientos ni se modificaron datos personales/producción. Las capturas E2E son del diálogo, sin ocultar contenido de la app; las del navegador integrado son capturas de viewport sin retoque. Se restauró el viewport y se cerró la pestaña de prueba adicional.

## Archivos

`src/services/write-access.ts`, gate en `storage.ts`, guardas de cuatro stores, integración en `main.ts`, control/diálogo/CSS de edición, paneles de Live/asistente/respaldo/offline y `session-guard.ts`. Manifiesto en `scripts/build-offline.mjs`. Pruebas nuevas `tests/write-access.test.mjs`, `e2e/write-access.spec.ts` y helper de traspaso; modelos y recorridos existentes actualizados para ejercer escritores autorizados y snapshots obsoletos. README, roadmap, seguridad y entregas enlazan el estado vigente.


## Resultados finales

| Comprobación | Resultado |
| --- | --- |
| Unidad | **175/175**, cero fallos/omisiones |
| E2E completos | **184/184**, cero retries; 18 comprobaciones nuevas con locks nativos |
| Laboratorio de carga | **6/6**, 6,7 s; sin medición de campo |
| TS/Vite y recursos | Aprobados; JS inicial gzip **49.688 / 50.000 bytes**, CSS **21.418 / 22.000** |
| Descarga offline | **101 recursos**, 2.533.674 bytes; versión `035d0bcf8ac1dcd6` |
| Revisión visual y diff | Navegador integrado, capturas reales y `git diff --check` correctos |

Todas las pruebas finales son posteriores al ajuste del arranque de Live, del foco y del diálogo diferido. No se elevaron presupuestos ni se introdujeron dependencias. La entrega queda lista para revisión/publicación **posterior**, con árbol y commit locales; no se ejecutó push ni despliegue. El cierre de concurrencia se aplica al alcance explícito de participantes actualizados; no convierte FitFinder en comercialmente listo.
