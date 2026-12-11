# MR3.15 · Revisar antes de quitar series

11 de diciembre de 2026 · base local `cf0c527` · sin publicar.

## Problema y alcance

En Live, el botón «Quitar serie» eliminaba directamente una serie pendiente o completada. El historial ya guardado no se tocaba, pero los valores y notas de esa serie activa desaparecían sin oportunidad de revisar la decisión. La eliminación de un ejercicio ya tenía un segundo paso, aunque sin explicar cuántas series completadas se perderían ni una acción explícita para conservarlo.

La prioridad es evitar pérdidas accidentales en el entrenamiento existente, sin añadir otra área ni avanzar a monetización o servicios externos. La prueba guiada permanece pendiente por decisión de la usuaria y no se retoma durante esta entrega.

## Comportamiento

- «Quitar serie» abre una confirmación dentro de la propia serie: ejercicio, número, repeticiones o segundos, modalidad lateral, carga y estado completada/pendiente.
- «Conservar serie» recibe el foco inicial. Conservar o pulsar Escape cierra la confirmación y devuelve el foco al botón de origen sin mutar la sesión.
- Se avisa de que se quitarán valores y notas de la sesión activa, sin alterar el historial, y de que no hay deshacer para esa eliminación.
- La confirmación toma los valores actuales del store al abrir, no una copia antigua de cuando se dibujó el formulario. Si cambian antes de confirmar, muestra los nuevos y requiere revisar de nuevo antes de eliminar.
- No se permite quitar la última serie del ejercicio ni la serie cuyo cronómetro está sin aplicar. Se mantienen las guardas del dominio y se explica el bloqueo en la interfaz.
- «Eliminar ejercicio» detalla nombre, total de series, completadas y pendientes, con «Conservar ejercicio» sin escritura y foco de vuelta al desplegable. Se bloquea quitar el último ejercicio o el que tiene un cronómetro sin aplicar.
- La confirmación desplaza al centro el control enfocado para que la barra de finalizar no lo tape en móvil; no usa animación obligatoria.

## Conservación

No se cambia el formato de Live, rutinas, sesiones, carga, tiempos, repeticiones o respaldos. No hay migración ni reescritura del historial. Abrir/cerrar la confirmación solo modifica el DOM temporal. La eliminación explícita sigue utilizando los métodos existentes, con comprobación de permisos, revisión y validación. No se crean guardados automáticos en el historial ni se marcan series realizadas.

El panel de confirmación no es una nueva copia de seguridad ni un deshacer. Tras confirmar, solo podría recuperarse una copia previa disponible; no se promete que exista. Ante fallos de persistencia se mantiene el comportamiento de recuperación y avisos ya documentado. Conservar cambios del campo al salir de él es independiente de abrir o cancelar el panel: las pruebas separan ambos eventos.

## Validación y límites

[Pruebas y capturas](live-removal/VALIDATION.md). Se amplía la huella del paquete de revisión con el componente nuevo; no se aprueba ninguna de las 140 áreas profesionales pendientes.

La revisión visual/automatizada usa otro origen local con datos sintéticos. No se accede a producción ni al origen de la prueba guiada pendiente. No se publican observaciones personales ni se considera probado el recorrido humano sin ayuda. Sin VoiceOver, pruebas físicas nuevas, servicios, dependencias o publicación. Siguen pendientes revisión profesional, observación consentida completa y los gates comerciales del roadmap.

## Evolución posterior

[MR3.16](LIVE-REMOVAL-UNDO.md) añade recuperación de la última eliminación antes de otro guardado o recarga, con comprobación de sesión/revisión. El alcance y los resultados anteriores de MR3.15 se conservan como evidencia histórica.
