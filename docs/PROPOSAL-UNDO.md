# MR3.22 — Deshacer cambios de ejercicios en una propuesta

14 de diciembre de 2026. Entrega local, sin publicar.

## Problema y recorrido

Antes de guardar un plan, Quitar eliminaba el ejercicio de la propuesta y Sustituir reiniciaba su modalidad/valores sin permitir recuperar el estado anterior. Rehacer una propuesta completa podía perder ajustes hechos durante la revisión. Esta etapa permite recuperar el último cambio de ejercicios sin modificar un plan guardado.

1. En Mi espacio → Diseña un entrenamiento, prepara una propuesta.
2. Ajusta series, repeticiones o segundos, descanso y conteo por lado como antes.
3. Al **quitar o sustituir** un ejercicio, aparece **Deshacer último cambio de ejercicios**, con el motivo y el alcance. Recibe el foco y queda visible.
4. Deshacer recupera la lista inmediatamente anterior a esa operación: orden, ejercicio y sus valores. El foco vuelve al ejercicio restaurado. El nombre y los días que hayas editado después se conservan: no se restauran esos campos.
5. Revisa y confirma para guardar el plan. Quitar, sustituir y deshacer por sí mismos no guardan ni registran actividad.

Si quitas todos los ejercicios, el resumen lo explica y señala que no se puede guardar un plan vacío. Puedes deshacer la última eliminación o preparar otra propuesta. Por ejemplo, tras quitar A, B y C, deshacer recupera solo C; no es un historial de tres pasos.

## Vigencia y conservación

- Mantiene **un solo paso**, sin temporizador ni papelera. Otro quitar/sustituir pasa a ser el último cambio recuperable.
- Ajustar números, cambiar conteo por lado o reordenar ejercicios retira la recuperación anterior para no sobrescribir ajustes posteriores. Cambiar únicamente nombre o días del borrador no la retira.
- Comprueba que la lista de ejercicios y el contexto MR3.20 sigan coincidiendo antes de restaurar. Si cambiaron los criterios (búsqueda, modo o perfil confirmado), rechaza y explica, sin restaurar ni guardar datos.
- Preparar otra propuesta, cancelar su preparación o guardar con éxito elimina la copia temporal. Al cerrar/recargar el navegador tampoco se conserva. No se incluye en respaldos o informes técnicos.
- Una restauración se hace sobre una copia de los ejercicios, sin cambiar perfil, planes existentes, historial, favoritos o Live. Las validaciones de guardado y exclusión entre pestañas siguen vigentes.

El módulo se carga junto con la preparación bajo demanda, no al iniciar el catálogo. Está incluido en la descarga offline optativa. Si no carga, no se presenta una preparación parcial: el usuario recibe un error y puede reintentar. MR3.21 sigue permitiendo cancelar durante esa carga, sin ejecutar una solicitud del intento cancelado.

## Límites

No modifica rutinas ya guardadas ni añade un deshacer permanente de datos. No recupera cambios anteriores al último paso o formularios cerrados/recargados, ni convierte registros antiguos entre segundos/repeticiones. Restaurar un borrador no certifica la adecuación de la prescripción; se mantiene la revisión del usuario y sigue pendiente la profesional. No añade cuenta, proveedor, costo externo, dependencia, CSS o formato persistente.

La prueba guiada permanece pendiente y el origen personal 5211 no se utiliza en QA. Sin publicación ni aprobación automática de gates comerciales/humanos.

## Evidencia y archivos

[Validación y capturas reales](proposal-undo/VALIDATION.md).

Código: `src/components/proposal-undo.ts`, `src/components/training-hub.ts`. Empaquetado y revisión: `scripts/build-offline.mjs`, `scripts/build-review-kit.mjs` y review kit regenerado. Pruebas: `e2e/proposal-undo.spec.ts`, expectativa de foco actualizada en `e2e/flows.spec.ts`, fixture de manifest en `tests/offline.test.mjs`. Seguimiento en roadmap, preparación comercial y arquitectura de IA. No se cambian stores, esquemas, cálculos de progreso, catálogo o API.
