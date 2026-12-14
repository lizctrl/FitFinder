# MR3.20 — Propuestas coherentes con los criterios actuales

14 de diciembre de 2026. Corrección local; sin publicación.

## Problema y resultado

En Mi espacio → Diseña un entrenamiento, el guardado comprobaba precaución y material, pero no que el nivel, minutos, días, objetivo, enfoque y búsqueda siguieran siendo los usados al preparar la propuesta. También podía mostrar una respuesta demorada después de cambiar esos criterios. Esto confundía el vínculo entre perfil y plan antes de empezar a entrenar.

Ahora se captura el contexto al pulsar Preparar: búsqueda, selección de motor local/remoto y perfil confirmado completo. Se usa la misma copia del perfil al generar. La respuesta solo se presenta si el contexto sigue coincidiendo y el guardado repite la comprobación antes de cualquier escritura.

## Recorrido

1. Prepara una propuesta local como antes; no registra actividad ni arranca Live.
2. Si cambias la búsqueda, el modo local/remoto o guardas otro perfil, la propuesta anterior no puede confirmarse con esos criterios diferentes.
3. Al intentar guardarla, el aviso explica el motivo y recibe el foco. Los valores editados de la propuesta siguen visibles; tus planes existentes no cambian.
4. Pulsa Preparar entrenamiento para reemplazar ese borrador explícitamente con una propuesta de los criterios actuales. Revisa y confirma para guardar.
5. Cambiar nombre, series, repeticiones/segundos, descansos, alternativas o días de la propia propuesta conserva su recorrido habitual si el contexto sigue vigente. Las validaciones existentes siguen aplicándose.

Si una respuesta llega mientras la búsqueda o el perfil ya son distintos, se descarta sin mostrar una propuesta de criterios anteriores. El botón se habilita al concluir y permite preparar de nuevo. Iniciar otra preparación limpia la referencia de la propuesta anterior, de modo que un fallo no deja un plan viejo como resultado nuevo.

## Criterios y conservación

- Compara el perfil guardado en el store de esta visita, no campos de perfil sin confirmar. Si los criterios vuelven exactamente al valor original, el contexto coincide; no se registra un historial de cambios.
- No incorpora sesiones, notas, cargas, estadísticas ni credenciales a la comparación. Registrar/corregir actividad no cambia por sí mismo esos criterios. El token temporal no es un criterio fitness.
- La captura vive en memoria y no se añade a respaldos, informe técnico, logs, API ni esquema persistido. El envío remoto ya existente conserva su contrato.
- El rechazo no muta favoritos, planes, historial o Live; no adapta planes guardados automáticamente ni reescribe datos anteriores. No obliga a completar un perfil.
- Sin dependencia, CSS, migración, nueva API o servicio externo. Funciona con el motor local y la descarga offline existente.

La comparación no certifica que una propuesta sea adecuada profesionalmente ni detecta cambios de otra versión que no haya actualizado el store; se mantienen las guardas de propiedad/revisión al persistir. No añade cancelación del proveedor ni puede revertir una solicitud remota ya enviada. Esta etapa no habilita IA pagada, beta pública o cuentas. Prueba guiada y revisión profesional siguen pendientes.

## Evidencia y archivos

[Pruebas y capturas reales](proposal-context/VALIDATION.md). Cambio acotado en `src/components/training-hub.ts`, recorridos en `e2e/proposal-context.spec.ts`. Seguimiento en MASTER-ROADMAP, MARKET-READINESS y AI-ARCHITECTURE; review kit regenerado con el componente actual, sin aprobaciones humanas.
