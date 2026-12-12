# MR2.7 — Revisar el respaldo con datos actuales

Fecha: 2026-12-11. Etapa local sin publicación.

## Problema y comportamiento

El resumen de importación se calculaba al elegir el archivo. Era posible dejarlo abierto, editar favoritos, rutinas o perfil/historial en otra sección y volver a confirmar con cifras anteriores. El servicio conservaba los datos vigentes, pero el resumen aprobado no correspondía al estado utilizado.

Ahora la revisión conserva una referencia exacta de las tres colecciones en memoria. Antes de importar se compara con su estado actual. Si cambió, se actualizan cantidades, coincidencias y tratamiento del perfil, se informa que no se añadió nada y el foco vuelve al título de revisión. Solo un nuevo clic en Añadir respaldo, sin cambios posteriores, utiliza el servicio de restauración existente. Cada cambio adicional exige otra revisión. Cancelar y volver a seleccionar continúan disponibles.

No se exige elegir otra vez el archivo. Sin cambios desde la revisión, la confirmación habitual sigue funcionando con un clic. No se cambia la política de combinación: las sesiones con igual identificador no se reemplazan, los datos actuales se conservan y las rutinas idénticas se omiten.

## Integridad y alcance

La actualización del resumen no escribe datos, no inicia una transacción ni limpia guardados pendientes. No cambian formatos, límites, sesiones Live ni reglas de recuperación. El snapshot permanece solo en memoria y no se registra ni transmite. Se calcula al revisar/confirmar, sin añadir trabajo al inicio de la app ni a cada render.

No sustituye las comprobaciones de propiedad/revisión del servicio: cambios de otra pestaña se siguen rechazando allí. Se compara el contenido de esta visita, incluidos cambios aceptados que solo existen en memoria; no se incluyen formularios sin confirmar. Si se vuelve exactamente al contenido revisado, no se exige una confirmación extra. La lectura de un nuevo archivo crea una revisión nueva.

Prueba guiada con la usuaria y puertas profesionales/humanas pendientes. Se usaron contextos sintéticos; ningún dato personal ni origen 5211. Sin publicación, dependencias nuevas, servicios o VoiceOver.

[Pruebas y capturas](backup-review-freshness/VALIDATION.md).
