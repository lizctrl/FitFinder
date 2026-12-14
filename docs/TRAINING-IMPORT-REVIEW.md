# MR2.11 — Revisar perfil y sesiones antes de importar

Fecha: 2026-12-14. Desarrollo local, sin publicación.

## Riesgo y comportamiento

La importación independiente de Mi espacio guardaba el archivo al seleccionarlo, mientras el respaldo integral ya exigía revisión. Ahora «Privacidad y datos de entrenamiento → Importar perfil y sesiones» primero valida y muestra un resumen. Elegir el archivo no escribe datos.

La revisión informa sesiones nuevas, idénticas y con diferencias, y si se añadirá el perfil o se conservará el de esta visita. Reutiliza la comparación canónica y el listado paginado de conflictos del respaldo integral, sin cambiar las reglas del almacén. Solo «Añadir perfil y sesiones» importa; Cancelar o Escape conservan los datos y devuelven foco al selector.

Si cambia el historial o perfil de esta visita después de revisar, el primer intento actualiza el resumen sin importar nada y exige revisar otra vez. Las guardas existentes de propiedad, lectura y revisión persistida se mantienen. Un archivo nuevo invalida la lectura anterior; selección vacía limpia la revisión. No se mezclan resultados de lecturas asíncronas.

## Conservación y compatibilidad

Se sigue aceptando el JSON independiente TrainingData v1 y el límite de 16 MiB/1000 sesiones. No es el respaldo integral v1/v2 ni una copia de Live: esas importaciones siguen en sus pantallas existentes. Se añaden solo IDs de sesión nuevos; las sesiones existentes y sus correcciones ganan, y el perfil existente se conserva. No se modifican rutinas, favoritos o Live.

La escritura confirmada utiliza el mismo importData de entrenamiento: si falla la cuota, los cambios aceptados quedan en memoria con advertencia y reintento desde Datos y respaldo; no se afirma persistencia exitosa. Confirmar de nuevo la misma copia no duplica sesiones.

La interfaz nueva carga bajo demanda y está incluida explícitamente en la descarga offline. No se añaden dependencias, CSS, formatos ni migraciones. Las pruebas existentes que usaban la selección del archivo para preparar sus datos ahora pulsan la confirmación explícita.

## Límites

No incluye formularios sin confirmar ni fusiona/reemplaza conflictos. La comparación muestra resúmenes y categorías, no cada valor de cada serie. Sin propiedad de edición o con historial obsoleto se rechaza la operación y se conserva la visita. Cancelar no deshace una importación ya confirmada. Un cierre o recarga pierde una revisión no confirmada, sin cambiar datos guardados.

Prueba guiada, validación profesional y dispositivos físicos pendientes. Sin VoiceOver, publicación, servicios nuevos o acceso a datos personales y al origen 5211.

[Resultados y capturas](training-import-review/VALIDATION.md).
