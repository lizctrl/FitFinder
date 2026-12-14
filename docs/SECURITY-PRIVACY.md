# Seguridad, privacidad y confianza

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
