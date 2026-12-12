# MR2.2 — Portabilidad de sesiones canceladas

Fecha: 2026-12-11. Implementación local, sin publicar.

## Problema y prioridad

MR3.19 permitió recuperar la última sesión cancelada, pero el respaldo de Live la rechazaba. Preparar otra sesión reemplaza esa copia: hacía falta poder conservarla como archivo antes de hacerlo. Esta etapa cierra ese límite de integridad y portabilidad sin añadir un nuevo modelo de entrenamiento.

## Uso

1. Tras cancelar, pulsa «Descargar sesión cancelada», junto a la opción de recuperar. También puedes usar «Protege esta sesión» → «Descargar sesión».
2. Guarda el JSON en un lugar privado: contiene las series, cargas y notas de esta visita, sin cifrado de aplicación.
3. En Live de otro navegador, abre «Protege esta sesión» → «Restaurar sesión» y elige el archivo.
4. Revisa estado, fecha, ejercicios, series y duración en minutos/segundos. Si hay otra cancelada local, se avisa que será reemplazada; descárgala antes si quieres conservarla.
5. Confirma o cancela sin aplicar cambios. Una cancelada restaurada sigue cancelada y no añade historial ni arranca el reloj.
6. «Recuperar entrenamiento cancelado» vuelve a preparada si nunca empezó o a pausada si ya había comenzado. Solo revisar/finalizar y confirmar guardará lo realizado en el historial.

## Compatibilidad e integridad

Se conserva el formato `fitfinder-live` v1 y los datos existentes, sin migración. Las copias activas anteriores siguen admitidas y sus relojes quedan detenidos, sin sumar el tiempo pasado dentro del archivo. Se preservan IDs, fecha civil, modalidad por lado, duración por serie, cargas, tipos, esfuerzo y notas. `exportedAt` usa UTC como antes; no reinterpreta la fecha de entrenamiento.

La exportación no modifica la fuente y permite salvar la copia visible desde una visita de consulta. No promete que esa copia sea la última edición de otra pestaña. Las sesiones completadas siguen en el respaldo integral; una cancelada no se añade automáticamente a él.

La interfaz explica el límite real compartido de 16 MiB (16.777.216 bytes). El código ya usaba ese máximo; el texto antiguo decía 1 MB. Se comprueba tanto tamaño del archivo como longitud UTF-8 y validación estructural, sin truncar. No se amplían los límites de ejercicios/series.

La restauración exige revisión y confirmación. Si cambia la sesión destino durante la revisión, pide seleccionar de nuevo el archivo; una sesión activa o datos protegidos no se reemplazan. Mantiene las guardas existentes de propiedad de escritura, revisión persistida y cuota. Si la escritura falla, la copia queda en memoria con advertencia y la anterior sigue en disco: no se promete persistencia en ese caso. Cancelar la restauración no escribe.

## Límites

El respaldo integral y el de Live continúan separados. No hay Cloud, sincronización automática ni papelera de canceladas: solo una copia Live por origen, reemplazable al preparar/repetir/importar otra. Una versión anterior puede rechazar un archivo cancelado; utilizar esta versión para restaurarlo. La nueva compatibilidad no garantiza importación en versiones antiguas ni elimina riesgos de escritoras antiguas que ignoren el protocolo.

Prueba guiada con la usuaria, revisión fitness profesional y validación física siguen pendientes. No se utilizó VoiceOver. Sin publicación ni costos externos.

[Pruebas y capturas](cancelled-backup/VALIDATION.md).
