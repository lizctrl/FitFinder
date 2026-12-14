# MR2 — integridad y portabilidad recuperable

Etapa local sobre `525fa49`, 10 de diciembre de 2026 (America/Costa_Rica). No publicada. Conserva el formato de datos existente y los respaldos v1/v2, sin cuentas, contratación ni servicios nuevos. [Roadmap maestro](MASTER-ROADMAP.md) y [riesgos](SECURITY-PRIVACY.md).

## Problemas resueltos en esta etapa

- Rutinas y favoritos podían sobrescribir cambios consecutivos de otra pestaña. Todos sus mutadores, incluido arrastre, plantilla, restaurar/undo e importación, comparan el último snapshot persistido antes de tocar memoria. Ante conflicto conservan disco y borrador; el aviso de favoritos ya no anuncia éxito si hubo rechazo.
- La importación integral escribía tres claves independientes sin un punto de confirmación común. Ahora prepara el conjunto completo y confirma un **journal duradero**, antes de tocar claves originales; el adaptador de almacenamiento ofrece una vista completa mientras termina el guardado.
- El límite anterior de 1 MB impedía recuperar historiales válidos grandes. Archivos compactos de hasta **16 MiB**; hasta **128 partes y 64 MiB por conjunto**. Se conservan los límites estructurales de 100 rutinas y 1000 sesiones. Ningún límite implica truncar silenciosamente.
- Una carga parcialmente legible podía convertirse en un respaldo aparentemente completo. Ahora se bloquean escritura/exportación normal de colecciones dañadas; siguen disponibles los elementos legibles para consulta y una descarga explícita de originales para revisión técnica.

## Protocolo de restauración

1. Seleccionar un archivo v1/v2 o todas las partes de un conjunto; validación estructural completa, identidades y límites antes de mostrar vista previa.
2. Confirmar explícitamente. Recalcular adiciones sobre la memoria actual: preservar perfil y correcciones existentes; omitir sesiones con IDs existentes y rutinas idénticas; conservar IDs libres y remapear los que colisionan. Si una rutina idéntica ya existe, se usa su identidad y la de sus grupos; las sesiones nuevas mantienen así el vínculo con la agenda. Las sesiones ya existentes no se reescriben. Orígenes sin una rutina representada en el archivo se conservan sin inventar un vínculo.
3. Verificar snapshots de **los tres dominios**, incluso si el archivo es v1. Rechazo/capacidad/cuota anterior al commit deja memoria y disco sin añadir datos; la vista previa y los archivos elegidos se conservan para reintentar.
4. `commitStoredTransaction` comprueba valores actuales y escribe `fitfinder.restore.v1` mediante un solo `localStorage.setItem`. Contiene versión y entradas `{key,before,after}` para las tres claves conocidas. Esa escritura es el punto de confirmación duradera.
5. Materializar claves originales y eliminar journal. Un fallo conserva el journal; `readStoredValue` devuelve **todos** los valores confirmados desde él. Recarga no degrada la importación a datos parciales. Reintento al iniciar la app o mediante **Reintentar guardado**.
6. Si una clave ya no coincide con su original o destino esperado, o el journal no es interpretable, se bloquea recuperación automática y escrituras relacionadas: no se elige silenciosamente qué versión descartar. Descargar originales conserva claves y journal para resolución técnica.

No hay migración masiva de schema ni sustitución de todas las claves por una base nueva. Se conserva compatibilidad de datos ya guardados y se evita una reescritura asíncrona de todos los consumidores durante esta etapa. **Se evaluó IndexedDB y se aplaza**: su transacción permitiría garantías más fuertes, pero exige migración/rollback y cambiar contratos de mutación síncronos en Live, agenda, editores y undo. El journal reduce el riesgo de persistencia parcial sin declarar resuelta esa arquitectura futura.

## Recuperación y límites exactos

| Momento del fallo | Comportamiento |
| --- | --- |
| Validación, capacidad o snapshot | Ninguna colección añadida; conservar y revisar archivo/borrador |
| Escritura del journal rechazada | Ninguna clave original modificada; no se cargan importaciones solo en memoria como si estuvieran guardadas |
| Escritura posterior de cualquier colección / eliminación del journal | Conjunto confirmado completo disponible a través del adaptador; aviso pendiente, exportación completa y reintento |
| Journal corrupto o clave cambiada por código ajeno/versión anterior | Se conservan originales y journal; bloqueo de escrituras, archivo de recuperación para revisión |
| Cuota en edición ordinaria | Se conserva el comportamiento previo de datos en memoria con aviso y respaldo de visita; campos aún sin confirmar no se incluyen |

La actualización o eliminación de la descarga offline se bloquea durante una restauración pendiente. Preparar/abrir offline y respaldar siguen disponibles; el respaldo diferido está incluido explícitamente en el manifiesto de recursos offline. La sesión Live activa y búsquedas del asistente conservan sus claves y respaldos independientes.

**No es una transacción serializable ni compare-and-swap entre procesos:** localStorage no ofrece exclusión de escritores. Los snapshots cubren cambios consecutivos observados; dos procesos exactamente simultáneos o una versión antigua que ignore el journal siguen siendo un riesgo. No presentar esta entrega como resolución universal de concurrencia. Para cerrar ese riesgo antes de prometer sincronización/garantías comerciales se necesita almacenamiento transaccional y control de escritores. Usar una pestaña de edición y cerrar versiones antiguas reduce exposición, sin constituir garantía técnica.

El journal puede requerir espacio temporal adicional (originales + destinos). Un archivo válido puede no caber en la cuota del dispositivo: se rechaza antes del commit o queda protegido para reintento si el commit ya persistió. No se amplía la cuota del navegador ni se garantiza recuperación ante pérdida física del dispositivo o limpieza del almacenamiento. Evitar borrar datos del navegador, usar versiones anteriores o eliminar manualmente el journal pendiente. Descarga externa y revisión humana siguen siendo necesarias ante corrupción irreparable.

## Formato portable

Un archivo pequeño sigue siendo JSON v1/v2. Para exportaciones grandes se ofrecen enlaces separados, **cada uno requiere descarga explícita**, evitando depender del permiso de descargas automáticas múltiples. Cada parte tiene envoltura `fitfinder-parts`, versión 1, identificador UUID del conjunto, índice de base cero, número total y un fragmento v1/v2. Favoritos/perfil aparecen en la primera parte; rutinas y sesiones se mantienen completas, sin cortar una serie o nota entre archivos. Las partes comparten fecha y versión. No son firmas ni cifrado.

Al restaurar, se admiten partes fuera de orden y se rechazan partes ausentes, repetidas, de otros conjuntos o con metadatos/estructuras inconsistentes. El resultado unido vuelve a validarse con límites estructurales globales y sin el límite individual por archivo. Si un único registro supera la capacidad de una parte, o el conjunto excede límites, se rechaza explícitamente sin recortar. La memoria/recursos disponibles también limitan tamaños prácticos; no prometer exportación ilimitada.

`fitfinder-originales-recuperacion.json` conserva texto exacto de favoritos, rutinas, perfil/historial, journal y Live, incluso JSON ilegible (Live añadido localmente en MR2.3). Es un archivo privado **de revisión técnica, no un respaldo importable automáticamente**. No reemplaza la copia de visita si existen cambios todavía solo en memoria; incluye Live guardado, pero no cambios solo en memoria, caché ni búsquedas. [Alcance y coherencia de captura](RECOVERY-ORIGINALS-LIVE.md). No solicitar ese archivo personal por defecto para soporte.

## Evidencia y aceptación

Pruebas de dominio/protocolo en `tests/data-portability.test.mjs`: todos los mutadores obsoletos, cuotas, rechazo antes de commit, fallos en cada escritura y cleanup, recarga, reintento, corrupción y cambio ajeno, importación idempotente, vínculos de agenda con IDs libres/colisiones/grupos equivalentes y 1000 sesiones detalladas superiores a 1 MB. Partes fuera de orden, ausentes/duplicadas/mezcladas/dañadas verificadas sin escribir.

`e2e/data-portability.spec.ts`: conflictos reales entre dos páginas; fallo del journal sin cambios; recuperación tras recarga y sin red; mantenimiento bloqueado; multipart con cancelación; originales corruptos; descarga real de dos partes de 1000 sesiones × 50 series con notas de 300 caracteres. Este último fixture usa un adaptador de almacenamiento aislado para superar el tamaño de un archivo: **no demuestra que la cuota física persista ese volumen**. Las descargas y contenidos sí se verifican.

La suite previa de respaldo se actualizó para comprobar el nuevo contrato: un fallo posterior al commit se recupera completo, en lugar de aceptar persistencia parcial. Pruebas antiguas de datos dañados ahora exigen conservar originales y bloquear sobrescritura; consulta legible continúa y la reparación arbitraria no es automática.

Resultados finales en [validation-summary.json](portability/validation-summary.json). Capturas: [panel escritorio](portability/panel-desktop.jpg), [panel móvil](portability/panel-mobile.jpg), [restauración pendiente Chromium](portability/recovery-chromium-desktop.png), [WebKit móvil emulado](portability/recovery-webkit-mobile.png), [rechazo de commit Chromium](portability/rejected-chromium-desktop.png). Panel revisado en navegador integrado local con dos sesiones QA existentes; no se modificó producción. Capturas E2E de formulario ocultan únicamente cabecera fija/skip-link para evitar solapamiento; no son pantalla completa ni teléfono físico.

Sin VoiceOver. Las pruebas físicas omitidas previamente permanecen sin validar. Esta etapa no añade telemetría, proveedor remoto, pagos ni servicios.

## Archivos modificados

Persistencia: `src/services/storage.ts`, `restore-backup.ts`, `backup-parts.ts`, `backup.ts`; stores de training/routines/favorites. Integración: `src/main.ts`, panel de respaldo y formulario de Mi espacio, guardas/panel offline y `scripts/build-offline.mjs`. Pruebas: `tests/data-portability.test.mjs`, suites favorites/routines/offline, `e2e/data-portability.spec.ts`, `e2e/backup-integral.spec.ts`. Documentos: este archivo, README, ETAPAS, Market Readiness, Master Roadmap, Seguridad y Respaldo integral; capturas/resultados en `docs/portability/`.


## Resultados finales

- **165/165** tests de unidad, sin fallos ni omisiones.
- **166/166** E2E de regresión, sin reintentos, Chromium y WebKit móvil emulado.
- **12/12** recorridos finales de respaldo con vínculo visible en agenda y **12/12** de portabilidad tras el último ajuste del límite total (incluye envolturas).
- **6/6** cargas de laboratorio; no Core Web Vitals de campo ni prueba de iPhone físico.
- Compilación TS/Vite aprobada; **100 recursos offline**, 2.526.134 bytes, versión `d3197450b39d9abd`.
- Presupuestos finales: JS inicial gzip **48.146 / 50.000 bytes**; CSS **21.147 / 22.000 bytes**. El panel de respaldo diferido deja margen sin ampliar límites.
- Revisión visual en navegador integrado y `git diff --check` correctos. Sin dependencias nuevas.

El fallo offline inicial se reprodujo y corrigió incluyendo el chunk de respaldo en el manifiesto. El ajuste final de tamaño total evita generar partes cuyo conjunto excedería el límite al importar. La suite completa precede únicamente a este último guard de tamaño; unidad y los doce recorridos afectados se repitieron después. Las capturas conservan estados reales de panel, rechazo y recuperación; el ajuste no cambió su diseño.

MR2 queda implementada y validada **localmente**, preparada para revisión/publicación posterior, sin marcar resuelta la concurrencia estricta entre procesos. Antes de ampliar beta o vender garantías de continuidad, cerrar ese riesgo y las puertas de contenido/validación humana del roadmap.


## Evolución local MR2.1

[Protección entre pestañas](WRITE-ACCESS.md) añade exclusión nativa de escritores para esta versión. El journal se confirma/materializa solo desde la editora; las lectoras pueden descargar su vista completa sin recuperarlo ni borrarlo. El límite de carreras simultáneas descrito arriba es histórico de MR2 y queda controlado entre participantes actualizados. Versiones anteriores que ignoran el protocolo siguen fuera de esa garantía; cerrar todas antes de transicionar.


### Continuidad por archivo — MR2.2 (local)

[Portabilidad de la sesión cancelada](CANCELLED-SESSION-PORTABILITY.md) permite descargarla antes de preparar otra y restaurarla conservando su estado. No se integra automáticamente en el respaldo integral ni crea archivo de cancelaciones. Sin publicar.


### MR2.4 — Guardado pendiente de Live (local)

[Reintento explícito](LIVE-SAVE-RETRY.md) permite persistir cambios que siguen en memoria, sin volver a editar o archivar. Verifica revisión/propiedad; no promete resolver cuotas ni conservar memoria al recargar. Sin publicar.


## MR2.5 — Guardados pendientes por colección · 2026-12-11

Implementado localmente: reintento explícito de favoritos, rutinas y perfil/historial desde Datos y respaldo. Conserva borradores ante cuota, pérdida de edición o revisiones externas; cada colección se comprueba por separado, sin duplicar sesiones ni modificar formatos. No equivale a una transacción conjunta ni garantiza conservar memoria tras cerrar. Prueba guiada y puertas humanas siguen pendientes. Sin publicación.

[Alcance y criterios](PENDING-DATA-SAVES.md) · [Evidencias](pending-data-saves/VALIDATION.md).


### MR2.7 — Resumen de restauración vigente (local)

[Revisión actualizada antes de importar](BACKUP-REVIEW-FRESHNESS.md): si las colecciones en memoria cambian después de elegir el archivo, el primer intento actualiza el resumen sin escribir y pide revisarlo de nuevo. Conserva cancelación, guardas externas, políticas de combinación y formatos. Sin publicación; prueba guiada y gates humanos pendientes.


### MR2.8 — Diferencias de sesiones reconocibles al importar (local)

[Revisión de conflictos](BACKUP-CONFLICT-REVIEW.md): identifica sesiones con igual ID y contenido diferente, resume ambas versiones y categorías de cambio; páginas de diez, teclado y consulta sin escritura. No fusiona ni reemplaza: conserva sesiones de esta visita, sin afirmar que sean las más recientes. MR2.7 y las guardas existentes se mantienen. Sin publicación; prueba guiada y gates humanos pendientes.


### MR2.9 — Mantenimiento offline protegido ante guardados fallidos (local)

[Conservar la visita antes de mantener la descarga](PENDING-OFFLINE-MAINTENANCE.md): actualización/recarga y eliminación offline comprueban también pendientes en memoria de las cuatro colecciones. Guardas repetidas tras esperas y antes de pasos destructivos; preparar archivos estáticos, buscar versiones y respaldar siguen disponibles según condiciones existentes. No revierte mantenimiento iniciado ni cubre campos sin confirmar. Sin cambios de formato ni publicación; prueba guiada y gates humanos pendientes.


### MR2.10 — Recarga explícita protegida dentro de Edición (local)

[Revisión de memoria pendiente](PENDING-RELOAD-REVIEW.md): el control de recarga del diálogo consulta las cuatro colecciones y, ante pendientes, muestra conservar/respaldar/Live/descarte explícito antes de recargar. Mantiene aviso nativo y salida deliberada de un conflicto; no altera datos al revisar. Sin formatos nuevos ni publicación. Prueba guiada y gates humanos pendientes.


### MR2.11 — Importación independiente revisada (local)

[Perfil y sesiones con confirmación](TRAINING-IMPORT-REVIEW.md): seleccionar un archivo v1 ya no escribe; muestra cantidades, tratamiento del perfil y conflictos reutilizados. Cancelar/Escape, revisión vigente tras editar, guardas existentes y cuota recuperable. Conserva formatos y políticas de combinación, sin tocar rutinas/favoritos/Live. Módulo diferido incluido offline; sin publicación. Prueba guiada y gates humanos pendientes.


### MR2.12 — Exportación independiente segura (local)

[Copia completa e importable](TRAINING-EXPORT-SAFETY.md): perfil/historial legibles y válidos, límite real UTF-8 del archivo v1, rechazo sin truncar y ruta a integral/originales. Permite consulta, cambios en memoria y vacío legítimo; anuncia resultado sin prometer guardado físico. Módulo incluido offline, sin migraciones o publicación. Prueba guiada y gates humanos pendientes.


### MR2.13 — Borrado de entrenamiento revisado (local)

[Alcance y confirmación explícita](TRAINING-DELETE-REVIEW.md): recuento legible o aviso de original ilegible, cambios en memoria, conservar/Escape/respaldo y confirmación final sin deshacer ficticio. Cambios de contenido exigen nueva revisión; guardas existentes y claves ajenas conservadas. Módulo diferido offline; sin formatos nuevos ni publicación. Prueba guiada y gates humanos pendientes.
