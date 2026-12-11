# MR3.16 · Deshacer la última eliminación de Live

11 de diciembre de 2026 · base `70c9d9a` · entrega local, sin publicar.

## Problema y resultado

MR3.15 añadió confirmación antes de quitar series, pero la eliminación confirmada no tenía recuperación inmediata. Esta etapa permite deshacer **solo la última eliminación** de una serie o ejercicio en la sesión activa. No es un historial general de acciones ni un deshacer de entrenamientos ya guardados.

Después de confirmar la eliminación aparece «Deshacer última eliminación» con foco y desplazamiento al control visible. Recupera el orden, IDs, valores, tipo, esfuerzo, notas y estado completado/pendiente originales. No rebobina el reloj, el descanso ni genera otro entrenamiento. La confirmación previa se mantiene y explica los límites de recuperación.

## Límites explícitos

- Una sola eliminación, en memoria de esta visita. Una segunda eliminación sustituye la recuperación de la anterior.
- La siguiente mutación válida de Live invalida la recuperación: editar cifras/notas, completar o añadir series, cambiar unidad, pausar, reanudar, modificar descanso, etc. También un guardado automático de una cuenta atrás puede invalidarla.
- Abrir fichas, desplegables o navegar sin mutar Live no consume esa opción. Cerrar o recargar sí pierde la recuperación temporal; la eliminación ya guardada permanece.
- Un botón antiguo todavía visible tras editar no sobrescribe nada: informa que ya no se puede deshacer y desaparece al actualizar la vista.
- La opción no viaja en el respaldo integral ni en el archivo de sesión activa. No promete recuperación entre dispositivos ni al volver a abrir la app.

## Integridad

Se conserva una única copia de los ejercicios anteriores a la eliminación, asociada al ID y revisión resultantes. La restauración exige sesión activa, misma revisión, lectura válida y permiso de edición. Después pasa por las comprobaciones de frescura y validación ya existentes, recupera ejercicios en una mutación y guarda una revisión nueva, creciente. No restaura un documento completo antiguo, ni fechas, relojes o historial.

Otra edición, pestaña o restauración no puede ser reemplazada silenciosamente. Las series laterales y temporales se conservan sin convertir unidades, inferir lados o duplicar repeticiones. No cambia ningún esquema persistente, ID de catálogo, rutina, registro o respaldo.

Si falla la escritura por cuota, se mantiene la restauración completa en memoria y el disco anterior, con el aviso de respaldo existente. La recuperación inmediata no sustituye descargar una copia de la sesión activa antes de cerrar ante ese aviso.

## Validación y próximos gates

[Resultados y capturas reales](live-removal-undo/VALIDATION.md). La limitación de MR3.15 queda resuelta solo dentro del alcance temporal descrito; sus evidencias históricas no se reescriben.

La prueba guiada sigue pendiente por instrucción de la usuaria. Se usa otro origen local con datos sintéticos y no se visita su origen ni producción. No se inventan observaciones humanas ni métricas de activación. Revisión profesional, observación completa y gates comerciales permanecen abiertos. Sin VoiceOver, pruebas físicas nuevas, servicios externos, dependencias, push o publicación.
