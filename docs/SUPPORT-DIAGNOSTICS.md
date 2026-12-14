# MR-S5 — Diagnóstico técnico sin copiar entrenamientos

14 de diciembre de 2026. Implementado y validado localmente; no publicado.

## Prioridad y problema

El gate de beta y S7 piden investigar incidencias con datos mínimos y reproducción sintética. La aplicación permitía descargar originales privados para recuperación, pero no ofrecía un informe técnico separado. Pedir esos originales por defecto expondría nombres, notas e historial innecesariamente. Esta etapa añade una herramienta local de diagnóstico; no crea soporte operado ni autoriza invitar participantes.

## Cómo usarlo

1. Abre **Datos y respaldo** → **Ayuda para resolver un problema**.
2. Pulsa **Preparar informe técnico**. Se abre una revisión, sin descargar ni enviar.
3. Revisa el contenido. **Cerrar sin descargar** o Escape conserva todo y devuelve el foco al control.
4. Si quieres conservarlo, pulsa **Descargar informe revisado**. Comprueba que el navegador haya guardado `fitfinder-informe-tecnico.json`.
5. Antes de compartirlo por un canal de confianza, revísalo. No adjuntes respaldos u originales privados por defecto. Aún no se acredita un canal de soporte operativo.

El JSON no es un respaldo y el importador normal no lo acepta como uno. No recupera, corrige, sincroniza ni borra entrenamientos. Prepararlo o descargarlo no exige obtener la edición.

## Contenido exacto y límites

| Campo | Qué significa | Qué no demuestra |
| --- | --- | --- |
| format/version | Contrato técnico `fitfinder-technical-report`, v1 | No es versión de datos de entrenamiento |
| startupAsset | Nombre permitido `index-….js` del módulo de arranque; null si no se reconoce | No es commit, prueba de despliegue ni versión efectiva de recursos offline |
| editing | checking, editing, readonly, waiting, unavailable o unknown | No es identidad, cuenta o permiso Cloud |
| capabilities | Contexto seguro y presencia de Web Locks / Service Worker, booleanos o null | No garantiza adquisición del lock, instalación offline o alarmas |
| collections | Para favoritos, rutinas y training: readable y pendingSave | Son estados del store de esta visita, no lectura nueva del disco ni comprobación de integridad completa |
| live | Ambos valores null de forma explícita | Live no se abre para diagnosticar; no significa vacío, legible o guardado |

`true`/`false` son estados observados; `null` significa no comprobado. `pendingSave: false` no garantiza que no se pierdan datos al borrar el navegador, cerrar formularios sin confirmar o usar otra versión. El informe captura al preparar; volver a abrir actualiza. Descargar conserva exactamente lo revisado, aunque después cambie la visita.

Lista permitida construida campo a campo: no serializa stores ni errores. Excluye nombres, ejercicios, conteos de actividad, fechas personales, notas, cargas, preferencias, precaución, búsquedas, tokens, URLs/origen/hash/query, user agent, identificadores del dispositivo y contenido de almacenamiento. No se lee localStorage directamente ni se escribe para comprobar compatibilidad; no hay fetch, analítica, correo, subida o ticket automático. Los estados técnicos aún pueden revelar condiciones del entorno: revisar antes de compartir. No equivale a anonimización universal de cualquier archivo que el usuario modifique.

Módulo cargado bajo demanda e incluido explícitamente en el paquete offline optativo. Reutiliza botones, espaciados y colores existentes, sin nuevas dependencias ni CSS. Cabeceras, contratos de datos y proveedor IA sin cambios. Origen personal 5211 y prueba guiada pendientes intactos.

## Operación pendiente y criterios para beta

Esta herramienta cubre la preparación local mínima, no cierra S7. Falta designar una persona responsable, canal atendido, proceso de acceso/retención de adjuntos y tiempos de respuesta antes de invitar participantes. Ante pérdida, corrupción o exposición: detener expansión, conservar la visita y archivos previos, documentar pasos sin datos personales, reproducir con ejemplos sintéticos y decidir recuperación/rollback antes de modificar originales. No pedir que se borre o recargue una visita con cambios pendientes para “arreglarla”. Una copia técnica de originales solo se considerará de forma excepcional, revisada por su propietario y mediante canal autorizado.

Aceptación local: revisión antes de descarga, contenido permitido verificable, archivo idéntico a lo revisado, cancelar sin cambios, reintento ante módulo/descarga fallidos, consulta sin tomar edición, JSON ilegible sin filtración y uso offline/teclado/320 px/alto contraste. Evidencia y límites en [validación](support-diagnostics/VALIDATION.md).

## Archivos

Código: `src/components/backup-panel.ts`, `src/components/support-diagnostics.ts`, `src/services/support-diagnostics.ts`. Empaquetado/revisión: `scripts/build-offline.mjs`, `scripts/build-review-kit.mjs`, manifiesto e índice del review kit. Pruebas: `tests/support-diagnostics.test.mjs`, fixture de `tests/offline.test.mjs`, `e2e/support-diagnostics.spec.ts`. Seguimiento en roadmap, preparación comercial, seguridad y plan de beta. Sin publicar; aprobaciones humanas/profesionales y prueba guiada siguen pendientes.
