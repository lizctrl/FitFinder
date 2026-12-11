# MR3.17 · Corregir el reloj antes de guardar una sesión

11 de diciembre de 2026 · base local `d33d5a7` · sin publicar.

## Problema comprobado

Live admite un reloj activo mayor que el límite de cinco horas del registro final. Al olvidar pausar o recuperar una sesión mucho después, podía conservar las series pero rechazar el guardado por duración, sin ofrecer una corrección del reloj dentro del cierre. La edición del tiempo de una sesión ya guardada no resolvía ese caso, porque el registro todavía no existía.

Se añade «Corregir tiempo de entrenamiento» en la revisión previa al guardado. Se abre automáticamente cuando el reloj supera cinco horas. No se recorta el reloj automáticamente ni se aumenta el límite del formato.

## Recorrido

1. Abre «Revisar y finalizar» y consulta el tiempo activo.
2. Si sigue en marcha, pulsa «Pausar para corregir el tiempo». En una sesión pausada o interrumpida puedes corregir sin reanudar.
3. Introduce minutos y segundos y pulsa «Aplicar tiempo corregido». Aplicar modifica solo el reloj de la sesión activa; todavía no crea historial.
4. Revisa las series que se incluirán y pulsa la confirmación de guardado existente.

«Conservar tiempo actual» o Escape descartan esa edición del formulario, cierran el desplegable y devuelven el foco sin escritura. Si hay cifras sin aplicar, la confirmación final pide aplicarlas o conservar el tiempo actual. Esas cifras son un borrador de la vista: no viajan en el respaldo ni se prometen conservadas al salir de la revisión o recargar.

Los campos admiten minutos enteros de 0 a 300 y segundos adicionales de 0 a 59, con un total máximo de 18.000 segundos. Por ejemplo, 300 minutos y 1 segundo se rechazan. Los errores marcan y enfocan el campo; los campos y mensajes tienen etiquetas y descripciones accesibles.

## Qué conserva

La acción requiere sesión pausada/interrumpida y ningún cronómetro de serie sin aplicar. Actualiza `elapsedMs` mediante la mutación validada, permisos, revisión y control de frescura existentes. No modifica inicio, fecha civil, reloj de descanso, ejercicios, IDs, completados, cargas, notas, tipos, esfuerzo o modalidades. Los segundos de las planchas continúan separados del tiempo total de entrenamiento.

Se conserva el modelo existente al finalizar: `durationSeconds` contiene los segundos exactos y `minutes` se redondea con mínimo de un minuto y máximo de 300. Por eso 15 min 30 s produce 930 segundos y 16 minutos en los resúmenes basados en minutos. Esta regla ya existía; no se recalcula la historia anterior.

Aplicar es un cambio nuevo y cierra una posible recuperación de última eliminación según MR3.16. Cancelar la corrección no consume esa recuperación. El reloj no avanza mientras permanece pausado; reanudar después vuelve a sumar tiempo según el comportamiento existente.

## Recuperación, límites y datos

No hay esquema nuevo ni migración. Rutinas, historial y archivos antiguos mantienen su formato. Si hay conflicto o no se tiene edición activa se rechaza la corrección; ante cuota, se conserva la corrección completa en memoria con el aviso de respaldo existente, sin anunciar persistencia garantizada.

Un entrenamiento que realmente haya durado más de cinco horas sigue fuera del límite actual: se explica que debe conservarse el respaldo de la sesión activa y no reducir un tiempo real para hacerlo caber. Esta herramienta corrige un reloj equivocado, no prescribe duración ni resuelve el formato de actividades largas reales.

Si se usa una versión offline anterior, sus protecciones de actualización siguen vigentes. No se fuerza la actualización durante una sesión; conservar el respaldo activo antes de cambiar de versión permite usar el flujo de restauración existente cuando corresponda.

## Evidencia y siguientes gates

[Pruebas y capturas reales](duration-correction/VALIDATION.md). Se prueba una sesión de seis horas de reloj con datos sintéticos, límites, cancelación, recarga, funcionamiento offline, cuotas, conflictos y separación de cronómetros. La ficha de revisión humana incluye ahora el componente en su huella; no se aprueban las 140 áreas profesionales pendientes.

La prueba guiada queda pendiente por instrucción de la usuaria. No se retoma, no se visita su origen y no se incorporan observaciones personales ni métricas de activación. Revisión profesional, observación consentida y pruebas físicas omitidas continúan pendientes. Sin VoiceOver, llamadas de IA real, servicios, dependencias nuevas, push o publicación.
