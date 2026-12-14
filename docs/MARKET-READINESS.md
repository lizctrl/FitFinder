# FitFinder — preparación comercial

> **Corte consolidado del 14 de diciembre de 2026:** [revisión de lanzamiento](RELEASE-READINESS.md), sobre producto local `530c99d`, sin publicar. Distingue evidencia técnica, pendientes humanos y estado remoto no verificado. Por decisión de la propietaria, la prueba guiada personal queda como último paso de preparación contigo; no se solicita ni inicia ahora. Los apartados anteriores conservan su contexto histórico.

Auditoría del **10 de diciembre de 2026**, zona America/Costa_Rica. Base publicada `d7f8062`; esta etapa se desarrolla localmente y no autoriza publicación ni costos. Documento rector del diagnóstico; [estrategia](PRODUCT-STRATEGY.md), [roadmap](MASTER-ROADMAP.md), [benchmark](COMPETITIVE-BENCHMARK.md), [diseño](DESIGN-SYSTEM.md), [seguridad](SECURITY-PRIVACY.md), [IA](AI-ARCHITECTURE.md), [beta](BETA-LAUNCH-PLAN.md) y [negocio](BUSINESS-MODEL.md) son sus decisiones vinculadas.

## Dictamen

**Producto web funcional en fase de consolidación; no listo para lanzamiento comercial internacional.** Cuenta con recorrido operativo de fuerza, recursos visuales propios y amplia analítica local. Faltan validación con usuarios, revisión profesional del contenido, garantías suficientes de recuperación/continuidad, privacidad y soporte comercial. Estar publicado y pasar pruebas no demuestra retención, seguridad integral ni disposición a pagar.

La siguiente prioridad elegida es **MR1: confianza en el entrenamiento**. Se resuelve una sobrescritura reproducible del historial desde pestañas obsoletas y se explican alcance local y recuperación. No añade otra sección funcional ni promete Cloud.

## Método y alcance real

Inspección de configuración, árbol de código, stores, componentes, motor local, gateway, respaldos, worker, pruebas y documentación histórica; revisión de la app publicada en navegador integrado (Explorar y Mi espacio, sin escrituras), más revisión local y E2E sintéticos de la etapa. Tres agentes reales aportaron investigación comercial, seguridad/IA y UX/accesibilidad/fitness; no constituyen revisiones profesionales humanas ni auditoría legal.

El análisis estático identifica implementaciones y riesgos; las pruebas ejercitan escenarios determinados. No se auditó cada posible combinación de datos, todos los dispositivos, el proveedor real de IA, infraestructura privada ni mercado mediante entrevistas. No se usa VoiceOver; teclado físico iPhone/rotación/pinza omitidos previamente permanecen sin validar. Nunca presentar WebKit emulado como teléfono físico.

## Inventario verificable

| Área | Realmente disponible | Incompleto / riesgo y evidencia |
| --- | --- | --- |
| Biblioteca/anatomía | 20 ejercicios, filtros/favoritos, instrucciones, ilustraciones responsive, atlas frontal/posterior 7 grupos | Sin biblioteca profesional audiovisual ni revisión fitness/anatomía firmada. El modelo de series solo registra repeticiones/carga: no representa segundos de isométricos como Plancha; requiere evolución semántica antes de vender cobertura completa. `src/data/exercises.ts`, `docs/ILUSTRACIONES-ANATOMICAS.md` |
| Planificación | Rutinas, grupos por día, agenda mensual, arrastre/alternativa, PDF ilustrado | Modelo flexible, aún no programa revisado. Concurrencia en rutinas pendiente. `src/state/routines.ts`, `docs/AGENDA-MENSUAL.md` |
| Mi espacio | Perfil optativo, propuesta editable, registro real, agenda conectada | Reglas deterministas; primera sesión/longitud del espacio no validadas con usuarios. `src/components/training-hub.ts` |
| Entrenamiento | Live por serie, kg/lb, descanso, pausa/interrupción, resumen, confirmación, recuperación | Avisos en fondo no garantizados; finalizar depende del almacenamiento. `src/state/live-workout.ts`, `docs/LIVE-WORKOUT.md` |
| Historial | Diario, corrección agregada/por serie/metadatos, cancelar, undo de visita, repetir y comparar | Undo no permanente; datos de visita pueden perderse al cerrar. `docs/DIARIO-ENTRENAMIENTOS.md`, `DATOS-DE-SESION.md`, `COMPARAR-SESIONES.md` |
| Progress/Body | Series/reps/volumen/cargas/PR, filtros, heatmap, distribución de actividad y comparación real | No biometría ni recuperación fisiológica; catálogo/grupo principal limita interpretación. `src/assistant/progress-analytics.ts`, `body-analytics.ts` |
| Portabilidad | JSON integral v2 + v1, validación/preview, sesiones activas aparte | Texto sin cifrar; 1 MB; persistencia multiclave no atómica. `src/services/backup.ts`, `docs/RESPALDO-INTEGRAL.md` |
| Offline/PWA | Descarga opt-in estática, integridad/reparación, apertura offline, protección de actualizaciones | Cache no respalda datos; PDF/IA remota necesitan red. Manifest no prueba app nativa/instalación física. `src/offline/worker.js`, `docs/OFFLINE-READY.md` |
| Cloud/cuentas | No implementadas | No auth individual, sincronización, recuperación de cuenta ni servidor de datos de entrenamiento |
| IA | Motor local + endpoint opcional validado, confirmación humana | No Coach autónomo ni proveedor real evaluado; token compartido solo pruebas. `server/workout.mjs`, `docs/AI-ARCHITECTURE.md` |
| Calidad/seguridad | TS, CI, tests, presupuestos, validación de datos, recursos diferidos | Sin auditoría WCAG/penetración integral, riesgo de concurrencia y operación. Ver `SECURITY-PRIVACY.md` |
| Negocio | Web publicada e identidad Signature | Sin cohorte, funnel, métricas de campo, pagos, soporte comercial o revisión legal acreditados |

## Arquitectura y datos

Vite/TypeScript sin framework UI, estado por stores y render imperativo; componentes pesados/analítica/PDF diferidos. `localStorage` es fuente de verdad por origen/navegador; copias defensivas/validadores protegen contratos, pero no hay transacciones, lock compartido ni sync. IndexedDB transaccional es una opción de MR2, no trabajo ya realizado. Modelo incluye detalle de sets y compatibilidad agregada, fechas civiles y kg canónicos; no convertir datos agregados en exactitud inventada.

La pasarela de IA es opcional y separada; no almacena historia en Cloud. Dependencias pequeñas, lockfile y Node 22 en CI. Los presupuestos iniciales dejan poco margen: nuevas superficies deberán diferirse/reutilizarse. No aumentar límites para esconder crecimiento.

## Evidencia publicada e histórica

[Producción](https://fit-finder-coral.vercel.app/) inspeccionada en navegador integrado: catálogo completo y Mi espacio vacío muestran biblioteca y circuito de acciones; no se introdujeron fixtures ni modificaron datos reales. Base de publicación previa: [Actions #27 correcto](https://github.com/lizctrl/FitFinder/actions/runs/48715065922), [Vercel Ready](https://vercel.com/virtual-buddy/fit-finder/DJubchuAd52KUXCzeiG2tq1JauJN), 18/18 recorridos aislados de producción en la verificación anterior. [Acta conservada](releases/comparison-production.json). Esta auditoría no repite una publicación ni atribuye MR1 a producción.

[ETAPAS](ETAPAS.md) es archivo histórico; sus descripciones no equivalen a aceptación comercial. Se corrige el estado de Comparar sesiones, ya publicado. MASTER-ROADMAP pasa a gobernar prioridades nuevas, evitando nueve planes duplicados.

## MR1 — entrega local

- Reutiliza comparación con el último snapshot persistido antes de **guardar perfil, registrar, importar y borrar**; correcciones usan la misma guarda. Bloquea si otra pestaña cambió el disco o la lectura falla, antes de mutar el borrador.
- Conserva memoria si falla la cuota y permite exportar esa visita (campos sin confirmar excluidos); ante conflicto no recarga ni fusiona automáticamente, explica exportar antes de recargar. Una copia de visita puede ser antigua: no sustituir con ella datos nuevos sin revisar.
- Formularios y respaldo integral muestran el motivo real; guardan entradas/selección para revisión. El respaldo se rechaza antes de añadir favoritos/rutinas si training detecta conflicto.
- Junto al siguiente paso se indica almacenamiento por navegador y enlace a respaldo; sección de privacidad explica falta de cuenta/sync y riesgo al borrar navegador.

Límite preciso: snapshot previo no es compare-and-swap atómico; carreras simultáneas estrictas y mutaciones de rutinas/favoritos siguen pendientes. El borrado explícito de JSON corrupto original se conserva comparando el texto ilegible observado; si cambió o el acceso está bloqueado, se rechaza. No se cambia schema, catálogo, cálculos ni proveedor. Ver pruebas y capturas al cierre de esta etapa.

## Puertas y próximos compromisos

P0: cerrar S2/S3/S8 y demostrar restauración completa; profesional fitness designado revisa contenido; observación del circuito y canal de incidencias antes de ampliar beta. P1: mejorar fricción con evidencia y cerrar accesibilidad verificable. Antes de cobrar continuidad, Cloud/auth/propiedad/recuperación operativas y costo autorizado; definir aviso/soporte y mercados con asesoría pertinente. No invitar, contratar, publicar ni habilitar IA pagada desde este plan.

Métricas actuales de mercado: **desconocidas**. Métricas propuestas y umbrales en BETA-LAUNCH-PLAN; pérdida silenciosa bloquea expansión incluso con tests verdes. El objetivo comercial es uso repetido y confianza, no un contador de funcionalidades.

## Validación final de MR1

Compilación local final, sin publicación ni cambios a datos personales de producción. [Resumen reproducible](market/validation-summary.json).

| Comprobación | Resultado final | Límite de interpretación |
| --- | --- | --- |
| `npm test` | **151/151**, cero fallos/skips | Validación de contratos/cálculos; no eficacia fitness |
| `npx playwright test` | **154/154**, sin retries; 1,1 min | Chromium escritorio y WebKit iPhone 13 emulado, datos aislados |
| Nuevos recorridos de datos | **16/16** dentro de la suite | Perfil/registro/importar/borrar/backup obsoletos, recuperación exportable, teclado/320 px/alto contraste y JSON corrupto |
| Carga local | **6/6**, 7,2 s | Laboratorio aislado, no métricas de campo ni iPhone físico |
| TS/Vite/offline | Aprobado | 98 recursos estáticos, 2.514.539 bytes; versión `47520c3a26c8d8bc` |
| Presupuesto inicial gzip | JS **49.834 / 50.000**; CSS **21.147 / 22.000** bytes | Solo 166 bytes de margen JS: diferir/reorganizar antes de crecer, no elevar límite sin decisión |
| `npm audit` producción y completo | **0 vulnerabilidades conocidas reportadas** | Avisos disponibles en npm al consultar; no certificación de seguridad |
| Documentación/diff | 9 documentos estratégicos, enlaces locales correctos, `git diff --check` limpio | Riesgos externos y humanos siguen abiertos |

Las primeras ejecuciones nuevas revelaron carreras en el **test** al alternar un panel que la navegación ya abre y al recargar la misma URL en WebKit. Se corrigieron esperas/navegación, sin ocultar fallos mediante retries. La revisión adicional añadió conservación del borrado explícito de JSON corrupto y aclaró que exportar excluye campos no confirmados. La suite final anterior es posterior a esos cambios.

### Capturas reales y revisión visual

Datos **sintéticos QA**, origen local `127.0.0.1:5196`, sin fixtures en el navegador compartido de producción. Las dos vistas de Mi espacio se revisaron en navegador integrado con viewport solicitado 1440×1000 y 390×844. Se comprobó el enlace por teclado y se restituyó el viewport. No se retocaron esas capturas.

![Mi espacio: alcance local y acceso a respaldo](market/home-desktop.jpg)

[Mi espacio móvil](market/home-mobile.jpg) · [Conflicto de registro en Chromium](market/protected-chromium-desktop.png) · [Conflicto de registro en WebKit móvil emulado](market/protected-webkit-mobile.png).

Las capturas de conflicto son del formulario completo en E2E aislado; se ocultaron únicamente `.site-header,.skip-link` durante la captura para evitar solapamiento de elementos fijos. No representan pantalla completa ni teléfono físico. Se revisaron mensaje, entradas preservadas y acciones. Los números QA no son estadísticas de uso real.

### Archivos de la etapa

Código: `src/state/training.ts`, `src/services/storage.ts`, `src/components/training-hub.ts`, `src/components/backup-panel.ts`, `src/styles/premium.css`. Pruebas: `tests/training.test.mjs`, `e2e/data-safety.spec.ts`. Estrategia: los nueve documentos enlazados al inicio. Integración documental: README, ETAPAS, EVOLUCION-2026-12, COMPARAR-SESIONES; evidencia en `docs/market/` y acta histórica de publicación en `docs/releases/comparison-production.json`.

MR1 queda **validado localmente y preparado para publicar mediante autorización posterior**. No transforma el producto en comercialmente listo ni cierra S2–S8. La próxima etapa propuesta es MR2: integridad y portabilidad completas; beta y revisión profesional mantienen sus puertas explícitas.


## Actualización MR2 — local, sin publicar

La siguiente etapa autorizada implementa [integridad y portabilidad recuperables](DATA-PORTABILITY.md): guardas de favoritos/rutinas, restauración con journal duradero, recuperación offline, archivos por partes y originales protegidos. Conserva schema v1/v2 y correcciones existentes. Reduce S2/S3/S8 sin prometer exclusión atómica entre procesos ni aumentar cuota del navegador; todavía no hay aceptación comercial. La evidencia final de esta etapa se mantiene en `docs/portability/validation-summary.json`; los resultados MR1 anteriores son históricos.


## Actualización MR2.1 — local, sin publicar

[Una pestaña editora](WRITE-ACCESS.md) añade exclusión nativa con Web Locks para instancias actualizadas del mismo origen, consulta/respaldo sin propiedad, traspaso explícito y bloqueo seguro sin API. Snapshots preservados para datos antiguos; Live y journal operan bajo propiedad. El riesgo de escritores simultáneos participantes queda controlado; no se afirma compatibilidad segura con código antiguo que ignore el protocolo ni sincronización cloud. Cerrar pestañas antiguas es una puerta de transición antes de publicación.

## Avance local MR3.1 — 11 de diciembre de 2026

[Contenido y primera sesión](EXERCISE-CONTENT-REVIEW.md): inspección editorial de las 20 fichas, aclaraciones de equipo/recorrido, guía inicial conectada a Live y respaldo, y limitación temporal visible. No publicado. Revisión profesional, duración tipada por serie y validación observada de activación pendientes; no declarar MR3 ni beta cerradas.

## Avance local MR3.2 — segundos por serie

11 de diciembre de 2026: [duración de planchas](DURATION-PER-SET.md), sin publicación. Tiempo explícito por serie en planes, Live, corrección/deshacer, respaldo, PDF y analítica separada. No convierte historia anterior ni genera volumen/récords de carga a partir de segundos. No cierra revisión profesional ni validación de usuarios de MR3.

## Avance local MR3.3 — cronómetro de planchas

11 de diciembre de 2026: [cronómetro por serie](SET-TIMER.md), sin publicar. Una medición pendiente por entrenamiento, pausa/continuación, aplicación explícita de segundos, recuperación pausada y copia activa detenida. No modifica valores manuales ni historia al iniciar; conserva formatos anteriores y guardas entre pestañas. No cierra revisión profesional ni beta observada.

## Avance local MR3.4 — cuenta atrás y aviso

11 de diciembre de 2026: [cuenta atrás de planchas](SET-COUNTDOWN.md), sin publicar. Objetivo por ejecución, pausa y recuperación, final visual, sonido/vibración opcionales y marcador de aviso bajo exclusión de escritor. No completa series ni modifica valores manuales al vencer. Conserva cronómetros, registros y respaldos anteriores. Sin garantía de alarma del sistema ni revisión profesional implícita.

## Avance local MR3.5 — avisos en segundo plano

11 de diciembre de 2026: [avisos opcionales de planchas](BACKGROUND-SERIES-ALERTS.md), sin publicar. Notificación genérica con permiso explícito, guardas de propiedad/frescura y sin alterar datos existentes. No instala el modo offline automáticamente. Entrega condicionada a ejecución de la página: no equivale a alarma garantizada, Web Push o app nativa. Evidencia automatizada distingue APIs simuladas de hardware no validado; MR3 y beta observada continúan abiertos.

## Avance local MR3.6 — material claro

11 de diciembre de 2026: [equipamiento de la variante](EQUIPMENT-READINESS.md), sin publicar. Corrige la confusión barra fija/pesas y la omisión de banco/soportes en propuestas basadas en perfil. El filtro descubre material; no declara que baste por sí solo. Ficha, propuesta y Live muestran los requisitos. No se migran selecciones ni registros y no se alteran planes anteriores. Revisión profesional, conteo unilateral y beta observada pendientes.

## Avance local MR3.7 — conteo por lado

11 de diciembre de 2026: [repeticiones por lado explícitas](REPETITIONS-BY-SIDE.md), sin publicar. Cierra el dato operativo de modalidad para las cuatro variantes descritas, conservando registros sin lado y el formato temporal. Cálculos, corrección/deshacer y portabilidad probados; no se adivinan lados de notas. Récords/gráfica por modalidad y validación profesional/observada pendientes. No se declara MR3 ni la beta terminadas.

## Avance local MR3.8 — evolución y marcas por modalidad

11 de diciembre de 2026: [cargas y récords separados](LOAD-MODE-ANALYTICS.md), sin publicar. El selector filtra solo cargas/marcas; conserva totales, registro histórico y datos sin lado. Base previa del período, corrección/deshacer, vacío y accesibilidad comprobados. No se estima fuerza ni se declara beta validada. Sin migraciones, servicios o dependencias nuevas.

## Avance local MR3.9 — revisión de cierre

11 de diciembre de 2026: [cierre de sesión comprensible](LIVE-SESSION-REVIEW.md), sin publicar. Explicita qué series y ejercicios quedan fuera, permite volver a revisarlos y evita intentar guardar cero series. No completa automáticamente ni altera el modelo. Es una mejora verificable de la primera sesión; revisión profesional y observación de usuarios siguen abiertas y prioritarias.

## Avance local MR3.10 — Validación preparada, no realizada

[Paquete profesional y de observación](review-kit/README.md): 20 fichas portables, 140 áreas pendientes, protocolo y plantillas vacías, con comprobación de vigencia. No se alteran datos ni producto en producción. El gate comercial MR3 sigue abierto hasta obtener revisión profesional y evidencia observada del circuito; las comprobaciones automáticas no acreditan ese resultado.

## Avance local MR3.11 — Primera sesión más directa

[Entrega y evidencia](FIRST-SESSION-SIMPLIFIED.md): acceso principal de preparación para quien aún no tiene registros, búsqueda/selección explícita de ejercicios y conservación de planes e historia anteriores. No requiere cuenta, rutina ni perfil. Se mantienen pendientes la aprobación profesional y la observación real; el recorrido de QA no acredita activación ni retorno. Sin publicación.

## Avance local MR3.12 — Revisión editorial y visual del catálogo

[Resultados y fuentes](EXERCISE-CONTENT-REVIEW-MR3.12.md): 20 fichas inspeccionadas, 11 con aclaraciones, notas en dos ilustraciones y conservación del contrato de identidad/categorías/equipo. No hay imágenes regeneradas ni dictámenes humanos. Se distinguen fuentes de técnica consultadas de observaciones visuales y convenciones propias de conteo. Mantener abierto MR3: contenido profesional y primera sesión observada aún pendientes. Sin publicación.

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
