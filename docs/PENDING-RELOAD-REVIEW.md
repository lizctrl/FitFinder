# MR2.10 — Revisar pendientes antes de recargar desde Edición

Fecha: 2026-12-14. Etapa local sin publicación.

## Necesidad y comportamiento

«Edición entre pestañas → Cargar datos actuales» ya explicaba que recargar descarta campos y memoria. Sin embargo, una vez pulsado el control, dependía del aviso nativo de salida, que algunos navegadores omiten. Ahora comparte el indicador vigente de guardados pendientes de favoritos, rutinas, perfil/historial y Live.

Cuando hay pendientes, «Confirmar recarga» no recarga: abre una revisión dentro del diálogo y lleva el foco a su título. Permite conservar la visita, ir a Datos y respaldo, abrir Live para proteger su copia independiente, o pulsar explícitamente «Descartar pendientes y recargar». Este último conserva la posibilidad deliberada de abandonar un borrador obsoleto que no puede guardarse por conflicto.

Conservar oculta la revisión y devuelve foco al control de recarga. Escape o Cerrar mantienen todos los datos en memoria. Los enlaces cierran el diálogo y navegan al destino. Al cerrar se reinicia la revisión para la próxima apertura. Sin guardados pendientes, la recarga habitual funciona como antes. El aviso nativo sigue instalado: el navegador puede pedir además su confirmación después del descarte explícito.

## Alcance y conservación

No se escribe, borra ni exporta al mostrar la revisión. Solo una recarga efectivamente aceptada puede perder cambios no persistidos. No se desactiva la protección nativa ni se intenta omitir su diálogo.

El indicador cubre escrituras fallidas aceptadas en memoria, no formularios sin confirmar. Los textos existentes siguen advirtiendo sobre esos campos. Descargar un respaldo no borra el indicador. La revisión no decide qué versión es correcta ni fusiona datos entre pestañas. No se modifican esquemas, transacciones, importaciones, relojes ni historial.

Se conserva la carga diferida del diálogo; no se añaden CSS, servicios o dependencias. Prueba guiada y revisión profesional/física pendientes. Ningún dato personal ni origen 5211 utilizado. Sin publicación o VoiceOver.

[Pruebas y capturas](pending-reload-review/VALIDATION.md).
