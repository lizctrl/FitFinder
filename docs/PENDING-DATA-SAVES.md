# MR2.5 — Recuperar guardados pendientes por colección

Fecha: 2026-12-11. Etapa local, sin publicación.

## Necesidad y alcance

Después de proteger los originales y permitir reintentar Live, faltaba recuperar explícitamente favoritos, rutinas y perfil/historial cuando el navegador rechazaba su escritura. Ahora Datos y respaldo muestra los cambios pendientes de esta visita y permite reintentar cada colección por separado. No exige volver a editar ni registrar otra sesión.

Cada botón comprueba la propiedad de edición, la legibilidad y la revisión persistida antes de escribir la copia en memoria. Una cuota todavía bloqueada, una eliminación o cambios externos conservan el borrador y rechazan la escritura. Un éxito retira solo su botón; el resultado recibe foco y se anuncia mediante un estado accesible. El panel se actualiza también al regresar después de haberlo abierto antes del fallo.

La descarga integral existente incluye los cambios aceptados en memoria, incluso mientras el guardado está pendiente. Los formularios todavía sin confirmar no forman parte de esa copia. Los reintentos no importan, no archivan entrenamientos y no duplican registros. La recuperación transaccional de respaldos conserva su control independiente.

## Cómo utilizarlo

1. Si aparece un aviso de guardado fallido, mantén abierta la visita y abre Datos y respaldo.
2. Pulsa el reintento de la colección pendiente. Puedes recuperar favoritos aunque rutinas siga bloqueada.
3. Revisa el resultado. Si persiste el fallo o hay conflicto con otra pestaña, descarga el respaldo antes de cerrar; no borres datos para intentar solucionarlo.
4. Una vez guardadas todas las colecciones, los botones desaparecen. La confirmación permanece visible hasta la siguiente actualización de la pantalla.

## Conservación y límites

No se cambian esquemas ni se migran datos. El indicador pendiente es temporal, no se serializa. No hay reintento automático, fusión de conflictos ni toma forzada de edición. Recargar o cerrar antes de guardar o descargar puede perder los cambios que solo están en memoria. Una escritura posterior exitosa o una restauración confirmada resuelve el indicador. El navegador puede seguir denegando persistencia: esta mejora no sustituye un respaldo externo ni la futura sincronización.

No se tocaron los datos personales ni el origen 5211 de la prueba guiada. Se utilizaron contextos sintéticos aislados. La prueba guiada, la revisión profesional y las comprobaciones físicas siguen pendientes; sin VoiceOver, servicios nuevos ni publicación.

[Resultados y capturas](pending-data-saves/VALIDATION.md).
