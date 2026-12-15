# Seguridad, privacidad y confianza

> **Revisión técnica del candidato — 15 de diciembre:** cabeceras/CSP y entradas verificadas localmente; riesgo de redirección en la pasarela opcional reproducido y corregido con `redirect: 'error'`. [Evidencia específica](technical-release/security-review/checks.json). Sin publicación ni datos personales. Las filas iniciales S1–S8 son históricas; las actualizaciones posteriores y esta revisión determinan su estado actual. Correo/suplencia pendientes; la propietaria asume atención inicial. R7 sigue al final.


Auditoría de código: 10 de diciembre de 2026. Alcance: aplicación local, pasarela opcional de IA, respaldo y distribución estática. No es una certificación, prueba de penetración ni dictamen legal. Las garantías descritas corresponden al código inspeccionado; su despliegue debe comprobarse por separado.

## Datos y límites de confianza

| Dato | Ubicación actual | Riesgo / control existente |
| --- | --- | --- |
| Favoritos | `fitfinder.favorites.v1`, localStorage | Mismo origen, perfil del navegador; sin cuenta ni cifrado de aplicación. IDs filtrados por catálogo. |
| Rutinas, grupos, agenda | `src/state/routines.ts`, localStorage | Límite de rutinas/validación; escritura de colección completa. |
| Preferencias, precaución, sesiones, cargas, esfuerzo y notas | `src/state/training.ts`, localStorage | Validación estructural, fechas civiles, máximo 1000 sesiones; datos potencialmente sensibles. No enviar notas o historial al proveedor actual. |
| Sesión activa | `src/state/live-workout.ts` | Revisión/id contra cambios de otra pestaña; recuperación/exportación independiente. |
| Respaldo JSON | Archivo elegido/descargado por usuario | Texto sin cifrado, puede contener notas y perfil. Aviso de conservar privado; límite 1 MB y validación previa. |
| Recursos offline | Cache Storage | Lista estática con integridad; API y URLs arbitrarias excluidas. No equivale a respaldo de datos. |
| Acceso IA | Campo temporal del formulario | Token compartido de prueba, no cuenta; clave del proveedor solo en servidor. |
| Proveedor opcional | Servicio externo configurado por propietario | Consulta y preferencias mínimas, catálogo elegible; requiere autorización de cuenta, presupuesto y política de tratamiento. |

Evidencia: [storage](../src/services/storage.ts), [training](../src/state/training.ts), [live](../src/state/live-workout.ts), [backup](../src/services/backup.ts), [panel de respaldo](../src/components/backup-panel.ts), [worker](../src/offline/worker.js), [gateway](../server/workout.mjs).

## Riesgos priorizados

| ID | Gravedad | Hallazgo verificable | Criterio de aceptación / dependencia |
| --- | --- | --- | --- |
| S1 | Alta | La auditoría inicial encontró snapshot antes de corregir series/metadatos, pero no antes de guardar perfil, registrar, importar o borrar historial. Una pestaña antigua puede sobrescribir datos nuevos. | Unificar rechazo de escrituras obsoletas antes de mutar memoria; pruebas con dos stores intercalados, eliminación externa y lectura fallida. Conservar recuperación en memoria por cuota. Revisar diff de la etapa para confirmar cobertura final. |
| S2 | Alta | Rutinas/favoritos escriben colecciones completas; protección entre pestañas no uniforme. | Ampliar control de concurrencia y conflictos; probar arrastre/importación/undo. S1 no elimina este riesgo. |
| S3 | Alta | Importación integral valida todo antes, pero persiste entrenamiento/favoritos/rutinas en claves separadas. No hay transacción conjunta. | Diseñar migración con rollback recuperable o almacenamiento transaccional; simular fallo en cada escritura. No anunciar importación atómica persistente. |
| S4 | Alta comercial | Datos ligados al navegador, borrado/cuota/perfil privado/cambio de dispositivo pueden perderlos. | Explicar alcance antes de primera sesión; probar restauración; Cloud autenticada con aislamiento por usuario y recuperación antes de prometer sincronización. |
| S5 | Alta si IA pública | Token compartido y límites 10/minuto, 2 concurrentes **por proceso**, no distribuidos. | Mantener acceso de prueba; autenticación individual, cuotas compartidas, presupuesto y auditoría de autorización antes de habilitar público. |
| S6 | Media | `vercel.json` solo declara encabezados del SW; no política CSP/frame/referrer para toda la app en el repositorio. | Medir encabezados efectivos; probar política compatible con módulos, PDF y SW antes de aplicarla; no atribuir al hosting controles no verificados. |
| S7 | Media | No sistema documentado de incidentes, vulnerabilidades/dependencias, retención remota o solicitud de privacidad. | Responsable y canal de reporte; inventario de proveedores; simulacro restauración e incidente; aviso de privacidad adaptado por asesoría a mercados reales. |
| S8 | Media | Respaldo puede fallar por 1 MB aun con sesiones válidas bajo límite 1000; notas aumentan tamaño. | Prueba de crecimiento real; ofrecer exportación recuperable sin truncar registros, aviso temprano de capacidad. |

S1 es la etapa local seleccionada: se extiende el snapshot existente a guardar perfil, registrar, importar y borrar, y se muestra el conflicto exacto sin descartar el borrador. Su evidencia local se registra en Market Readiness; la revisión adicional comprobó el orden previo a escrituras de importación y la preservación de memoria. Se conserva borrado explícito del JSON corrupto original solo si su texto no cambió; acceso bloqueado o cambio posterior impiden borrarlo. Protege el historial que alimenta Live, Progress, Body y comparaciones. Un chequeo previo en localStorage reduce sobrescrituras comunes, pero **no constituye bloqueo atómico entre procesos**. Para garantías fuertes se requiere almacenamiento transaccional/protocolo de concurrencia. No presentar esa mejora como sincronización cloud.

## Controles existentes y evidencia práctica pendiente

La pasarela comprueba Bearer en tiempo constante, origen exacto, JSON, tamaño 8 KB, preferencias y catálogo elegible; limita tiempo 15 s y respuesta a 64 KiB durante la lectura (MR-S4 local). Los logs contienen ID, duración, resultado y tokens reportados, sin consulta deliberada. MR-S4 cancela la lectura al superar el límite real en bytes; no habilita proveedores ni resuelve cuotas distribuidas o presupuesto.

Las vistas inspeccionadas usan plantillas estáticas y `textContent` para nombres/notas de usuario; esto reduce inyección en esos caminos, pero no sustituye una revisión exhaustiva de todos los sinks HTML. Las dependencias usan lockfile y CI con Node 22, unidad, Chromium/WebKit y presupuestos; no se inspeccionaron secretos del entorno ni se hizo escaneo externo invasivo.

La auditoría inicial encontró una importación de Google Fonts en `src/styles/main.css`. [MR-S3](LOCAL-TYPOGRAPHY.md) la sustituye localmente por WOFF2 propios con licencias y reduce CSP a fuentes del mismo origen; incorpora esas fuentes al modo offline y conserva fallback. Falta verificar esta entrega en producción tras autorización; inventario de hosting y proveedor opcional, política comercial y demás riesgos siguen abiertos. No se añadió telemetría en esta etapa.

No se ha verificado borrado remoto porque no existe cuenta cloud operativa. Borrar «Mi espacio» borra esa clave, no equivale a borrar rutinas, favoritos, sesión activa, descargas JSON o cache estática. El aviso al usuario debe distinguirlos.

## Puertas de lanzamiento

**Beta privada local:** advertencia clara de almacenamiento, respaldo/restauración ensayados, correcciones sin pérdida, reporte de errores sin adjuntar datos por defecto, revisión de contenido fitness, consentimiento independiente para proveedor, matriz móvil/accesibilidad con límites declarados. No VoiceOver; pruebas físicas de teclado/rotación/pinza omitidas por petición del usuario siguen sin evidencia.

**Lanzamiento de pago:** resolver S1–S5 según alcance vendido, autenticación/propiedad en servidor si hay Cloud, eliminación/exportación por usuario, revisión legal del aviso según jurisdicción y destinatarios, revisión de seguridad independiente y respuesta a incidentes. No prometer cumplimiento normativo por tener un checkbox.

Métricas operativas propuestas, no medidas actuales: 0 pérdidas de sesiones reproducibles; 100% de escenarios de restauración de referencia; porcentaje de finalizaciones que persisten; conflictos rechazados sin sobrescritura; incidencias de cuota. Recoger métricas solo con diseño de privacidad y autorización; no incorporar telemetría externa en esta etapa.

## Documentación vinculada

[Arquitectura IA](AI-ARCHITECTURE.md), [configuración técnica histórica](IA-CONFIGURACION.md), [respaldo integral](RESPALDO-INTEGRAL.md), [offline](OFFLINE-READY.md). Este documento es el registro transversal de riesgos; los anteriores conservan detalles de implementación. Sus afirmaciones históricas sobre falta de SW y respaldos separados quedaron superadas por Offline Ready y Respaldo integral.

### Comprobaciones estáticas de esta etapa

`git ls-files .env*` solo devolvió `.env.example`; `.gitignore` excluye `.env*` con esa excepción. Una búsqueda restringida de patrones de claves privadas/tokens comunes no devolvió rutas en código inspeccionado; no es un escáner completo de secretos ni revisa todo el historial Git. No se mostraron credenciales. La búsqueda de CSP, Referrer-Policy, X-Frame-Options y Permissions-Policy en configuración/código no encontró políticas declaradas; no determina los encabezados efectivos que pueda añadir Vercel. `package-lock.json` existe y CI usa `npm ci`; el coordinador ejecutó `npm audit --omit=dev --json` y `npm audit --json` el 10 de diciembre: ambos informaron cero vulnerabilidades conocidas por ese registro. No es garantía de ausencia de CVE, revisión de código de dependencias ni escaneo de producción. Evidencia en `market/npm-audit-production.json` y `market/npm-audit-all.json`.


## Actualización MR2 — local, sin publicar

[Integridad y portabilidad recuperable](DATA-PORTABILITY.md) aporta snapshot uniforme en rutinas/favoritos (S2), commit por journal con vista completa y recuperación de restauraciones (S3) y respaldos de 16 MiB por archivo/partes hasta 64 MiB (S8). Descarga de originales ante corrupción y bloqueo del mantenimiento offline mientras hay restauración pendiente. No afirmar resueltos CAS entre procesos, cuotas físicas o corrupción arbitraria. IndexedDB/serialización de escritores sigue como dependencia de garantías fuertes; no hay Cloud. El journal contiene datos personales en texto local y se incluye en la descarga privada de originales, nunca en caché estática ni proveedor. Las filas de auditoría inicial conservan su contexto histórico; esta sección y DATA-PORTABILITY describen el estado local nuevo.


## Actualización MR2.1 — exclusión nativa local

[Write Access](WRITE-ACCESS.md) cierra la carrera de snapshots entre instancias actualizadas con una editora nativa por origen. El adaptador deniega por defecto; stores rechazan antes de mutar memoria. Sin API/contexto seguro: consulta y respaldo, sin escritura. S2/S3 ya no dependen solo de snapshots en estos participantes. Persisten versiones antiguas no cooperativas, cuotas, corrupción y pérdida del dispositivo; la transición exige cerrar instancias anteriores. No es una barrera contra scripts del mismo origen ni aislamiento de cuentas.

## MR3.5 — Notificaciones locales opcionales

El worker de `/series-alerts/` muestra avisos genéricos: no recibe ni guarda ejercicios, sesiones, cargas, nombres o respaldos. No hay suscripción Push, endpoint externo ni envío a un backend. La preferencia de activación dura la visita; el permiso del navegador y el registro del worker pueden persistir y se administran en sus ajustes. El modo offline sigue separado y explícito. Solo la editora puede confirmar el vencimiento; vigencia y propiedad se verifican de nuevo antes del intento de entrega. El aviso no es evidencia de ejercicio realizado ni entrega garantizada. Alcance, límites y evidencia en [MR3.5](BACKGROUND-SERIES-ALERTS.md).

### MR-S1 — Protección del navegador (local, sin publicar)

[Cabeceras verificadas localmente](BROWSER-SECURITY.md): CSP activa y controles de marcos, referencia, tipos y permisos, compartidos por configuración Vercel y preview de pruebas. Versión offline incluye cabeceras para renovar respuestas almacenadas al actualizar. No cambia datos ni esquemas; sin reportes remotos. S6 tiene mitigación local, no cierre de producción: pendiente verificar cabeceras efectivas y transición offline después de una publicación autorizada. Prueba guiada y gates profesionales/humanos siguen pendientes.

### MR-S2 — Auditoría de dependencias como control obligatorio (local)

[Política e informe](DEPENDENCY-SECURITY.md): consulta oficial sin alertas conocidas; comando con desarrollo incluido y umbral moderado, preparado tras `npm ci` en Actions y antes del build de Vercel. Registro inaccesible falla sin aprobar; no cambia versiones, lockfile, datos o frontend. Aporta un control de S7, no auditoría independiente ni cierre de incidentes. Ejecución remota pendiente de publicación autorizada; prueba guiada y gates humanos pendientes.


### MR2.3 — Copia técnica de originales de Live (local)

[Conservación sin reparación](RECOVERY-ORIGINALS-LIVE.md): el archivo privado de originales añade Live a las cuatro claves anteriores. Lectura directa y comprobación repetida, sin normalización ni escritura; fallo o cambio observado impiden copia parcial. El importador normal lo rechaza. No incluye cambios solo en memoria ni representa snapshot atómico. Canal y responsable de soporte, revisión independiente y prueba guiada siguen pendientes; sin envío automático ni publicación.


## MR2.13 — Borrado local con revisión explícita (14 de diciembre de 2026)

[Alcance y evidencia local](TRAINING-DELETE-REVIEW.md): se revisan perfil, cantidad de sesiones/series y fechas antes de una segunda confirmación irreversible. Un original ilegible no se presenta como vacío. Cancelar conserva datos; el servicio mantiene sus guardas de propiedad y revisión. No se crean papelera ni respaldo automático oculto, no se borran claves de rutinas/favoritos/Live ni archivos descargados. No equivale a borrado remoto o forense. Sin publicación; validación humana pendiente.


### MR-S4 — Respuesta del proveedor acotada (14 de diciembre de 2026, local)

[Límite durante lectura y evidencia](PROVIDER-RESPONSE-BOUNDS.md): máximo 64 KiB reales para el JSON completo, plazo compartido de 15 s, cancelación sin esperar a un productor bloqueado y rechazo de UTF-8 inválido. Fallo genérico sin propuesta parcial; motor local existente conserva revisión antes de guardar. Sin activar IA, cambiar datos, contratar servicios ni publicar. No cierra autenticación individual, cuotas distribuidas, presupuesto o revisión profesional. Prueba guiada y gates humanos pendientes.


### MR-S5 — Informe técnico mínimo para incidencias (local, 14 de diciembre de 2026)

[Revisión y descarga sin copiar entrenamientos](SUPPORT-DIAGNOSTICS.md): estados permitidos de edición/compatibilidad/lectura/guardado, sin contenido de colecciones, URLs, credenciales o envío automático. Cancelar/Escape, descarga exacta de la revisión, consulta y offline preparado; Live no inspeccionado se identifica como desconocido. No es respaldo ni certificación de integridad. Aporta preparación técnica de S7/G1; responsable, canal operado y políticas de adjuntos siguen pendientes. Datos existentes conservados, sin publicación, prueba guiada y gates humanos abiertos.

## Revisión local de seguridad — 15 de diciembre de 2026

Base inspeccionada `372db2d3a12f3e802fe376bbc6f113c430ef8b47`. Se revisaron configuración Vite/Vercel, puntos de inserción HTML, importación de respaldos, gateway y lector de respuestas; se ejercitaron contextos vacíos Chromium/WebKit y servidores efímeros en loopback. No se leyeron archivos `.env` personales, datos del navegador, respaldos humanos o secretos del hosting. No se activaron proveedores, cuentas, Cloud, pagos o envíos de soporte.

### Hallazgo reproducido y corrección mínima

**S9 — Reenvío por redirección del proveedor, condicional al uso del gateway.** La petición del servidor al endpoint configurado utilizaba el comportamiento de redirección por defecto de fetch. Un proveedor que devolviera una redirección 307 podía hacer que la petición de consulta/preferencias continuara hacia otra URL. La autorización inicial y el origen del cliente no evitan este salto posterior. El cliente no elige el endpoint: no se declara un SSRF arbitrario explotable desde cualquier consulta. Tampoco se afirma que una clave Authorization cruzara de origen: fetch puede retirarla; el cuerpo de la consulta es el dato que debe permanecer en el destino acordado.

Se reprodujo contra dos servidores HTTP locales con token, clave, modelo y consulta ficticios: la prueba esperaba cero peticiones en el destino redirigido y observó una. [Fallo previo](technical-release/security-review/redirect-before.log). No se observó explotación real ni comunicación con terceros.

Corrección en `server/workout.mjs`: `redirect: 'error'` en la petición al proveedor. Una redirección falla ahora sin visitar su destino; el gateway responde con el error genérico 502 existente y el cliente conserva su alternativa local. Un proveedor legítimo debe configurarse con su URL final, no depender de una redirección. No cambia frontend, esquema, claves persistidas ni dependencias.

La nueva regresión `tests/gateway-redirect.test.mjs` usa el transporte HTTP real local; exige cero peticiones en el destino y ausencia de consulta/clave en respuesta y logs. Los tests existentes verifican autorización/origen, entrada inválida/tamaño, catálogo/equipo, límites por proceso y cancelación por respuesta excesiva. [17 pruebas específicas de lógica aprobadas](technical-release/security-review/unit.log). No hay prueba de calidad de un modelo real.

### Controles de navegador e importación ejecutados

[12 pruebas específicas de navegador aprobadas](technical-release/security-review/browser.log), seis por motor:

- Cabeceras HTTP efectivas del preview comparten la política general preparada en Vercel. JavaScript inline y conexiones ajenas bloqueados; marco del mismo origen rechazado; la descarga offline conserva CSP y permite navegación legítima.
- Un respaldo sintético contiene etiquetas HTML/eventos en nombres y notas y claves especiales `__proto__`/`constructor`. La vista previa y las rutinas conservan texto literal; no se crean imágenes con onerror, no se ejecuta el marcador y no se contamina el prototipo. Tras recargar/exportar se conservan nombres/notas y se omiten campos raíz ajenos al formato.
- JSON null, favoritos desconocidos y carga negativa no producen vista previa importable ni cambios parciales en las colecciones sintéticas existentes.
- Una respuesta inválida del proveedor simulado ofrece alternativa local sin guardar ni transmitir a un tercero real.

No se relajan CSP, límites de importación ni presupuestos. `style-src 'unsafe-inline'` permanece por estilos actuales; no autoriza JavaScript inline. Los sinks HTML inspeccionados contienen plantillas estáticas, catálogo/atlas controlados o texto insertado mediante APIs de texto; esta revisión no prueba matemáticamente todos los flujos futuros ni elimina la necesidad de revisar nuevos sinks.

### Escaneo acotado y configuración

[checks.json](technical-release/security-review/checks.json): 453 archivos de texto seguidos por Git inspeccionados con patrones de claves privadas y tokens comunes, sin coincidencias; solo `.env.example` está versionado. El dist existente no contiene `.env` ni source maps. No se inspeccionó todo el historial Git, secretos reales del entorno, cada dependencia o un sistema remoto; no confundirlo con un escáner exhaustivo o certificación independiente. El lockfile no cambió.

Esta ejecución no vuelve a consultar vulnerabilidades del registro en los tests específicos. La puerta completa Node 22 posterior al commit guarda su propia auditoría y resultados exactos en `validation-results/release/report.json`; comprobar siempre que coincida con el SHA de publicación. Los 17/12 anteriores son la ejecución enfocada, no el total de la suite ni resultados de producción.

### Riesgos que no quedan cerrados

| Riesgo | Estado tras esta revisión | Condición futura |
| --- | --- | --- |
| S9 redirección | Corregido localmente y regresión aprobada | Probar/proteger URL final de proveedor antes de habilitar servicio; no se activa ahora |
| S6 cabeceras | Política local ejercitada, incluida CSP en offline | Confirmar cabeceras del despliegue real con autorización; el hosting no se validó aquí |
| S4 persistencia | Datos locales y archivos sin cifrado de aplicación | No prometer recuperación de dispositivo o sincronización por existir respaldo |
| S5 gateway público | Bearer compartido y cuotas/concurrencia por proceso; sin corte de gasto distribuido | Mantener no público; auth/propiedad/cuotas/costos/evaluación autorizados antes de ofrecerlo |
| Lectura de entrada del gateway | Límite de 8 KiB; los 15 s propios se aplican al proveedor, no a todo el tiempo de subida del cliente | Antes de servicio público definir límite de lectura/timeout de plataforma y probar clientes lentos; no afirmar resistencia DoS global |
| S7 operación | Diagnóstico mínimo y protocolos; atención inicial de propietaria, sin canal/suplencia activos | No recoger adjuntos humanos ni anunciar soporte atendido antes de aprobar y ensayar canal |
| Contenido/accesibilidad | Sin revisión profesional por decisión de la propietaria y con exclusiones R6 | No sustituir validaciones humanas por estos tests; R7 permanece al final |

Esta revisión no es un pentest independiente ni aprobación legal/comercial. No se usaron VoiceOver ni dispositivos físicos. La siguiente actividad técnica posible es medir módulos diferidos o ensayar cargas sintéticas prolongadas; no hay motivo para habilitar IA o publicar por haber cerrado esta corrección.

### Preferencia visual opcional — Library/Anatomy piloto local

`training.visualModel` es opcional (`neutral|male|female`), no declara sexo/género y no se usa en prescripción o filtros de acceso. Leer legado no escribe; seleccionar usa las guardas de propiedad/frescura/cuota del store existente. Se exporta con perfil/sesiones y respaldo multipartes; la restauración fusionada preserva la elección actual. No se introduce otra key, transacción o servicio remoto. No se envía este campo a un proveedor ni se activa IA externa. Los archivos siguen siendo privados; las versiones antiguas pueden descartar el campo al editar. [Alcance, pruebas y límites](EXERCISE-LIBRARY-PRO.md).
