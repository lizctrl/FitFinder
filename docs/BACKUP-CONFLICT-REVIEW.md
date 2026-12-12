# MR2.8 — Sesiones con diferencias antes de importar

Fecha: 2026-12-11. Etapa local sin publicación.

## Problema y solución

La importación ya distinguía sesiones nuevas, idénticas y con diferencias, y conservaba la versión actual cuando había igual identificador. Sin embargo, un número de conflictos no permitía reconocer las sesiones afectadas. La revisión del respaldo ahora incluye «Revisar sesiones con diferencias» cuando corresponde.

Muestra nombre, fecha, minutos y número de ejercicios de la versión de esta visita y del archivo. Identifica categorías de diferencia: nombre, fecha, duración (incluidos segundos), notas de sesión, procedencia o ejercicios/series/valores/notas. La comparación usa copias canónicas, como el contador existente; cambios de orden de propiedades JSON no crean conflictos falsos.

Es una consulta de solo lectura, con páginas de diez sesiones y contador anunciado. Permite recorrer todos los conflictos sin construir mil tarjetas en el DOM. No ofrece reemplazos, fusiones ni selección de ganadores: el servicio existente sigue conservando las sesiones actuales. «Actual» se refiere a esta visita, no a la versión cronológicamente más reciente.

## Cómo utilizarlo

1. En Datos y respaldo, elige el archivo o todas sus partes.
2. Si hay diferencias, abre la sección y recorre las páginas.
3. Revisa qué sesiones no reemplazará la importación. Conserva ambos archivos si necesitas una revisión más profunda.
4. Cancela para conservar todo sin importar, o confirma para añadir únicamente los datos que admiten las reglas existentes.

Si cambian los datos de esta visita, MR2.7 sigue exigiendo actualizar el resumen antes de confirmar; también reinicia el listado de diferencias. Un archivo idéntico o antiguo sin historial oculta y limpia el listado.

## Alcance y límites

No es una comparación serie por serie: la sección identifica las categorías distintas y un resumen por versión, no reproduce todos los valores, texto de notas ni calcula diferencias de rendimiento. No determina cuál versión es correcta ni más reciente. Perfil, rutinas y Live conservan sus políticas y respaldos existentes.

No se cambia ningún esquema, migración o regla de escritura; las copias retornadas por la previsualización no comparten referencias mutables con los datos originales. Los textos de archivo se presentan como texto, sin interpretar HTML. No se añaden dependencias, servicios ni trabajo de arranque; el panel sigue cargándose bajo demanda.

Prueba guiada y puertas humanas/profesionales pendientes. Sin VoiceOver ni publicación. Se utilizaron contextos y archivos sintéticos, sin acceder al origen 5211 o a datos personales.

[Validación y capturas](backup-conflicts/VALIDATION.md).
