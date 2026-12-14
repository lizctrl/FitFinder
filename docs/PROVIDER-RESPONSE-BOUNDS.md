# MR-S4 — Lectura acotada del proveedor opcional

14 de diciembre de 2026. Implementado localmente, sin publicación.

La auditoría detectó que la pasarela acumulaba toda la respuesta antes de comprobar su tamaño y contaba caracteres UTF-16. Un proveedor que omitiera o falseara Content-Length podía superar el límite previsto. Esta etapa refuerza la frontera de red existente; no activa AI Coach ni configura proveedores.

## Comportamiento y aceptación

- Lee el cuerpo por fragmentos y suma `Uint8Array.byteLength`. Máximo 65.536 bytes para el JSON completo del proveedor, no solo el texto de la propuesta. Exactamente ese tamaño se admite si el resto del contrato es válido.
- Una cabecera que declara un tamaño superior provoca rechazo antes de leer. Ausencia, valor inválido o inferior no evitan el límite durante lectura.
- El mismo plazo de 15 segundos cubre fetch y lectura. Una lectura bloqueada se interrumpe aunque el transporte de prueba ignore AbortSignal.
- Sobrepasar el límite, abortar, fallar la lectura o recibir UTF-8 inválido descarta el contenido. Se intenta cancelar sin esperar indefinidamente al productor y se libera el lector.
- La pasarela mantiene el error genérico 502, libera la plaza concurrente y conserva validaciones semánticas, catálogo, autenticación y logs sin consultas. Mi espacio mantiene su alternativa local y exige confirmación para guardar.

## Conservación y alcance

No hay cambios de esquemas, localStorage, respaldos, preferencias, dependencia o interfaz. No se accede al origen personal 5211. Pruebas con transportes sintéticos y contextos nuevos; ninguna llamada real al proveedor, credencial real, costo externo, push o despliegue. La prueba guiada permanece pendiente.

No es un límite absoluto de memoria del proceso: el transporte puede entregar un fragmento ya asignado y el decodificador necesita memoria. La cancelación es un intento y no garantiza detener cómputo facturado por un proveedor. No resuelve token compartido, cuotas por proceso, presupuesto, retención remota ni revisión de seguridad independiente. Los errores HTTP del proveedor siguen la ruta de rechazo existente; no se añade una política de reintentos.

## Evidencia

[Resultados y capturas reales](provider-response-bounds/VALIDATION.md). Código: `server/provider-response.mjs`, integración en `server/workout.mjs`; pruebas dedicadas del lector, pasarela y recuperación local en navegador. La captura del buscador guiado acredita una regresión visual local; la recuperación de Mi espacio utiliza una respuesta 502 interceptada, no un modelo real. Gates humanos y revisión profesional sin aprobar.

Siguiente prioridad: mantener el cierre de los controles G0 pendientes conforme al roadmap; observación guiada y validación profesional siguen requiriendo personas. Esta etapa no habilita lanzamiento comercial.

## Archivos de la etapa

- Servidor: `server/provider-response.mjs`, `server/workout.mjs`.
- Pruebas: `tests/provider-response.test.mjs`, `tests/gateway.test.mjs`, `e2e/provider-response-bounds.spec.ts`.
- Seguimiento: `MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `SECURITY-PRIVACY.md`, `AI-ARCHITECTURE.md` y este informe.
- Evidencia: `provider-response-bounds/VALIDATION.md` y tres capturas JPEG reales.
