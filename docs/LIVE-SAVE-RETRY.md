# MR2.4 — Reintentar el guardado de Live

Fecha: 2026-12-11. Desarrollo local, sin publicar.

## Problema y prioridad

Cuando una escritura de Live fallaba, la sesión continuaba en memoria y mostraba advertencia, pero no tenía un reintento directo. El usuario debía volver a editar algo para intentar persistirla. Esta etapa consolida integridad local y distingue cambios conservados en la visita de cambios guardados, sin ampliar el producto comercial.

## Comportamiento

- Tras fallar una escritura, aparece «Reintentar guardado de sesión» junto a una explicación de qué sigue solo en esta pestaña.
- El aviso aparece también mientras se edita, sin destruir el campo ni quitarle el foco.
- Reintentar comprueba propiedad de edición y revisión guardada antes de escribir la sesión en memoria. No cambia series, cargas, notas, fecha, estado ni marcas del reloj; solo avanza la revisión de persistencia.
- Si funciona, desaparece el aviso y el foco pasa al mensaje de confirmación. Si falla, la copia permanece en memoria y el control sigue disponible.
- Un reintento fallido conserva el deshacer de la última eliminación/sustitución; uno guardado con éxito cierra esa recuperación temporal.
- Funciona para preparación, entrenamiento y cancelación pendientes. También permite persistir el cierre de Live cuando el registro de historial ya se guardó: reintentar no llama a archivar ni crea otro registro.
- Una advertencia idéntica se muestra una sola vez, en vez de repetirse en el mensaje de resultado.

## Integridad y límites

El indicador es de esta visita y se activa por el resultado real de la escritura; no se añade al JSON ni se cambia el esquema Live v1. No se migran datos, no se solicita espacio extra ni se eliminan originales. Se conserva la copia en disco cuando falla la escritura. No se ejecutan reintentos automáticos ni se fuerza el traspaso de edición.

Si otra pestaña cambió o borró la sesión, o se perdió la propiedad de edición, se rechaza el reintento y se conserva el borrador. No se fusionan conflictos. La exportación existente de la sesión permite conservar valores de esta visita cuando está disponible; los datos archivados se respaldan desde la copia integral.

El aviso no sobrevive una recarga que pierda cambios solo en memoria: reintentar o descargar antes de cerrar. El navegador puede seguir denegando escrituras por cuota o permisos; esta función no aumenta su capacidad ni garantiza persistencia física. No intercepta de forma garantizada el cierre del navegador, no reemplaza Cloud ni un respaldo externo. Una escritura posterior exitosa de la sesión también resuelve la condición pendiente.

Prueba guiada con la usuaria, revisión profesional y validación física siguen pendientes. Sin VoiceOver, publicación, dependencias nuevas ni servicios externos.

[Validación y capturas](live-save-retry/VALIDATION.md).
