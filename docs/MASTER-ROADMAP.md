# Roadmap maestro — preparación comercial

> **15 de diciembre — R4/R5:** [hoja de asignación, entrega al profesional, plantilla de incidencias y ejercicio de escritorio sintético](PROFESSIONAL-HANDOFF.md#hoja-operativa-r4r5--preparación-del-15-de-diciembre) preparados. Sin responsable/revisor/canal activados; las 140 áreas siguen pendientes. R7 permanece al final.
> **Cierre técnico local R1/R2:** [Node 22, puerta consolidada y preparación R3](TECHNICAL-RELEASE-GATE.md). Sin publicación; R3 tiene Node 22.x y check GitHub `validate` bloqueante guardados en Vercel; falta demostrar el ciclo real en un despliegue autorizado; [material R4/R5](PROFESSIONAL-HANDOFF.md) preparado, sin aprobación humana. R7 sigue como último paso de preparación contigo.

> **Corte consolidado del 14 de diciembre de 2026:** [revisión de lanzamiento](RELEASE-READINESS.md), sobre producto local `530c99d`, sin publicar. Distingue evidencia técnica, pendientes humanos y estado remoto no verificado. Por decisión de la propietaria, la prueba guiada personal queda como último paso de preparación contigo; no se solicita ni inicia ahora. Los apartados anteriores conservan su contexto histórico.

10 de diciembre de 2026. Sustituye la cola de funcionalidades aisladas; [ETAPAS](ETAPAS.md) conserva entregas históricas. No autoriza publicación, contratación ni gasto. Estado real y evidencias en [Market Readiness](MARKET-READINESS.md).

## Orden de inversión

- **G0 / ahora:** integridad, recuperación y alcance de datos comprensible; cerrar riesgos de la experiencia existente.
- **G1 / beta privada:** contenido revisado, circuito principal observado, onboarding ligero, accesibilidad y operación de incidentes. Los participantes no están reclutados.
- **G2 / comercial:** continuidad/Cloud segura, recuperación, privacidad y soporte según lo prometido; pruebas de retención y precio antes de cobro.
- **G3 / expansión:** integraciones, comunidad y B2B solamente tras consolidar G0–G2.

Escala relativa de impacto/esfuerzo/riesgo: alto (A), medio (M), bajo (B). Costo incluye operación/contenido humano, no es cotización. P0 bloquea expansión; P1 habilita beta; P2 comercial; P3 posterior. No convertir el orden en fechas o compromisos de inversión.

| Área | Estado auditado | Impacto / esfuerzo / riesgo / costo | Dependencias | Prioridad y alcance |
| --- | --- | --- | --- | --- | --- |
| 1. Signature Experience | Publicada; identidad y tokens, deuda CSS | A / M / M / B | Observación de tareas, presupuestos | P1: claridad del ciclo; pulir lo existente, sin otro rediseño masivo |
| 2. Live Workout | Operativo con series, pausas, recuperación y resumen | A / M / A / B | Guardado fiable, pruebas móviles | P0: consolidar finalizar/recuperar; imprescindible beta |
| 3. Cloud | Sin cuentas/sync operativo | A / A / A / M–A recurrente | Modelo datos, auth/propiedad, conflictos, privacidad, proveedor autorizado | P2: requisito antes de vender continuidad; diseñar después de integridad local, no simular backend |
| 4. Onboarding/personalización | Perfil opcional y reglas; sin onboarding validado | A / M / M / B | Segmento, contenido revisado | P1: primera sesión y límites claros, sin cuestionario obligatorio |
| 5. Goals/récords | PRs/cargas en Progress; no ciclo completo de objetivos | M / M / M / B | Cálculos/procedencia, observación | P2: no duplicar PR; metas solo si aportan retorno |
| 6. Programs | Plantillas/propuestas, no programas firmados | A / A / A / M–A humano | Profesional fitness, versionado y revisión | P1: revisar ruta mínima antes beta; ampliar después |
| 7. Audiovisual | Ilustraciones IA, sin vídeo profesional | A / A / A / A humano/derechos | Técnica, licencias, subtítulos, presupuesto | P1: revisar imágenes/instrucciones; biblioteca profesional P2 |
| 8. Body Intelligence | Atlas original, actividad real por grupo principal | M / M / M / M humano | Revisión anatómica/terminología | P1: verificar alcance; no biometría/recuperación ficticia |
| 9. AI Coach | Reglas + gateway opcional; sin herramientas autónomas | M / A / A / A variable | Cloud, presupuesto, evaluación fitness, permisos | P3: conservar local; no abrir proveedor público ni writes autónomos |
| 10. Offline | Opt-in estático + datos locales | A / M / A / B | Integridad de assets/datos, actualización segura | P0–P1: restauración y límites; no prometer alarmas de fondo |
| 11. PWA/móvil | Manifest/SW; sin apps nativas ni instalación física acreditada | A / A / M / M–A | Ciclo móvil observado y permisos de pruebas | P1 web responsive; P2 instalación; nativo P3 si evidencia |
| 12. Seguridad/privacidad/accesibilidad | Controles parciales, riesgos S1–S8 | A / A / A / M humano | Inventario, pruebas, revisión especializada | P0: integridad; P1 beta; puerta de cualquier venta |
| 13. Beta privada | Plan actual, sin cohorte validada | A / M / M / M tiempo | G0, contenido, soporte/consentimiento | P1: validar antes de monetizar |
| 14. Pro/monetización | No pagos ni derechos de plan | M / A / A / M–A | Retorno, precio, Cloud/soporte, contratos | P2: investigación primero, no integrar cobro ahora |
| 15. Integraciones | Sin integración deportiva operativa | M / A / A / M–A | API autorizada, privacidad, datos/unidades | P3 |
| 16. Comunidad | No red social | B inicial / A / A / A moderación | Masa crítica, seguridad/moderación | P3 |
| 17. Coach Pro | No multiusuario ni B2B operativo | M / A / A / A | Cloud/roles, consentimiento, soporte | P3: validar problema B2B separado |
| 18. Marketing/crecimiento | Sitio público; no funnel medido | A / M / M / B→A | Propuesta y beta verificadas | P1 investigación/distribución manual; pauta P3 |

## Etapas con criterios de aceptación

### MR1 — Confianza en el entrenamiento (esta entrega local)

Problema S1: perfil/registro/importación/borrado podían reemplazar historia más reciente desde una pestaña antigua. Unificar snapshot previo y mensajes de conflicto; conservar memoria y archivo de recuperación, sin recargar automáticamente. Mostrar alcance local y acceso a respaldo junto al siguiente paso.

Aceptación: todas las mutaciones de training comprueban el disco antes de mutar; conflicto no cambia disco ni borrador; cuotas conservan recuperación; UI explica conflicto real; recarga muestra valor nuevo; Progress/Body/Live/corrección siguen pasando; sin dependencia/costo nuevo. Evidencia y límites en Market Readiness. No es transacción atómica ni arregla rutinas/favoritos.

### MR2 — Integridad y portabilidad recuperables (implementación local)

Entrega local y evidencia en [Data Portability](DATA-PORTABILITY.md): guardas de rutinas/favoritos, commit duradero y recuperación de importación, archivos grandes/partes y conservación de originales. Reduce S2/S3/S8; no cierra carreras exactamente simultáneas ni corrupción arbitraria. La migración IndexedDB no se hizo; se eligió journal compatible. MR2.1 añade exclusión de escritor entre instancias actualizadas mediante Web Locks; quedan validar transición desde versiones antiguas, cuotas y dispositivos reales antes de prometer continuidad comercial.

Criterios originales de evaluación: diseñar migración transaccional recuperable para rutinas/favoritos/training, considerar IndexedDB y alternativa para navegadores bloqueados; no migrar destruyendo originales. Respaldos grandes deben restaurarse sin truncar; probar cuotas por paso, cierre/recarga durante migración, corrupción y conflictos, con fixture de 1000 sesiones detalladas. Inventario de versiones y rollback comprobado. Decidir alcance antes de escribir una nueva capa.

### MR2.1 — Exclusión de escritor entre pestañas (local, sin publicar)

[Entrega y límites](WRITE-ACCESS.md): una editora nativa por origen; lectoras con consulta/respaldo, espera cancelable y traspaso explícito. Gate en persistencia y stores, Live protegido, recuperación bajo propiedad y modo seguro sin API. Cierra carreras entre instancias actualizadas; versiones antiguas que ignoran el protocolo deben cerrarse antes de usar la nueva entrega. No confundir con Cloud ni ausencia universal de pérdida. Evidencia de dos pestañas reales y regresión en la entrega. La siguiente prioridad de producto sigue siendo MR3: contenido revisado y primera sesión comprensible, con las puertas de publicación/beta existentes.

### MR3 — Una primera sesión comprensible

Avance local MR3.1 (11 de diciembre): [revisión editorial y primera sesión](EXERCISE-CONTENT-REVIEW.md). Guía operativa, valores precargados explícitos y límites visibles de isométricos; no equivale a revisión profesional ni cierra MR3. MR3.2 añade [segundos por serie](DURATION-PER-SET.md) de forma explícita y compatible con datos anteriores. MR3.3 añade [cronómetro por serie](SET-TIMER.md), con aplicación explícita, recuperación pausada y guardas de integridad. MR3.4 añade [cuenta atrás y aviso de serie](SET-COUNTDOWN.md), con objetivo explícito, aviso visual y sonido opcional, sin registro automático. Persisten revisión profesional, taxonomía de equipo, conteo unilateral general y observación de usuarios.

Con profesional designado, revisar los 20 ejercicios y una ruta mínima. La semántica de isométricos (Plancha/Plancha lateral) está implementada localmente en MR3.2: segundos explícitos por serie, PDF/editor/respaldo compatibles y analítica separada, sin conversión de la historia anterior ni volumen ficticio. El formato anterior se conserva; no equivale a aprobación profesional ni observación de usuarios. Observar preparar→Live→guardar→repetir, comprender plan vs realizado y datos locales, teclado/320 px/foco. Conservar funciones en vez de ocultarlas indiscriminadamente. Aceptación propuesta ≥80% activación sin ayuda y 100% comprensión de persistencia; no resultados actuales. Sin VoiceOver; exclusiones físicas documentadas.

### MR4 — Beta y continuidad comercial

Ejecutar cohortes y escenarios de BETA-LAUNCH-PLAN solo tras autorización de invitaciones. Si hay retorno, especificar Cloud: auth y ownership, versionado/idempotencia, offline outbox/conflicto, exportar/borrar, recuperación y costos autorizados. Antes de pago: auditoría seguridad, política/soporte, revisión fitness y prueba de valor/precio. Sin evidencia, iterar MR3 en lugar de construir expansión.

## Control de cambios

Cada etapa: problema observable → evidencia de fuente/UX → cambio acotado → pruebas/capturas → limitaciones → commit local limpio. Publicación siempre por instrucción expresa nueva. No usar el número de pruebas o módulos como indicador de éxito comercial. Gates y riesgos se revisan al cierre; no marcar pendientes externos como hechos terminados.

### MR3.5 — Avisos opcionales en segundo plano (local)

[Avisos de planchas](BACKGROUND-SERIES-ALERTS.md): permiso explícito por visita, worker con alcance separado del modo offline, texto genérico y entrega de mejor esfuerzo solo tras persistir el vencimiento desde la editora. Descarta avisos atrasados tras suspensiones mayores de 5 s. Conserva formatos y confirmación manual. No garantiza alarmas con app cerrada o teléfono bloqueado; Push/nativo y validación física pendientes, sin costos ni publicación. Revisión profesional y observación de usuarios de MR3 siguen pendientes.

### MR3.6 — Equipamiento coherente con la variante (local)

[Material antes de entrenar](EQUIPMENT-READINESS.md): distinguir barra de pesas y fija, declarar banco/soportes adicionales, comprobar el inventario completo en propuestas y mostrarlo antes de iniciar Live. Conserva perfiles anteriores sin inferir equipo, IDs, planes y registros; las opciones nuevas son explícitas. No equivale a revisión profesional ni certificación de montaje. Siguiente deuda técnica: convención de repeticiones por lado/alternancia compatible con historia; revisión humana y observación de usuarios siguen abiertas. Sin publicación.

### MR3.7 — Repeticiones por lado explícitas (local)

[Conteo por lado](REPETITIONS-BY-SIDE.md): selección por cada lado, izquierdo o derecho en las cuatro variantes unilaterales/alternas descritas. Plan, propuesta, Live, registro manual, corrección/cancelación/deshacer, PDF y respaldos conservan la modalidad. Sin inferir ni duplicar historia anterior. Totales/volumen respetan la modalidad declarada; diferencias y referencias no mezclan modalidades. Gráfica y récords convencionales excluyen registros laterales hasta separar su análisis. Pendientes revisión profesional de ciclos alternos/contenido e investigación con usuarios; MR3 sigue abierto. Sin publicar.

### MR3.8 — Gráfica y marcas por modalidad (local)

[Analítica de carga por modalidad](LOAD-MODE-ANALYTICS.md) resuelve en Progress el pendiente de MR3.7: cuatro vistas independientes, máxima diaria y récords/base histórica propios, sin atribuir lado a agregados anteriores ni duplicar kg. Totales de actividad separados del alcance del filtro, estados vacíos y corrección/deshacer conservados. No son comparaciones de fuerza o asimetría. Revisión profesional y observación de usuarios continúan pendientes; sin publicación.

### MR3.9 — Cierre comprensible de la sesión (local)

[Revisión antes de guardar](LIVE-SESSION-REVIEW.md): inclusión/exclusión por ejercicio y serie, vuelta a pendientes por identidad y foco, confirmación desactivada sin series realizadas y explicación del reloj. Conserva sesión parcial, modelos y guardado existente. Sin publicación. Después de este cierre operativo, priorizar la revisión profesional y la observación del circuito de MR3; no afirmar que tests y capturas sustituyen esa validación ni expandir por contador de funcionalidades.

### MR3.10 — Revisión humana preparada (local)

[Paquete de revisión](review-kit/README.md): 20 fichas e ilustraciones portables, matriz de 140 áreas pendientes, protocolo de primera sesión y plantilla de observación sin resultados inventados. Generación reproducible y control SHA-256 de fuentes/artefactos; no toca datos personales ni el bundle. Responsable profesional, privacidad/soporte, consentimiento y observación real siguen pendientes: MR3 permanece abierto. Prioridad siguiente: asignarlos y autorizar la validación humana; sin publicación.

### MR3.11 — Entrada directa a la primera sesión (local)

[Primera sesión simplificada](FIRST-SESSION-SIMPLIFIED.md): Mi espacio prioriza preparar antes de registrar cuando no hay historial, sin exigir plan ni perfil. Live permite buscar por nombre/grupo y revisar/quitar selecciones conservadas al filtrar; planes guardados y registro posterior siguen accesibles. Sin migraciones, cambios de prescripción ni publicación. Mejora comprobable del circuito, no validación con usuarios: siguen pendientes revisión profesional y observación consentida de MR3.

### MR3.12 — Contenido contrastado y notas de ilustración (local)

[Inventario de las 20 fichas](EXERCISE-CONTENT-REVIEW-MR3.12.md): inspección editorial/visual completa y contraste de aspectos concretos con fuentes primarias, sin declarar revisión profesional. Once fichas aclaran conteo, variantes o recorrido; dos imágenes reciben notas visibles sobre montaje/inclinación. Identidad, clasificación, material y músculos anteriores conservados; no se reinterpretan registros. Propuestas bajo demanda con módulo incluido en descarga offline para conservar el presupuesto. Las 140 áreas profesionales siguen pendientes; próximo gate: dictamen profesional y observación consentida. Sin publicar.

### MR3.13 — Técnica accesible antes de preparar (local)

[Consulta desde la selección](TECHNIQUE-BEFORE-PREPARING.md): cada ejercicio permite abrir su ficha antes de preparar Live, conservando filtro, selección y foco. Reutiliza contenido y descarga offline; no altera modelos ni historia. Revisión profesional y observación consentida siguen pendientes y son el próximo gate comercial. Sin publicación.

### MR3.14 — Referencias compatibles y copia íntegra (local)

[Últimos valores](PENDING-VALUES-INTEGRITY.md): filtra compatibilidad antes del límite de tres referencias, aclara última serie efectiva y copia pendientes en una sola revisión sin modificar completadas. Conserva historia, modalidades y guardas; mejora lectura móvil evitando que el descanso fijo tape el contenido. Prueba guiada pendiente por decisión de la usuaria; revisión profesional y observación siguen abiertas. Sin publicación.

### MR3.15 — Protección antes de quitar series (local)

[Confirmación en Live](LIVE-REMOVAL-PROTECTION.md): revisar valores vigentes y estado antes de eliminar una serie, conservar/Escape sin escritura, bloqueo de última serie y cronómetro pendiente. Eliminar ejercicio explica completadas y pendientes y permite conservarlo. No cambia esquemas ni historia, no incorpora deshacer de eliminación. Prueba guiada pendiente; revisión profesional y gates humanos abiertos. Sin publicación.

### MR3.16 — Deshacer última eliminación en Live (local)

[Recuperación inmediata](LIVE-REMOVAL-UNDO.md): restaura la última serie o ejercicio eliminado con IDs, orden y valores originales; conserva reloj e historial. Un paso en memoria, ligado a sesión/revisión, invalidado por otro guardado o recarga; no sobrescribe ediciones posteriores ni otras pestañas. Mantiene confirmaciones y explica límites. Sin migraciones ni publicación; prueba guiada pendiente y gates profesionales/humanos abiertos.

### MR-S1 — Protección del navegador (local, sin publicar)

[Cabeceras verificadas localmente](BROWSER-SECURITY.md): CSP activa y controles de marcos, referencia, tipos y permisos, compartidos por configuración Vercel y preview de pruebas. Versión offline incluye cabeceras para renovar respuestas almacenadas al actualizar. No cambia datos ni esquemas; sin reportes remotos. S6 tiene mitigación local, no cierre de producción: pendiente verificar cabeceras efectivas y transición offline después de una publicación autorizada. Prueba guiada y gates profesionales/humanos siguen pendientes.

### MR-S2 — Auditoría de dependencias como control obligatorio (local)

[Política e informe](DEPENDENCY-SECURITY.md): consulta oficial sin alertas conocidas; comando con desarrollo incluido y umbral moderado, preparado tras `npm ci` en Actions y antes del build de Vercel. Registro inaccesible falla sin aprobar; no cambia versiones, lockfile, datos o frontend. Aporta un control de S7, no auditoría independiente ni cierre de incidentes. Ejecución remota pendiente de publicación autorizada; prueba guiada y gates humanos pendientes.

### MR3.17 — Corregir reloj activo antes de guardar (local)

[Recuperar una duración equivocada](LIVE-DURATION-CORRECTION.md): corregir minutos/segundos con sesión pausada o interrumpida antes de finalizar, sin alterar fecha, inicio, descanso ni series. Resuelve el bloqueo de relojes superiores a cinco horas cuando no representan actividad real, conservando el límite del formato y el respaldo para entrenamientos realmente más largos. Borrador explícito, aplicar/conservar y guardado final separados. Sin migración ni publicación; prueba guiada pendiente y gates humanos/profesionales abiertos.

### MR3.18 — Sustitución revisada y reversible en Live (local)

[Revisar antes de sustituir](LIVE-EXERCISE-REPLACEMENT.md): técnica y material accesibles antes de confirmar, listado de valores nuevos y opción conservar/Escape sin escritura. Reinicia esfuerzo y notas ajenos, conserva series/tipo/descanso y permite deshacer un paso ligado a sesión/revisión. Bloquea completadas y cronómetro propio pendiente. Sin migraciones ni publicación; historial y planes conservados. Prueba guiada y revisión profesional siguen pendientes.

### MR3.19 — Cancelación comprensible y recuperable (local)

[Recuperar sin arrancar el reloj](LIVE-CANCELLATION-RECOVERY.md): revisión de series que quedan fuera del historial, conservar/Escape sin escritura, bloqueo de cronómetro pendiente y recuperación de la última sesión cancelada incluso tras recargar. Conserva ID, fecha, series y tiempo activo; vuelve a preparada o pausada y solo archiva tras confirmación. Guardas de permisos/revisión/cuota existentes, sin migración ni publicación. Preparar otra reemplaza la copia cancelada; no es papelera. Prueba guiada y gates profesionales/humanos pendientes.

### MR-S3 — Tipografía local y continuidad visual (local)

[Fuentes propias y modo offline](LOCAL-TYPOGRAPHY.md): mantiene DM Sans/Manrope con binarios oficiales, licencias y hashes verificables; elimina importación remota y permisos Google de la CSP. Integra fuentes en descarga offline y prueba fallback funcional. Ajusta tamaños declarados de ilustraciones móviles para mantener el presupuesto de 1 MB con fuentes reales, sin cambiar originales ni datos. Sin publicar; validación efectiva de cabeceras en producción, prueba guiada y gates humanos siguen pendientes.

### MR2.2 — Portabilidad de la sesión cancelada (local)

[Conservar la copia antes de reemplazarla](CANCELLED-SESSION-PORTABILITY.md): descargar/restaurar sesiones canceladas en formato Live v1; mantiene estado cancelado y datos hasta recuperación explícita, sin archivar ni iniciar reloj. Vista previa de estado/fecha/series/minutos-segundos y aviso de copia cancelada destino; revisión obsoleta exige elegir de nuevo. Corrige texto de límite a los 16 MiB ya vigentes. Conserva respaldos activos y guardas de permisos/conflictos/cuota. Sin migraciones ni publicación; prueba guiada y gates humanos siguen pendientes.

### MR2.3 — Originales de Live conservables (local)

[Salvar texto sin interpretar ni reparar](RECOVERY-ORIGINALS-LIVE.md): añade Live a la descarga técnica de originales, accesible desde la sesión ilegible sin desbloquear preparación ni escritura. Captura las cinco claves conocidas con ausencia explícita, preserva texto y rechaza lecturas fallidas/cambios observados sin archivo parcial. Funciona en consulta y offline preparado; no es importación normal ni reparación garantizada. Sin migraciones ni publicación; prueba guiada y gates humanos siguen pendientes.

### MR2.4 — Reintento explícito de persistencia de Live (local)

[Guardar la copia que sigue en memoria](LIVE-SAVE-RETRY.md): indicador de escritura fallida y control para reintentar sin editar series ni volver a archivar. Conserva foco del campo, datos y relojes; comprueba propiedad y revisión antes de escribir. El cierre pendiente de Live no duplica el historial ya guardado. Fallar de nuevo conserva el deshacer temporal; éxito lo cierra. Sin esquema nuevo, migración o publicación; límites de cuota/conflictos y gates humanos siguen abiertos, prueba guiada pendiente.

### MR-P1 — Apertura del asistente bajo demanda (local)

[Menor trabajo de arranque](ASSISTANT-ON-DEMAND.md): catálogo sin cargar el buscador guiado ni leer su historial opcional antes del uso; carga compartida, estado/reintento y conservación de borrador. Protege foco y filtros de Body ante navegación tardía. Módulo incluido en descarga offline; leyenda de planchas alineada con los 30 s existentes. JS inicial 47.812/50.000 bytes; CSS próximo al límite, sin ampliarlo. Sin migraciones ni publicación; prueba guiada y gates humanos abiertos.


## MR2.5 — Guardados pendientes por colección · 2026-12-11

Implementado localmente: reintento explícito de favoritos, rutinas y perfil/historial desde Datos y respaldo. Conserva borradores ante cuota, pérdida de edición o revisiones externas; cada colección se comprueba por separado, sin duplicar sesiones ni modificar formatos. No equivale a una transacción conjunta ni garantiza conservar memoria tras cerrar. Prueba guiada y puertas humanas siguen pendientes. Sin publicación.

[Alcance y criterios](PENDING-DATA-SAVES.md) · [Evidencias](pending-data-saves/VALIDATION.md).


### MR2.6 — Advertencia de salida con escrituras pendientes (local)

[Aviso nativo de mejor esfuerzo](PENDING-EXIT-PROTECTION.md): consulta pendientes de favoritos, rutinas, perfil/historial y Live antes de recargar o salir. Guardado correcto retira la condición; navegación interna y sesiones activas persistidas no la activan. No escribe durante salida ni cambia formatos. No garantiza avisos móviles ni incluye formularios sin confirmar. Prueba guiada y gates humanos pendientes; sin publicación.


### MR2.7 — Resumen de restauración vigente (local)

[Revisión actualizada antes de importar](BACKUP-REVIEW-FRESHNESS.md): si las colecciones en memoria cambian después de elegir el archivo, el primer intento actualiza el resumen sin escribir y pide revisarlo de nuevo. Conserva cancelación, guardas externas, políticas de combinación y formatos. Sin publicación; prueba guiada y gates humanos pendientes.


### MR2.8 — Diferencias de sesiones reconocibles al importar (local)

[Revisión de conflictos](BACKUP-CONFLICT-REVIEW.md): identifica sesiones con igual ID y contenido diferente, resume ambas versiones y categorías de cambio; páginas de diez, teclado y consulta sin escritura. No fusiona ni reemplaza: conserva sesiones de esta visita, sin afirmar que sean las más recientes. MR2.7 y las guardas existentes se mantienen. Sin publicación; prueba guiada y gates humanos pendientes.


### MR2.9 — Mantenimiento offline protegido ante guardados fallidos (local)

[Conservar la visita antes de mantener la descarga](PENDING-OFFLINE-MAINTENANCE.md): actualización/recarga y eliminación offline comprueban también pendientes en memoria de las cuatro colecciones. Guardas repetidas tras esperas y antes de pasos destructivos; preparar archivos estáticos, buscar versiones y respaldar siguen disponibles según condiciones existentes. No revierte mantenimiento iniciado ni cubre campos sin confirmar. Sin cambios de formato ni publicación; prueba guiada y gates humanos pendientes.


### MR2.10 — Recarga explícita protegida dentro de Edición (local)

[Revisión de memoria pendiente](PENDING-RELOAD-REVIEW.md): el control de recarga del diálogo consulta las cuatro colecciones y, ante pendientes, muestra conservar/respaldar/Live/descarte explícito antes de recargar. Mantiene aviso nativo y salida deliberada de un conflicto; no altera datos al revisar. Sin formatos nuevos ni publicación. Prueba guiada y gates humanos pendientes.


### MR2.11 — Importación independiente revisada (local)

[Perfil y sesiones con confirmación](TRAINING-IMPORT-REVIEW.md): seleccionar un archivo v1 ya no escribe; muestra cantidades, tratamiento del perfil y conflictos reutilizados. Cancelar/Escape, revisión vigente tras editar, guardas existentes y cuota recuperable. Conserva formatos y políticas de combinación, sin tocar rutinas/favoritos/Live. Módulo diferido incluido offline; sin publicación. Prueba guiada y gates humanos pendientes.


### MR2.12 — Exportación independiente segura (local)

[Copia completa e importable](TRAINING-EXPORT-SAFETY.md): perfil/historial legibles y válidos, límite real UTF-8 del archivo v1, rechazo sin truncar y ruta a integral/originales. Permite consulta, cambios en memoria y vacío legítimo; anuncia resultado sin prometer guardado físico. Módulo incluido offline, sin migraciones o publicación. Prueba guiada y gates humanos pendientes.


### MR2.13 — Borrado de entrenamiento revisado (local)

[Alcance y confirmación explícita](TRAINING-DELETE-REVIEW.md): recuento legible o aviso de original ilegible, cambios en memoria, conservar/Escape/respaldo y confirmación final sin deshacer ficticio. Cambios de contenido exigen nueva revisión; guardas existentes y claves ajenas conservadas. Módulo diferido offline; sin formatos nuevos ni publicación. Prueba guiada y gates humanos pendientes.


### MR-S4 — Respuesta del proveedor acotada (14 de diciembre de 2026, local)

[Límite durante lectura y evidencia](PROVIDER-RESPONSE-BOUNDS.md): máximo 64 KiB reales para el JSON completo, plazo compartido de 15 s, cancelación sin esperar a un productor bloqueado y rechazo de UTF-8 inválido. Fallo genérico sin propuesta parcial; motor local existente conserva revisión antes de guardar. Sin activar IA, cambiar datos, contratar servicios ni publicar. No cierra autenticación individual, cuotas distribuidas, presupuesto o revisión profesional. Prueba guiada y gates humanos pendientes.


### MR-S5 — Informe técnico mínimo para incidencias (local, 14 de diciembre de 2026)

[Revisión y descarga sin copiar entrenamientos](SUPPORT-DIAGNOSTICS.md): estados permitidos de edición/compatibilidad/lectura/guardado, sin contenido de colecciones, URLs, credenciales o envío automático. Cancelar/Escape, descarga exacta de la revisión, consulta y offline preparado; Live no inspeccionado se identifica como desconocido. No es respaldo ni certificación de integridad. Aporta preparación técnica de S7/G1; responsable, canal operado y políticas de adjuntos siguen pendientes. Datos existentes conservados, sin publicación, prueba guiada y gates humanos abiertos.


### MR3.20 — Contexto vigente al preparar y guardar propuestas (local, 14 de diciembre de 2026)

[Coherencia entre búsqueda, perfil y plan](PROPOSAL-CONTEXT.md): captura criterios al preparar, descarta respuestas demoradas con contexto distinto y vuelve a comprobar antes de guardar. Bloqueo comprensible con foco, borrador conservado y preparación explícita nueva; ajustes propios del plan siguen disponibles. No reescribe planes/historial ni añade persistencia o servicio; funciona offline preparado. Prueba guiada, validación profesional y gates humanos pendientes; sin publicar.


### MR3.21 — Cancelación explícita de preparación (local, 14 de diciembre de 2026)

[Salir de una preparación pendiente](PREPARATION-CANCELLATION.md): control visible durante carga/solicitud, aborto de mejor esfuerzo sin fallback por cancelación y descarte de continuaciones antiguas antes/después de otro intento. Foco y aviso visibles, búsqueda conservada, planes/historial/Live intactos; plazo/fallback ordinario y contexto MR3.20 mantenidos. No garantiza cancelar cómputo remoto o facturación. Sin formatos nuevos, proveedor real o publicación; prueba guiada y gates humanos pendientes.


### MR3.22 — Recuperar el último cambio de ejercicios de una propuesta (local, 14 de diciembre de 2026)

[Revisión reversible antes de guardar](PROPOSAL-UNDO.md): quitar/sustituir con deshacer de un paso, valores y orden conservados; nombre y días posteriores no se restauran. Otro ajuste de ejercicios, preparación/cancelación o guardado cierra la copia temporal; criterios obsoletos se rechazan. Estado vacío explicado y guardado vacío bloqueado. Módulo bajo demanda incluido offline, sin persistencia nueva, dependencias o publicación. Prueba guiada y gates humanos/profesionales pendientes.
