# Arquitectura de inteligencia de FitFinder

Estado auditado: 10 de diciembre de 2026. La inteligencia actual combina reglas locales y una pasarela remota opcional. **No existe un entrenador autónomo desplegado con herramientas de escritura.** Nombres de módulos como «agents» no implican agentes de IA ejecutándose en producción.

## Implementado y comprobable

| Capacidad | Implementación | Límite |
| --- | --- | --- |
| Buscador guiado | `src/assistant/orchestrator.ts`: normalización y filtros del catálogo | Reglas deterministas, no comprensión general ni embeddings. |
| Propuesta local | `src/assistant/workout-agents.ts`, `hybrid.ts` | Selección/prescripción acotada al catálogo y preferencias; no programa profesional validado. |
| Propuesta remota opcional | `POST /api/workout` → `server/workout.mjs` → proveedor compatible Chat Completions/JSON Schema | Desactivada si faltan variables; la presencia del endpoint no demuestra configuración ni llamada real. |
| Revisión/guardado | `src/components/training-hub.ts` y acciones locales | Usuario revisa/edita y confirma; proveedor devuelve propuesta, nunca ejecuta código ni escribe localStorage. |
| Progress y Body | `src/assistant/progress-analytics.ts`, `body-analytics.ts` | Cálculo sobre registros reales; distribución por grupo principal, sin biometría ni recuperación fisiológica medida. |

Flujo actual: consulta + preferencias → bloqueo de precaución → motor local o envío opcional → validación servidor y cliente → vista editable → confirmación → rutina local. Fallo remoto recupera motor local y comunica origen. No envía historial/cargas/notas al proveedor. No confundir consentimiento local de perfil con consentimiento independiente de envío remoto.

## Fronteras y controles

- Catálogo compartido de IDs, equipo y dificultad; servidor lee la matriz JSON del `.ts`, sin `eval`. Cambiar ese formato requiere migrar lector y pruebas.
- Servidor guarda clave privada y comprueba token de acceso compartido/origen. Consulta máximo 300 caracteres, solicitud 8 KB; 1–6 ejercicios únicos, 1–6 series, 1–30 repeticiones, pausas 0–300 s; presupuesto de tiempo estimado. El schema no sustituye validación semántica posterior.
- Instrucciones de usuario se tratan como datos en mensaje JSON. Se validan IDs y campos antes de renderizar y guardar. Esto reduce superficie de prompt injection; no demuestra inmunidad universal.
- Cliente timeout 20 s, servidor 15 s, máximo 1200 tokens de salida solicitados. Logs operativos sin consulta por diseño. No guardar claves en variables `VITE_`, capturas o backups.
- Bloqueo de términos de lesión/dolor/embarazo y marca de precaución: salvaguarda limitada. No detecta toda contraindicación ni representa revisión médica o profesional fitness.

## Lo que falta antes de AI Coach comercial

| Prioridad | Entrega | Dependencia y aceptación |
| --- | --- | --- |
| P0 | Veracidad de posicionamiento | Llamar «motor local» a reglas; identificar origen en cada propuesta. Catálogo y programas revisados profesionalmente antes de prometer personalización segura. |
| P0 | Mantener proveedor privado/desactivado | Sin cuenta, presupuesto y proveedor autorizados no activar. Pruebas controladas del contrato no equivalen a evaluación de calidad con modelo real. |
| P1 | Cuenta/propiedad, cuotas distribuidas y presupuesto | Backend Cloud operativo; identidad verificada por servidor, autorización por recurso, límite diario y corte de gasto, no token compartido público. |
| P1 | Evaluación offline de calidad | Casos versionados de equipo, tiempo, nivel, contenido peligroso, ambigüedad y adversariales; revisión humana fitness. Comparar baseline local vs modelo sin datos privados reales. |
| P2 | Herramientas ejecutables acotadas | Registro de capacidades: `readSchedule`, `previewWorkout`, `proposeSubstitution`; escritura solo tras confirmación específica, versionado esperado e idempotency key. |
| P2 | Trazabilidad y privacidad | Minimización por herramienta, política de retención del proveedor, exportación/borrado si hay cuenta, reporte sin notas sensibles. |
| P3 | Adaptación longitudinal | Historial consentido y cálculos fiables; validación profesional y experimento de utilidad. Nunca inferir diagnóstico, lesión o recuperación como hecho. |

## Contrato futuro de herramientas

El modelo propone una intención estructurada; un ejecutor propio valida identidad, propiedad, versión del recurso, límites y permisos. Primero genera un diff legible (sesión/rutina afectada, cambios, motivo, riesgos y alternativa); el usuario confirma el diff concreto. El servidor ejecuta una operación idempotente, devuelve resultado verificable y registra un evento mínimo. Las operaciones destructivas o de salud no se delegan libremente al modelo.

La memoria conversacional no será la fuente de verdad: registros de entrenamiento y catálogo versionado lo son. Una carga recomendada debe mostrar evidencia y permitir ajuste; no incrementar cargas automáticamente ni transformar notas en prescripción. Operaciones sin red permanecen locales y no se anuncian como sincronizadas hasta confirmación del servidor.

## Validación y límites de esta auditoría

Inspección de `hybrid.ts`, `orchestrator.ts`, `server/workout.mjs`, `api/workout.mjs`, `.env.example`, `vercel.json` y UI de perfil/propuestas. Existen `tests/gateway.test.mjs` y pruebas del motor local; la ejecución y totales de esta etapa se registran en Market Readiness por el coordinador. No se leyeron secretos, no se contrató proveedor, no se generaron llamadas de pago y no se verificó un modelo remoto real.

No usar métricas inventadas de precisión. Medir: porcentaje de propuestas válidas, ajustadas al equipo/tiempo, rechazo de casos sensibles, aceptación tras revisión, cambios manuales y errores/costo por propuesta; valores actuales **no medidos**. La retención o mejora de salud no se infiere de estas métricas.

[Configuración operativa existente](IA-CONFIGURACION.md) conserva variables y pasos; [Seguridad y privacidad](SECURITY-PRIVACY.md) concentra riesgos. Sus secciones históricas previas a Offline Ready/Respaldo integral no son la fuente de verdad del estado comercial actual.


### MR-P1 — Carga del buscador guiado (local)

[Asistente bajo demanda](ASSISTANT-ON-DEMAND.md): la interfaz local se inicializa al abrir su pantalla y está incluida en la descarga offline preparada. No añade modelos, permisos de escritura ni proveedores. Conserva historia opcional y filtros; sin publicar.


### MR-S4 — Respuesta del proveedor acotada (14 de diciembre de 2026, local)

[Límite durante lectura y evidencia](PROVIDER-RESPONSE-BOUNDS.md): máximo 64 KiB reales para el JSON completo, plazo compartido de 15 s, cancelación sin esperar a un productor bloqueado y rechazo de UTF-8 inválido. Fallo genérico sin propuesta parcial; motor local existente conserva revisión antes de guardar. Sin activar IA, cambiar datos, contratar servicios ni publicar. No cierra autenticación individual, cuotas distribuidas, presupuesto o revisión profesional. Prueba guiada y gates humanos pendientes.


### MR3.20 — Contexto vigente al preparar y guardar propuestas (local, 14 de diciembre de 2026)

[Coherencia entre búsqueda, perfil y plan](PROPOSAL-CONTEXT.md): captura criterios al preparar, descarta respuestas demoradas con contexto distinto y vuelve a comprobar antes de guardar. Bloqueo comprensible con foco, borrador conservado y preparación explícita nueva; ajustes propios del plan siguen disponibles. No reescribe planes/historial ni añade persistencia o servicio; funciona offline preparado. Prueba guiada, validación profesional y gates humanos pendientes; sin publicar.


### MR3.21 — Cancelación explícita de preparación (local, 14 de diciembre de 2026)

[Salir de una preparación pendiente](PREPARATION-CANCELLATION.md): control visible durante carga/solicitud, aborto de mejor esfuerzo sin fallback por cancelación y descarte de continuaciones antiguas antes/después de otro intento. Foco y aviso visibles, búsqueda conservada, planes/historial/Live intactos; plazo/fallback ordinario y contexto MR3.20 mantenidos. No garantiza cancelar cómputo remoto o facturación. Sin formatos nuevos, proveedor real o publicación; prueba guiada y gates humanos pendientes.


### MR3.22 — Recuperar el último cambio de ejercicios de una propuesta (local, 14 de diciembre de 2026)

[Revisión reversible antes de guardar](PROPOSAL-UNDO.md): quitar/sustituir con deshacer de un paso, valores y orden conservados; nombre y días posteriores no se restauran. Otro ajuste de ejercicios, preparación/cancelación o guardado cierra la copia temporal; criterios obsoletos se rechazan. Estado vacío explicado y guardado vacío bloqueado. Módulo bajo demanda incluido offline, sin persistencia nueva, dependencias o publicación. Prueba guiada y gates humanos/profesionales pendientes.
