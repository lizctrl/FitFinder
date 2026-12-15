# FitFinder — revisión consolidada de lanzamiento

> **Diez ilustraciones nuevas — local:** [láminas, integración y evidencias](exercise-library/ILLUSTRATIONS-BATCH-01.md).30 fichas ya ilustradas con modelo femenino,2 pilotos masculinos;28 variantes masculinas y210 áreas profesionales pendientes. JS inicial46,448 B y WebP2,484,950 B dentro de límites existentes. Se conserva la carga diferida de22e9b81. Sin publicar ni datos personales; R7 al final.


> **Catálogo bajo demanda — etapa local:** [carga por lotes, compatibilidad, mediciones y evidencias](exercise-library/CATALOG-DEMAND.md). Base publicada y verificada `7a6c1a5`; la optimización posterior permanece sin publicar.30 fichas intactas, instrucciones en3 lotes diferidos; JS inicial48,428→45,789 B gzip, límites conservados. Sin datos personales; R7 al final. Las notas locales anteriores se conservan como historia y no describen el estado de publicación actual.


> **Lote01 local — catálogo20→30:** [diez variantes, fuentes consultadas, integración y límites](exercise-library/BATCH-01.md). IDs anteriores conservados,210 áreas pendientes y nuevas ilustraciones ausentes explícitas; no aprobación profesional. Sin publicación/datos personales; R7 al final. La revisión de la etapa de20 ejercicios permanece como evidencia histórica.

> **Exercise Library Pro / Anatomy2.0 — piloto local:** [alcance, evidencia y fases](EXERCISE-LIBRARY-PRO.md).20 ejercicios preservados, búsqueda por alias/patrón, modelos visuales compartidos y dos ejercicios con ambas ilustraciones.18 variantes masculinas y ampliación150 pendientes; sin acreditación profesional. Preferencia respaldable sin cambiar historia. No publicación/datos personales; R7 sigue al final. La última puerta completa histórica no acredita este candidato: consultar el recibo posterior al commit.

> **PDF negro/lima actualizado localmente:** [muestra, conservación de biseries y 18 pruebas dirigidas](BISERIES.md#pdf-verde-y-negro--actualización-local). Sin publicar ni tocar datos personales; R7 al final. La puerta completa anterior corresponde a `50357ed`, no a este ajuste posterior.

> **Actualización local — biseries y dirección visual deportiva:** [funcionamiento, integridad y límites](BISERIES.md) · [diseño y galería real](DESIGN-SYSTEM.md#dirección-fotográfica-deportiva--15-de-diciembre-de-2026). Sin publicar ni modificar datos personales. Rutinas/Live/PDF conservan valores por ejercicio; historial no almacena agrupación de biserie. Correo y suplencia pendientes; R7 sigue al final. Esta entrega no cierra validaciones humanas de R4/R6/R7 ni promoción real R3.

> **PDF optimizado localmente:** [WebP existentes con fallback PNG y comparación visual/textual](TECHNICAL-RELEASE-GATE.md#optimización-de-imágenes-del-pdf--15-de-diciembre). Caso de tres ejercicios: recursos 4,75 MB→467 KB y PDF 92 KB→77 KB. Ocho pruebas dirigidas y 24 casos de rendimiento aprobados; sin publicación/datos personales, correo/suplencia pendientes y R7 al final.


> **Mediciones locales de Live, Progress/Body y PDF:** [24 casos aprobados, método y resultados](TECHNICAL-RELEASE-GATE.md#rendimiento-de-módulos-diferidos--15-de-diciembre). Fuente 10957af; no app modificada. Hallazgo: primera exportación de tres ejercicios procesa 4,75 MB decodificados para un PDF de 92 KB. Próxima mejora técnica propuesta: imágenes adecuadas para PDF con validación de calidad, sin ampliar presupuestos. Correo/suplencia pendientes y R7 al final.


> **Seguridad local, 15 de diciembre:** [revisión y evidencia](SECURITY-PRIVACY.md#revisión-local-de-seguridad--15-de-diciembre): redirección de proveedor reproducida con transporte local y bloqueada mediante corrección mínima; 17 pruebas específicas de lógica y 12 de navegador aprobadas. Sin activar IA, publicar o tocar datos personales. No pentest independiente; correo/suplencia pendientes, R7 al final.


> **Ensayo técnico local posterior:** [actualización y reversión 817cd52 ↔ d8601dc](TECHNICAL-RELEASE-GATE.md#ensayo-local-entre-versiones-reales--15-de-diciembre): 16 fases aprobadas en Chromium/WebKit, datos sintéticos, sin publicación. Reversión conservó cuatro sesiones; restaurar la copia previa en un contexto vacío recuperó solo sus tres sesiones. No acredita Vercel ni downgrade universal. Correo/suplencia pendientes; prueba guiada al final.


> **Decisión vigente de la propietaria — 15 de diciembre:** no se buscará ni contratará un profesional para revisar las fichas; no hay presupuesto definido. R4 queda **descartada como tarea de contratación, sin revisión profesional realizada**: las 140 áreas siguen sin dictamen acreditado. No presentar contenido, anatomía o propuestas como certificados. La propietaria atenderá el soporte inicial; canal, disponibilidad y suplencia siguen pendientes. Esto no autoriza publicación ni beta. R7 permanece como último paso. Los criterios anteriores de revisión profesional se conservan como referencia, no como encargo activo.


**Corte del 15 de diciembre de 2026, sobre `52ffaf0` (identidad completa en [evidencia](release-readiness/audit-2026-12-15.json)). Sin publicación.** Sustituye el diagnóstico operativo del corte `530c99d`; las evidencias históricas conservan su fecha. [MASTER-ROADMAP](MASTER-ROADMAP.md) gobierna las prioridades, no este informe como otra cola de funcionalidades.

**Dictamen:** el alcance original de exploración, favoritos y rutinas está cubierto. FitFinder es hoy una web de entrenamiento de fuerza en español, con planificación, registro y progreso locales. Tiene más alcance que el encargo original, pero no acredita todavía preparación para beta abierta o venta. Su principal trabajo restante es verificar la entrega real y cerrar contenido/operación/validación humana; no construir otro dashboard.

## Versiones, método y evidencia nueva

| Ámbito | Estado comprobado el 15 de diciembre | Límite |
| --- | --- | --- |
| Repositorio local | HEAD `52ffaf0`, árbol limpio al inicio; 36 commits posteriores al main real | Este informe añade después solo documentación/evidencia; no otro producto |
| GitHub main | API autenticada HTTP 200: `817cd52ef6b9c9e1632e07034a7e0c7918b6c490` | No se hizo push, merge ni cambio remoto |
| GitHub Actions | [48866305167](https://github.com/lizctrl/FitFinder/actions/runs/48866305167), success, mismo SHA `817cd52`, 11 de diciembre | Ese run no valida los 36 commits locales |
| Vercel | Overview autenticado: `GpG9UjsuVVu6mKKf9zMSPs5Qvfeq`, Ready, fuente main `817cd52` | Ningún despliegue creado ni promovido |
| Ajustes Vercel | Consulta nueva: Node 22.x; check GitHub `validate`, Production, menú Blocking | Configurados en el paso R3 anterior; no ciclo real de espera/fallo/éxito probado |
| Producción HTTP | GET anónimo `/` y `/sw.js`: 200; worker105 recursos, 2.572.828 bytes, versión `7f9c9461991e9387` | Sin ejecutar scripts ni tocar datos del navegador |
| Cabeceras producción | CSP, nosniff, referrer-policy, X-Frame-Options y Permissions-Policy ausentes en esas respuestas | El endurecimiento local aún no está publicado; ausencia no prueba explotación |
| IA publicada | GET `/api/workout`: HTTP200, `configured:false`; sin POST ni llamada a modelo | La pasarela generativa no está configurada en producción; no se evaluó calidad de un modelo |
| Paquete profesional | `review:check` ejecutado de nuevo con Node 22: vigente; 20 fichas, 140 áreas pendientes | No dictamen humano ni observaciones de participantes |
| Dependencias | `check:security` ejecutado de nuevo: 0 vulnerabilidades conocidas reportadas, desarrollo incluido | No pentest ni garantía frente a vulnerabilidades desconocidas |
| Recursos/integridad | Controles reejecutados sobre dist existente: 163 archivos íntegros, 125 offline | Sin recompilar; no es recibo nuevo de release del HEAD documental |

[Evidencia consolidada nueva, SHA, commits, consultas y recibo anterior](release-readiness/audit-2026-12-15.json). No contiene credenciales ni respaldos personales. Consultas de GitHub usaron autenticación existente sin guardar tokens. Protección de main devuelve 403: **no verificable**, no equivale a desprotegida. Vercel se consultó sin Save, Redeploy, Promote o cambios de entorno. El endpoint GET de capacidad IA se consultó sin enviar prompts: devolvió `configured:false`. La interfaz publicada y sus capturas están documentadas en la [guía del 11 de diciembre](FITFINDER-USER-GUIDE.md); no se las presenta como un recorrido nuevo.

Se delegó revisión real de solo lectura de capacidades, IA/arquitectura comercial y QA/diseño. Sus conclusiones se contrastaron con fuentes y se consolidan aquí; no se añadieron agentes dentro de FitFinder. No se ejecutó la prueba guiada personal, pruebas físicas aplazadas o una batería completa redundante durante esta auditoría documental.

## Qué se completó desde el inicio y qué sigue solo en local

El encargo original era una web sin cuentas/backend para unos 20 ejercicios, búsqueda/filtros, fichas, favoritos y rutinas persistentes. Esas funciones existen; [ETAPAS](ETAPAS.md) conserva el desarrollo histórico. Se añadieron grupos, agenda, PDF, Live, historia corregible, diario/comparación, Progress y Body. El plan comercial posterior amplió la ambición: no debe confundirse con requisitos incumplidos de la web original.

| Entrega comprobable | Commit de referencia | Publicación |
| --- | --- | --- |
| Ilustraciones/PDF y rediseño; mapa muscular accesible | `27d9f91`, `1700e69`, `17819a1`, `963abe7` | Ancestros del main `817cd52`, presentes en el alcance publicado |
| Agenda y conexión con Mi espacio | `588a056`, `b94493f` | Publicadas en817cd52 |
| Historial, corrección/deshacer y Progress | `4f4c4e8`, `0b2bf72`, `b7b857e` | Publicados en817cd52 |
| Body y Signature Experience | `baa1e76`, `f5b0451` | Publicados en817cd52; sin certificar anatomía/calidad humana |
| Respaldo integral, Live y offline opcional | `442b9bd`, `fa9a1ad`, `17bb9a6` | Publicados en817cd52 |
| Repetir, diario, correcciones de sesión y comparar | `04a27f9`, `1a8bb9d`, `89c9e38`, `d7f8062` | Publicados en817cd52 |
| Integridad/portabilidad y exclusión entre pestañas | `525fa49`, `abdfbe2`, `48bcf79` | Base publicada; mejoras posteriores siguen locales |
| Segundos, cronómetro/cuenta atrás, equipo, lados, gráficas por modalidad | `4b35e13` a `a803818` | Publicados en817cd52; avisos de mejor esfuerzo |
| Primera sesión y contenido más claros, referencias en Live, revisión/deshacer de cambios | `9d74563` a `7c13dcc`, `7e31844`, `15c61ab`, `af9b259` | Solo locales |
| Cabeceras, auditoría obligatoria, fuentes propias y límite de respuesta de proveedor | `ac2b4e7`, `d33d5a7`, `9e5b4ba`, `e45e3c2` | Solo locales; cabeceras verificadas ausentes en producción |
| Canceladas/originales, reintentos, guardados pendientes, conflictos, importación/borrado revisados | `5f31ccb` a `9967c05`, `4ad4823` a `2bd2383` | Solo locales; ver lista exacta de36 commits en evidencia |
| Asistente diferido, diagnóstico mínimo, propuestas vigentes/cancelables/deshacer | `dc0a584`, `ec89b91`, `90ba8a4`, `57dfb68`, `530c99d` | Solo locales |
| Puerta Node 22 e integridad de artefactos | `59b8960`, `e1767f3` | Solo local; último recibo completo e1767f3 |
| R3 y entrega R4/R5 | `55f6486`, `52ffaf0` | Documentos locales; Node 22/check guardados remotamente por separado, sin publicar código |

No hay migración nueva o cambio de datos por esta auditoría. El lockfile no cambia respecto a817cd52. Mantener esquemas v1 no certifica cualquier downgrade: stores, journal y guardas evolucionaron. Revertir hosting **no restaura datos** y una pestaña vieja puede ignorar guardas nuevas.

## Capacidades funcionales verificadas por implementación y evidencia existente

“Disponible” describe lógica operativa en el alcance indicado; no acredita uso humano sin problemas. La [matriz de 18 etapas](MASTER-ROADMAP.md#matriz-de-cumplimiento-vigente--15-de-diciembre) clasifica el objetivo completo, que puede seguir parcial aunque una pieza sea utilizable.

| Área | Qué puede hacer realmente | Parcial, pendiente o no verificado | Evidencia |
| --- | --- | --- | --- |
| Biblioteca | 20 ejercicios, siete grupos, búsqueda por nombre normalizado sin acentos, filtros combinables por grupo/equipo/dificultad, favoritos | Búsqueda del catálogo por subcadena, no semántica; sin ejercicios personales ni catálogo exhaustivo | `src/filter-exercises.ts`, `src/data/exercises.ts`, `src/components/filters.ts` |
| Fichas y audiovisual | Ilustraciones IA, pasos, músculos, material y notas; aclaraciones editoriales locales | Sin biblioteca profesional de vídeos ni revisión acreditada; 140 áreas abiertas | `exercise-detail.ts`, [revisión editorial](EXERCISE-CONTENT-REVIEW-MR3.12.md), [paquete](review-kit/index.html) |
| Atlas y Body Intelligence | Explorar regiones, relacionarlas con ejercicios y consultar actividad por grupo principal a partir del historial | No cobertura anatómica exhaustiva certificada, sensores, diagnóstico o recuperación fisiológica | `body-intelligence.ts`, `muscle-map.ts`, `src/data/muscle-map.ts` |
| Rutinas/grupos | Crear/editar/reordenar/duplicar planes; pequeños grupos por día dentro del mes; paleta/selección/arrastre y alternativas por botones | El gesto táctil físico no acreditado; no sustituye un programa periodizado | `routines-view.ts`, `routine-exercise-palette.ts`, `src/state/routines.ts` |
| Agenda/Mi espacio | Fechas/grupos en mes y semana, preparar desde plan; perfil/preferencias opcionales | No sincronización de calendarios externos, metas con seguimiento o asistencia automática | `routine-calendar.ts`, `training-hub.ts` |
| Propuestas/alternativas | Propuestas del catálogo según consulta, nivel/equipo/tiempo; sustituciones compatibles y revisión explícita | Reglas deterministas; no prescripción profesional ni progresión adaptativa evaluada | `src/assistant/workout-agents.ts`, `hybrid.ts` |
| PDF | Exportación ilustrada por día/grupo | No respaldo importable ni parte garantizada de la preparación offline | `src/services/routine-pdf.ts` |
| Live | Preparar, comenzar/pausar, series/reps/kg/segundos/lados, descanso y cronómetros; referencias previas; revisar y guardar solo completadas | Sin reconocimiento de movimientos/repeticiones; avisos fondo dependen del navegador, no alarma garantizada con app cerrada | `live-workout.ts`, `src/state/live-workout.ts`, módulos `live-*` |
| Edición/recuperación | Sustituir/quitar con revisión y deshacer acotado; corregir duración; recuperar cancelada, reintentar guardado y repetir | No papelera ilimitada, ni recuperación universal tras perder dispositivo; reloj/series requieren confirmación | `live-cancellation.ts`, `live-duration-correction.ts`, `live-exercise-replacement.ts`, `live-replay.ts` |
| Historial/diario | Consultar por ejercicio/sesión, corregir registros/contexto, cancelar/deshacer, comparar sesiones | Comparaciones condicionadas a datos y modalidades compatibles; no eficacia física demostrada | `exercise-history.ts`, `session-diary.ts`, `session-comparison.ts`, `series-record-editor.ts` |
| Progress | Carga, volumen, series/reps, frecuencia, constancia, récords de carga, distribución muscular y períodos con datos reales | No objetivo personalizado con ciclo de metas; no inferir salud/recuperación de volumen o equivalencia entre modos | `progress-center.ts`, `src/assistant/progress-analytics.ts` |
| Respaldo/importación | JSON integral y Live aparte, vista previa, combinación/conflictos, originales, partes grandes, permisos y guardados pendientes | Archivos sin cifrado de aplicación; no cuenta ni sync; conservación depende del usuario; no asumir restauración como reemplazo exacto | `src/services/storage.ts`, módulos backup/import/export, [portabilidad](DATA-PORTABILITY.md) |
| Offline/PWA | Preparación opt-in de recursos, consulta/registro local y actualización con guardas; manifest/SW | No respaldo, Cloud o generativo offline; instalación en dispositivos físicos no acreditada; sin apps nativas iOS/Android | `src/offline/`, `public/app.webmanifest`, [modo offline](OFFLINE-READY.md) |
| UX gráfica | Identidad verde/negro, tokens, tipografía local, tarjetas, navegación, estados vacíos, gráficos con alternativas y movimiento reducido | Coherencia visual total y claridad con usuarios no verificadas; fuentes propias aún locales | [Design System](DESIGN-SYSTEM.md), [Signature](SIGNATURE-DESIGN-SYSTEM.md), `src/styles/` |
| Soporte/negocio | Descargar diagnóstico mínimo revisado por usuario; planes de beta/negocio y protocolo preparados | Sin canal operado, cohorte, métricas de retención, cobros, Pro o negocio validado | `support-diagnostics.ts`, [R4/R5](PROFESSIONAL-HANDOFF.md), [negocio](BUSINESS-MODEL.md) |

Los nombres de componentes anteriores están bajo `src/components/` salvo ruta explícita. La existencia de módulos se contrastó con su lógica; no se identificó evidencia suficiente de botones ficticios o nuevos fallos críticos. Esto no es una certificación de ausencia de errores en todos los flujos; no se ejecutaron todos los controles de UI otra vez.

## IA: capacidad real y límites

| Pieza | Estado y comportamiento | Qué falta para la promesa ampliada |
| --- | --- | --- |
| Asistente local y lenguaje natural acotado | Reglas/normalización/inferencia de términos conocidos; filtra y propone ejercicios compatibles | No embeddings ni comprensión abierta; medir consultas fallidas del segmento antes de ampliar |
| Personalización | Objetivo, tiempo, nivel y equipamiento declarados; revisión del borrador | Sin adaptación de cargas/progresión validada por resultados longitudinales |
| “Agentes”/orquestación del código | Funciones de búsqueda/recomendación con trazas | No agentes generativos independientes ni sistema multiagente de producto operativo |
| Pasarela opcional | POST con consulta/preferencias, token temporal, timeout, validación de IDs; fallback local ante fallo | Código probado con transportes controlados; GET público confirma `configured:false` en producción; sin evaluación real de calidad generativa |
| Backend opcional | Bearer compartido, origen permitido, límite de entrada/respuesta y concurrencia por proceso | No identidad individual, cuotas distribuidas, corte global de gasto ni seguridad multiusuario; no abrirlo comercialmente |
| Memoria | Historial local opcional | No memoria longitudinal generativa ni clínica; no aprendizaje automático de cada usuario |
| Herramientas ejecutables/coach | Confirmaciones humanas para aplicar planes | Sin writes autónomos, entrenador adaptativo real, diagnóstico ni análisis generativo validado del progreso |

Fuentes: `src/assistant/orchestrator.ts`, `workout-agents.ts`, `hybrid.ts`, `server/workout.mjs`, `server/provider-response.mjs`, [arquitectura IA](AI-ARCHITECTURE.md). No se activó un proveedor ni se realizaron llamadas pagadas. Los agentes usados para esta auditoría no son una funcionalidad de la app.

## R1–R8: lo cerrado, lo abierto y quién debe actuar

| Riesgo | Estado | Completado / evidencia | Falta y bloqueo de cierre | Responsable necesario / siguiente acción |
| --- | --- | --- | --- | --- |
| R1 | COMPLETADA LOCALMENTE para e1767f3; identidad actual pendiente al publicar | Node 22.24.0 / npm 10.9.9, npm ci, 296 lógicas,497 E2E+1 omitida,6 rendimiento; recibo fechado | HEAD actual y futuro documental no son el SHA de ese recibo; Linux CI nuevo no ejecutado | Ingeniería/QA: ejecutar puerta del candidato exacto cuando se fije para publicación |
| R2 | COMPLETADA LOCALMENTE, promoción real parcial | `validate:release`, `validate:build`, revisión antes/después, seguridad, tests/build/recursos/integridad/HEAD; CI sin duplicados | Workflow local no publicado; control remoto todavía no probado con nuevo ciclo | Ingeniería: conservar nombre `validate` y evidencias; no saltar controles |
| R3 | PARCIALMENTE COMPLETADA | Main/build/Actions actuales consultados; Node 22 y check Blocking persistentes; runbook/rollback/datos preparados | Publicación no autorizada; transición offline desde build real, cabeceras y ciclo checks aún no ejercitados; protección GitHub desconocida403 | Propietaria autoriza publicación por separado; ingeniería/QA ejecutan y registran mismo SHA |
| R4 | BLOQUEADA para cierre humano | 20 fichas/140 áreas, matriz/criterios/plantillas/hoja de entrega vigentes | Sin revisor acreditado ni dictamen; no marcar aceptadas por documentación o IA | Propietaria designa; profesional revisa140 áreas, ingeniería corrige, profesional reevalúa |
| R5 | BLOQUEADA para operación | Diagnóstico técnico real, protocolo/plantilla/incidentes/retención propuestos; cinco casos de escritorio sintéticos | Sin responsable/suplente/correo atendido ni política aprobada; no canal real ensayado | Producto designado y asesoría pertinente: aprobar alcance/acceso/plazos, probar canal privado con mensaje autorizado |
| R6 | PARCIALMENTE COMPLETADA; exclusiones APLAZADAS | Teclado/foco/Escape,320px, contraste forzado y movimiento reducido en escenarios documentados | No auditoría WCAG integral/lector de pantalla alternativo acreditado; VoiceOver excluido; teclado virtual,rotación,pinza físicos aplazados | Producto/diseño/QA: registrar alcance aceptado sin retomar pruebas excluidas; especialista si se autoriza |
| R7 | APLAZADA, ÚLTIMO PASO | Guion y protección de datos sintéticos preparados | Prueba humana no concluida ni observaciones registradas; no solicitada ahora | Propietaria+QA al final, solo cuando decida; no agenda ni inicio |
| R8 | APLAZADA | Estrategia/arquitectura/modelo de negocio documentados | Sin beta/retorno/valor, cuentasCloud/pagos/nativas/operación comercial; decisiones/costos no autorizados | Producto/negocio/ingeniería después de evidencia de beta; no construir expansión ahora |

No hay porcentaje global defendible. Solo cobertura verificable: **20 fichas, 140 áreas; 0 áreas aceptadas con evidencia acreditada en el repositorio (0/140)**. No equivale a que todo su contenido sea erróneo. No hay datos para porcentaje de retención, calidad deportiva o preparación comercial.

## Pruebas, presupuestos y capturas: actual frente a histórico

Última puerta completa **14 de diciembre, e1767f311654a01d3bbdb085199321fd61309ee5**, con árbol limpio, Node 22.24.0 / npm 10.9.9: 296 pruebas lógicas,497 E2E correctas y1 omitida,6 muestras de rendimiento, TypeScript/build/audit/revisión e integridad aprobados. La omisión es el diálogo nativo beforeunload de WebKit dependiente del anfitrión; el evento se verifica por separado. [Recibo archivado en este corte](release-readiness/audit-2026-12-15.json) conserva esa identidad. El informe local original sigue en `validation-results/release/report.json`; no se reetiqueta para52ffaf0 ni para el commit de esta auditoría.

Después de e1767f3 solo cambiaron documentos. Hoy se reejecutaron revisión, auditoría, recursos e integridad, **no unidades, build, E2E ni rendimiento completos**. La suite E2E usa contextos nuevos y servidor aislado5192, Chromium escritorio y WebKit emulado: no prueba un iPhone físico. El rendimiento usa seis muestras de carga inicial del catálogo, no datos de campo ni todos los módulos; verifica medición de LCP/CLS pero no umbrales específicos de esas métricas. Su presupuesto de carga inicial es1 MB de recursos decodificados.

| Recurso Node 22, dist existente | Uso / límite | Margen / implicación |
| --- | --- | --- |
| JS inicial gzip | 49.747 /50.000bytes | 253bytes; medir antes de añadir UI |
| CSS inicial gzip | 21.942 /22.000bytes | 58bytes; sin aumentar límite para aprobar |
| WebP completo | 2.113.872 /2.500.000bytes | Originales no entran en carga inicial |
| Mayor WebP | 96.728 /120.000bytes | No certifica precisión anatómica |
| Fuentes WOFF2 | 129.436 /150.000bytes | Propias/locales, aún no publicadas |
| Offline | 125 recursos /2.766.143bytes, límite4 MB | Integridad correcta; recursos no equivalen a datos respaldados |

Huella de163 archivos: `d83de2b0549928c51adafb57ba686aff3f7c574cb6991156b50d5c8ee8763e94`. No es firma ni auditoría independiente. La evidencia inicial Node 25/290 pruebas/31 commits de [validation.json](release-readiness/validation.json) es **histórica**, superada por el cierre Node 22; no sumar resultados de ejecuciones distintas.

Capturas reales existentes útiles, inspeccionadas/referenciadas sin regenerarlas ni atribuirlas a producción nueva:

- [Edición/consulta entre pestañas, móvil](write-access/reader-mobile.jpg): muestra el diálogo de lectura y respaldo, no un gesto físico certificado.
- [Recuperación y contraste](recovery-originals/offline-contrast-mobile.jpg): evidencia histórica de escenario emulado.
- [Deshacer propuesta](proposal-undo/removal-chromium-desktop.jpg): estado local histórico de la última mejora de producto.
- [Guía visual de producción `817cd52`](FITFINDER-USER-GUIDE.md): pantallas y demostración anteriores, no prueba nueva del candidato.

La identidad deportiva está implementada; no se acredita revisión visual exhaustiva de cada estado o eficacia comercial por esas imágenes. No se detectó un defecto visual nuevo concreto que justifique rediseño en esta auditoría.

## Deficiencias y trabajo restante priorizado

No hay evidencia nueva de corrupción crítica o botón sin lógica que deba corregirse a ciegas. Sí hay brechas confirmadas. No repetir las correcciones locales de MR2/MR3 como si faltaran; validar su transición real. Costos siguientes son categorías, no presupuestos ni contrataciones.

| Orden / prioridad | Problema e impacto | Falta exacta / aceptación y pruebas | Complejidad / dependencias / costo / riesgo | Quién puede avanzar |
| --- | --- | --- | --- | --- |
| 1 P0 | SHA validado distinto al HEAD documental | Fijar candidato; puerta completa Node 22 del SHA limpio, paquete vigente y logs; no usar run antiguo | Baja técnica/tiempoQA; candidato acordado; riesgo aprobación errónea | Ingeniería, sin cambiar producto; antes de publicación |
| 2 P0 | Configuración no demuestra promoción segura | En publicación autorizada: mismoSHA en Actions/Vercel, Node 22, validate requerido, espera/éxito y alias; caso fallido en entorno aislado autorizado; sin Force Promote | Media; autorización, acceso y entorno; posible costo de builds, no contratar; riesgo exponer candidato no validado | Propietaria autoriza; ingeniería ejecuta |
| 3 P0 | Producción carece del endurecimiento local y actualización real no verificada | Verificar CSP/cabeceras/fuentes/worker tras publicación; preservar datos y comprobar actualización desde build817cd52 con contexto sintético aislado | Media;paso2, respaldo/rollback; riesgo pestañas viejas y cuotas | Ingeniería/QA, nunca fixtures en origen personal |
| 4 P1 | Contenido sin aceptación deportiva | Revisor y dictamen140 áreas, corregir bloqueos y reevaluar; registrar huella/alcance/credencial | Alto humano;designación/costosprofesionales por autorizar; riesgo seguridad/confianza | Propietaria/profesional; ingeniería solo correcciones |
| 5 P1 | Soporte/política no operativos | Responsable+suplente, correo controlado, recepción/respuesta sintéticas autorizadas, acceso/retención/eliminación aprobados; ensayo operativo | Mediaoperación;decisioneshumanas/asesoría;sin promesas no atendidas | Producto/soporte y asesoría pertinente |
| 6 P1 | Accesibilidad parcial y límites móviles | Acordar alcance explícito, conservar exclusiones; cualquier ampliación con autorización y evidencia especializada/física | Media/alta;equipo y permisos;no inferir WCAG deE2E | Producto/diseño/QA; no retomar pruebas aplazadas ahora |
| 7 P1, al final contigo | Primera sesión y comprensión no demostradas | R7 final con datos sintéticos aislados; observar plan/realizado, guardado/historial/portabilidad y ayudas; no sustituir por tests | Tiempo humano;pasos4–6;riesgo falsa activación | Propietaria+QA cuando decida |
| 8 P1 | Beta/retención sin evidencia | Tras cierre previo e invitaciones autorizadas: cohorte acotada, tareas/retorno y denominadores; fallos silenciosos bloquean expansión | Media;contenido/soporte/consentimiento;tiempo y privacidad | Producto, no invitar ahora |
| 9 P2 | Catálogo/planes/metas limitan valor recurrente | Elegir según beta una ruta profesional, variantes demandadas, vídeo/licencias o metas; no duplicar PR/agenda | Media/alta;profesional/derechos/costosautorizados;riesgo ampliar sin demanda | Producto prioriza; profesional+ingeniería implementan después |
| 10 P2 | Pérdida de dispositivo/continuidad | Si se ofrece: diseñar auth/propiedad/BD/sync/versionado/conflictos/recuperación/exportación/borrado y probar dos dispositivos, offline y restore | Alta;beta/arquitectura/revisiónseguridad/proveedor y gastoautorizados;riesgo alto de datos | Producto/ingeniería/seguridad, no activar Cloud ahora |
| P2 condicionado | Monetización sin valor/precio validados | Investigación de disposición a pagar y operación; solo luego Pro/pagos, cancelación/reembolso/entitlements comprobables | Altaoperativa;retención,soporte,mercado/contratos,costos;no ingresos actuales | Producto/negocio con autorización separada |
| P3 | Expansión sin base consolidada | IAcoach generativa, sensores, nativas, comunidad/B2B/países solo si demanda; cada una con caso de negocio y aceptación propia | Alta/recurrente;Cloud,seguridad,contenido,moderación;alto costo/riesgo | Decisiones futuras, no obligaciones por benchmark |

P0 identifica bloqueadores de una **publicación validada**, no una vulnerabilidad crítica nueva demostrada. Límites persistentes: localStorage y journal no son Cloud; sin Web Locks se restringe edición; versiones antiguas no cooperan; archivos privados sin cifrado app; offline no es respaldo ni alarmas de fondo; pasarela tiene cuotas por proceso, no identidad/cuotas comerciales globales.

## Comparación de mercado sin convertirla en otro backlog

[Benchmark central](COMPETITIVE-BENCHMARK.md): se conserva el trabajo del10 de diciembre sobre Hevy,Strong,Fitbod,MuscleWiki,JEFIT,Boostcamp,Nike,Freeletics,Ladder,WHOOP y Strava; hoy solo se completaron StrengthLog y Apple Fitness+ con páginas oficiales. No pruebas autenticadas de competidores ni análisis de su código interno.

- Registro/gráficos/rutinas de Hevy/Strong/JEFIT/StrengthLog/Boostcamp: FitFinder cubre lo esencial, pero falta medir fricción y continuidad reales.
- Mapa de MuscleWiki: FitFinder ya enlaza anatomía/ejercicios; falta cobertura/revisión, no otro atlas.
- Fitbod/Freeletics: adaptación declarada por proveedores; FitFinder usa reglas. No llamarlo IAadaptativa equivalente.
- Nike/Ladder/AppleFitness+: confianza audiovisual/programas; es brecha editorial y operativa real. Empezar por una ruta revisada, no competir en cantidad.
- WHOOP: sensores/esfuerzo/recuperación tienen datos de otra naturaleza; no copiarlos con volumen manual.

Hipótesis diferencial: español claro, organización mes→grupos→series y control de datos corregibles/exportables. **No ventaja demostrada**: alternativas también exportan y registran. La prueba relevante es uso repetido y preferencia sobre el cuaderno/app actual. No copiar ahora comunidad, clasificaciones, wearables, programas masivos o agentes autónomos.

## Preparación por nivel

| Nivel | Dictamen | Cumplido | Falta |
| --- | --- | --- | --- |
| Uso personal | Disponible con límites | Exploración,planes,Live,progreso y archivos locales | Respaldos propios; contenido no certificado; no prometer seguridad/continuidad universales |
| Demostración pública | Disponible para mostrar la versión publicada con datos sintéticos | Web pública y guía histórica | Avisar límites; sin anunciar mejoras locales como publicadas ni eficacia clínica |
| Pruebas internas | Disponible en contextos aislados | Fixtures y automatización existentes | No usar datos personales ni omisiones como aprobación |
| Publicar candidato local | Preparado parcialmente, no autorizado | Puerta local y configuraciónR3 | SHAexacto validado, permiso,verificaciónreal/rollback y cabeceras/offline |
| Beta privada | BLOQUEADA | Plan/plantillas | R4/R5,alcanceR6,R7final y autorización de invitaciones |
| Beta pública | PENDIENTE | Infraestructura web básica | Beta privada aceptada,operación/capacidad/incidentes y decisión explícita |
| Lanzamiento comercial | NO PREPARADO | Hipótesis de producto/modelo | Retorno,valor,contenido,privacidad/soporte,continuidad según promesa y mercado revisados |
| Usuarios de pago | NO PREPARADO | Ningún cobro activado | Precio,servicio/protección contractual,pagos/cancelación/soporte y costosautorizados |
| Escala internacional | APLAZADA | Web accesible por URL | Idiomas,mercados,derechos,operaciónseguridad/Cloud/capacidad y distribución validados |

## Diez próximas acciones y siguiente etapa lista para aprobación

1. Registrar R4 como revisión profesional no realizada y contratación descartada por la propietaria; conservar límites sin atribuir validación deportiva.
2. **Concretar R5:** la propietaria asume atención inicial; elegir correo controlado, disponibilidad y suplencia o protocolo de ausencia.
3. Aprobar alcance, acceso y conservación propuestos antes de recoger adjuntos; ensayar canal con mensaje sintético solo con autorización de envío.
4. Revisar el alcance de una beta futura teniendo en cuenta que las 140 áreas no tendrán dictamen profesional en el plan actual; corregir errores editoriales concretos sin presentarlos como acreditación. No abrir beta por defecto.
5. Acordar límitesR6 sin retomar VoiceOver ni pruebas físicas aplazadas; no anunciar accesibilidad integral.
6. Fijar el candidato de publicación y ejecutar la puerta completaNode 22 de su SHA exacto. No agregar módulos para llenar la espera.
7. Cuando se autorice publicar: preservar respaldo privado y buildanterior, verificar check/Actions/Node/alias y transiciónoffline/cabeceras con datos sintéticos aislados. Publicación no equivale a invitaciónbeta.
8. Actualizar guía/capturas solo de la versión efectivamente publicada y registrar límites. Una reversiónhosting no es restauracióndatos.
9. **R7 como último paso de preparación contigo**, sin iniciarlo/agendarlo ahora; observar y registrar el circuito personal acordado.
10. Solo tras aceptación e invitacionesautorizadas: beta acotada, medir comprensión/guardado/retorno y decidir después entre contenido/metas/continuidadCloud. No activar pagos/IAexterna por defecto.

El orden de publicación depende de su autorización específica; R7 continúa siendo el último paso personal antes de aprobar beta, nunca requisito para reabrir ahora pruebas ya aplazadas.

**Siguiente etapa vigente: concretar soporte R5 y alcance de contenido no acreditado.** La propietaria ya asume atención inicial. Faltan correo existente, disponibilidad, suplencia o protocolo de ausencia, aprobación de tratamiento de evidencias y prueba privada autorizada del canal. Se descarta buscar revisor/cotizar; R4 no se convierte en revisión completada. No se publica, invita ni inicia R7 por esta decisión.

**Qué puede darse por cerrado:** el alcance funcional original; las entregas acotadas publicadas de agenda,grupos,PDF,Live,historial,Progress/Body y comparación dentro de sus límites documentados; la implementación local de la puertaR1/R2 y la preparación documentalR4/R5. No declarar cerrados el producto comercial, las18áreas ampliadas, contenido acreditado, R3de extremo a extremo, accesibilidad integral o validaciónhumana. “Definitivamente” no elimina mantenimiento, cambios de dependencias o regresiones futuras.
