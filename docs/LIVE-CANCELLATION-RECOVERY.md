# MR3.19 — Recuperar un entrenamiento cancelado

Estado: implementación local, sin publicar. Fecha: 2026-12-11.

## Problema y prioridad

Cancelar conservaba la sesión en almacenamiento, pero la pantalla solo ofrecía preparar otra. Esto podía hacer perder series ya realizadas sin un camino visible para recuperarlas. Se prioriza cerrar esa salida del circuito principal, manteniendo pendiente la prueba guiada y sin abrir funcionalidades comerciales nuevas.

## Comportamiento

- «Cancelar entrenamiento» muestra nombre, número de series completadas y pendientes y explica que ninguna se añadirá al historial.
- «Conservar entrenamiento» o Escape cierran la revisión sin cambiar la sesión. Si sus valores cambian mientras se revisa, confirmar exige revisar otra vez.
- Si hay cronómetro de serie pendiente, la cancelación queda bloqueada en interfaz y dominio hasta aplicar o descartar el tiempo. Evita perder una medición aún no aplicada.
- Tras cancelar, «Recuperar entrenamiento cancelado» está disponible también después de recargar.
- Si ya había comenzado, recupera en pausa con tiempo activo acumulado, fecha, inicio, ID, ejercicios y series originales. Si nunca había comenzado, vuelve a preparada. Nunca inicia el reloj automáticamente.
- No guarda historial al recuperar. El usuario puede continuar o revisar/finalizar y confirmar el guardado. Se reutiliza el guardado idempotente existente para evitar duplicados.

## Integridad y límites

No hay migraciones, cambios de esquema ni borrado de datos existentes. Utiliza la misma copia local cancelada que ya existía; no modifica entrenamientos archivados, planes, favoritos o preferencias. La recuperación exige datos legibles, edición autorizada y coincidencia con la revisión persistida. Conflictos o lectoras no modifican disco ni memoria. Si falla la escritura por cuota, el cambio queda solo en memoria, se conserva la copia anterior en disco y se avisa para respaldar antes de cerrar.

Solo se conserva la última sesión local: preparar, repetir o importar otra puede reemplazar la cancelada. No es una papelera ni un archivo de sesiones canceladas. El descanso se descarta al cancelar, igual que antes; no se restaura. No revive mediciones que versiones anteriores ya descartaron. Una sesión completada no se puede recuperar con este control: se consulta y corrige en Mi espacio.

La prueba guiada con la usuaria, la revisión profesional del contenido y la validación física continúan pendientes. No se utilizó VoiceOver, ni se publicó o contrató servicio alguno.

[Validación y capturas](live-cancellation/VALIDATION.md).


### Continuidad por archivo — MR2.2 (local)

[Portabilidad de la sesión cancelada](CANCELLED-SESSION-PORTABILITY.md) permite descargarla antes de preparar otra y restaurarla conservando su estado. No se integra automáticamente en el respaldo integral ni crea archivo de cancelaciones. Sin publicar.
