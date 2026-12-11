# Evolución de FitFinder

> Archivo histórico. El estado y las prioridades comerciales vigentes se mantienen en [Market Readiness](MARKET-READINESS.md) y [Master Roadmap](MASTER-ROADMAP.md); varias capacidades de esta revisión inicial evolucionaron posteriormente.

Revisión del código y validación local del 9 de diciembre de 2026.

## Diagnóstico y alcance

FitFinder permite descubrir movimientos de un catálogo curado de 20 ejercicios, consultar instrucciones e ilustraciones y organizar rutinas con grupos por día. Incorpora favoritos, edición de series y repeticiones, orden, copias independientes, recuperación durante la sesión, respaldos JSON y PDF ilustrados. El constructor ofrece una biblioteca lateral con arrastre y alternativa por selección.

La aplicación es una SPA de TypeScript y Vite. main.ts compone vistas DOM y navegación por hash. Los stores validan datos desconocidos, devuelven copias y persisten bajo claves versionadas. No hay backend, cuentas, APIs de entrenamiento, pagos, base de datos remota ni relaciones entre usuarios. Los candidatos a usuario son personas que preparan su propio entrenamiento y profesionales que elaboran fichas. Son hipótesis de producto que requieren entrevistas.

El valor actual es la combinación de catálogo visual, organización mensual por grupos y fichas imprimibles. La evolución propuesta es ayudar a pasar de una intención concreta a una rutina editable y portable, con explicación y control del usuario.

## Auditoría por área

| Área | Evidencia y conclusión |
| --- | --- |
| Arquitectura | Funciones DOM y stores explícitos. Adecuados al catálogo actual. main.ts reúne navegación, filtros y composición. Separar dominios al crecer. |
| Persistencia | localStorage y respaldo JSON. Datos limitados al origen y navegador. No existe sincronización ni resolución de cambios simultáneos. |
| Flujos | Catálogo, detalle, favoritos, grupos y PDF operativos. Revisión manual local adicional del asistente y creación de grupos. |
| Datos | Validación de IDs, nombres y prescripciones. Una misma referencia puede tener prescripciones distintas en grupos diferentes. |
| Seguridad | Texto dinámico mediante textContent. Sin secretos ni ejecución de instrucciones introducidas por el usuario. Dependencias revisadas mediante npm audit de producción. DOMPurify se actualizó dentro del rango compatible de jsPDF. La verificación posterior reportó cero vulnerabilidades en dependencias de producción. |
| Privacidad | Historial del asistente desactivado inicialmente, optativo y limitado a 10 búsquedas locales. Puede borrarse. No forma parte del respaldo JSON. |
| Accesibilidad | Etiquetas, diálogo nativo, foco y alternativa al arrastre. Pendiente auditoría integral WCAG y lectores de pantalla. |
| Rendimiento | PDF cargado bajo demanda. Catálogo local pequeño. Recursos públicos alrededor de 29 MB en disco. No se midieron Core Web Vitals ni percentiles en dispositivos reales. |
| Despliegue | Vercel compila y ejecuta pruebas según configuración. Esta entrega se verificó localmente. |
| Recuperación | Fallos de persistencia conservan estado en memoria y avisan. El importador escribe favoritos y rutinas por separado, sin transacción entre colecciones. |
| Integraciones | No hay proveedor de IA, servicio de correo, soporte humano, seguimiento remoto ni analítica externos configurados. |

La lectura cubrió composición, filtros, stores, almacenamiento, respaldos, PDF, constructor y detalle, catálogo, tipos, estilos, configuración y pruebas. La auditoría es de código y funcionamiento local. No constituye pentest, certificación de accesibilidad ni ensayo de carga.

## Implementación de esta entrega

- Asistente plegable integrado antes del catálogo y constructor, conservando negro, oliva y verde lima.
- Finder local que interpreta términos del catálogo como glúteos, sin equipo, mancuernas y dificultad. Se pueden precisar filtros explícitos.
- Resultados estructurados con identificadores del catálogo, motivos y traza de módulos ejecutados.
- Selección manual de propuestas y confirmación explícita antes de crear un grupo en una rutina existente.
- Prescripción inicial visible de 3 series por 12 repeticiones, editable posteriormente.
- Historial optativo de hasta 10 consultas y retirada del consentimiento con borrado.
- Conservación de borradores de nombre y día del grupo durante renderizados del constructor.
- Pruebas de búsqueda, filtros, límites y consultas arbitrarias.

El asistente funciona mediante reglas deterministas. No incorpora un modelo de lenguaje ni inferencias predictivas. La búsqueda admite vocabulario acotado y solicita aclaración cuando no reconoce criterios. No utiliza datos de salud ni ofrece rehabilitación.

## Arquitectura y responsabilidades

La implementación mantiene catálogo → búsqueda validada → respuesta estructurada → vista de revisión → herramientas del store → persistencia. El módulo orchestrator.ts compone interpretación, filtrado y explicación. La interfaz administra consentimiento y la confirmación de una escritura real.

| Responsabilidad solicitada | Estado |
| --- | --- |
| Orquestación | Composición local de interpretación, validación y búsqueda. |
| Finder y recomendaciones | Coincidencias por restricciones del catálogo con motivos verificables. |
| Planificación | Selección y creación confirmada de un grupo mediante saveGroup y add. |
| Concierge | Interfaz guiada del asistente. Conversación abierta pendiente. |
| Perfil | Filtros explícitos durante la consulta. Perfil persistente pendiente. |
| Memoria | Historial de búsquedas con consentimiento local. |
| Calidad y seguridad | Pruebas, validación y revisión de dependencias durante desarrollo. No hay un agente autónomo de vigilancia en producción. |
| Seguimiento, matching y growth | Pendientes. No existe aún evidencia de demanda ni datos autorizados para ejecutarlos. |

Estos módulos constituyen un primer flujo asistido. Un ecosistema multiagente generativo completo queda pendiente. Añadir un proceso o un nombre por cada responsabilidad no aportaría valor al tamaño actual.

## Arquitectura propuesta para IA generativa

Cliente → API autenticada del servidor → orquestador → herramientas autorizadas por usuario → base de datos con control de propietario.

Antes de habilitar un proveedor se necesita un presupuesto aprobado, secreto exclusivamente en servidor, identidad verificada, límites por usuario y solicitudes concurrentes, máximo de tokens, tiempo de espera, respuesta validada por esquema y recuperación al modo local. Una herramienta de escritura debe recibir IDs existentes, permisos revisados en servidor y confirmación vinculada al contenido y a la versión de la propuesta. El texto del modelo nunca autoriza acceso a otros usuarios.

Modelo de datos propuesto para la siguiente etapa. Usuario posee rutinas, rutina posee grupos, grupo posee elementos con exerciseId, series, repeticiones y posición. Sesiones registran entrenamiento realmente realizado. Consentimientos registran alcance y revocación. Historial y preferencias tienen exportación, retención y borrado definidos. Migrar localStorage de forma aditiva y con respaldo previo.

Observabilidad futura debe registrar identificador de solicitud, herramienta, duración, resultado y consumo, sin guardar consultas personales por defecto. La traza local actual no reemplaza métricas operativas de servidor.

## Priorización y roadmap

| Prioridad | Mejora | Valor esperado | Esfuerzo | Riesgo |
| --- | --- | --- | --- | --- |
| P0 | Flujo asistido, confirmación y seguridad de dependencias | Reducir esfuerzo para armar grupos | Bajo | Bajo |
| P1 | Registro de sesiones y panel de progreso real | Distinguir planificación de actividad realizada | Medio | Medio |
| P1 | Pruebas E2E de grupos, arrastre, PDF y consentimiento | Evitar regresiones del flujo principal | Medio | Bajo |
| P1 | Perfiles opcionales de equipo y experiencia | Evitar repetir filtros | Bajo | Medio |
| P2 | Cuentas, sincronización y migración aditiva | Continuidad entre dispositivos | Alto | Alto |
| P2 | API de IA generativa con presupuesto y controles | Interpretación más flexible de solicitudes | Alto | Alto |
| P2 | Catálogo ampliado con revisión profesional | Cobertura y confianza | Alto | Medio |
| P3 | Espacio para profesionales y compartir con permisos | Validar ingresos B2B | Alto | Alto |

## Modelo de negocio e indicadores

Hipótesis recomendada. Mantener gratuita la organización básica, favoritos y portabilidad. Validar un plan profesional para gestionar varias personas, plantillas, seguimiento y colaboración con permisos. Una suscripción individual puede ofrecer sincronización y análisis de sesiones cuando esas funciones estén operativas. Marketplace y comisiones requieren previamente oferta profesional verificada y mecanismos de confianza.

Antes de fijar precios, entrevistar usuarios y entrenadores y observar con consentimiento el tiempo hasta crear el primer grupo, porcentaje de propuestas confirmadas, descargas de PDF y retorno semanal. Las cifras actuales de adquisición, conversión y retención son desconocidas. No se añadieron métricas inventadas, rastreo remoto ni cobros.

## Verificación y condiciones de lanzamiento

Las pruebas automatizadas incluyen 37 casos y pasaron. La compilación TypeScript y Vite pasó. La comprobación manual creó una rutina de prueba, buscó glúteos sin equipo, eligió un ejercicio y confirmó un grupo de lunes. La recarga conservó el grupo y su prescripción. No aparecieron errores de consola en ese flujo.

El entorno de ejecución local usa Node 25, mientras el proyecto declara Node 22. Verificar npm ci, npm test y npm run build en Node 22 antes de publicar. Revisar npm audit después de actualizar dependencias y comprobar PDF, teclado, móvil y consentimiento en staging. No se garantiza la compatibilidad por una sola prueba de escritorio.

Antes de comercializar, completar accesibilidad, pruebas E2E, política de soporte, revisión profesional del catálogo, política de privacidad aplicable al despliegue y restauración probada de los datos. Autenticación, sincronización, progresión personalizada, notificaciones, pagos y arquitectura generativa continúan pendientes.

## Segunda entrega · Arquitectura híbrida y seguimiento

Las secciones anteriores documentan el diagnóstico y la primera entrega. El estado operativo actual incorpora las siguientes mejoras sobre esa base.

### Producto y datos

- Nueva vista Mi espacio con rutinas, favoritos, sesiones y minutos realmente registrados.
- Resumen semanal derivado de los grupos guardados y orientación contextual basada en perfil y actividad.
- Perfil opcional con objetivo, experiencia, días, minutos, equipamiento, preferencia muscular y marca opcional de revisión profesional. Guardado explícito con consentimiento.
- Propuestas locales con orden, series, repeticiones, pausas, sustitución por alternativas compatibles, duración estimada y distribución por grupo principal.
- Guardado confirmado de un plan semanal en una rutina nueva mediante una operación validada.
- Plantillas independientes reutilizables mediante copias. Se excluyen de la agenda y del registro de sesiones.
- Registro confirmado de ejercicios completados, series, repeticiones, cargas y duración real.
- Comparaciones entre el primer y último registro de fechas diferentes. Se mantienen los registros originales y no se incrementa automáticamente la carga.
- Exportación, importación aditiva y borrado confirmado de perfil y sesiones.
- Descansos opcionales compatibles con datos anteriores, preservados en copias, respaldos, edición y PDF. El valor de referencia de datos anteriores es 60 segundos.
- Pasarela opcional de IA con secreto en servidor y fallback local.

El catálogo tiene grupos y músculos principales. No identifica músculos secundarios ni clasifica patrones de movimiento. No se añadieron datos anatómicos inferidos. La búsqueda conceptual local usa vocabulario y coincidencias del catálogo, sin embeddings. La duración es una aproximación de cuatro segundos por repetición y pausas entre series, sin calentamiento ni transiciones.

### Mapa de responsabilidades ejecutadas

| Responsabilidad | Código y comportamiento |
| --- | --- |
| Orchestrator | hybrid.ts selecciona motor local o proveedor y recupera el local ante errores. |
| Exercise Finder | semanticSearch filtra equipo y nivel y ordena coincidencias por conceptos. El Finder previo conserva su contrato. |
| Workout Architect | createWorkout propone ejercicios del catálogo dentro del tiempo disponible. validateProposal comprueba la respuesta. |
| AI Personal Coach | coachMessage resume la actividad real y sugiere el siguiente paso. Es determinista, sin conversación clínica. |
| Smart Planner | createTrainingPlan distribuye la sesión revisada en los días seleccionados. Se guarda como plantilla semanal repetible. |
| Progress | analyzeProgress calcula sesiones, días, minutos y comparaciones de registros reales. |
| Alternative | findAlternatives consulta grupos y músculos existentes con equipo y nivel del perfil. |
| Recovery & Safety | reviewRecovery avisa de días consecutivos con la misma sesión. La marca de precaución o ciertos términos clínicos detienen la generación. Es un control básico, no una evaluación médica. |

No se implementó un calendario mensual con fechas, progresión adaptativa automática ni diagnóstico de exceso de volumen. La distribución semanal puede guardarse dentro de una rutina nombrada por mes. La arquitectura evita llamadas separadas al modelo por cada responsabilidad.

### Herramientas reales y confirmación

| Operación | Contrato |
| --- | --- |
| searchExercises | Finder existente y semanticSearch sobre el catálogo real. |
| getExerciseDetails | El detalle existente consulta el ejercicio por ID del catálogo. |
| findAlternatives | Candidatos compatibles del catálogo, excluyendo el original. |
| createWorkout | Propuesta local editable. La pasarela puede generar una propuesta con el mismo contrato. |
| updateWorkout | Editor de propuesta y operaciones update, moveExercise y replaceExercise del store. |
| saveWorkout | Validación de todos los grupos, inserción única y persistencia tras confirmar. |
| createTrainingPlan | Distribución por días conocidos, con copias independientes de los elementos. |
| getUserPreferences | Lectura de una copia del perfil local autorizado. |
| logWorkout | Validación de fecha, ejercicios, valores y duplicados antes de persistir. |
| analyzeProgress | Agregación y comparación sobre sesiones confirmadas. |

El control de propiedad actual es el ámbito local de un navegador. La pasarela no tiene permisos de escritura sobre perfiles o rutinas. No existe un registro genérico que ejecute nombres arbitrarios de herramientas procedentes del modelo.

### Archivos de esta etapa

- src/types/training.ts y src/state/training.ts definen y persisten perfiles y sesiones.
- src/assistant/workout-agents.ts y hybrid.ts contienen búsqueda conceptual, propuestas, alternativas, planificación, seguimiento y orquestación.
- src/components/training-hub.ts y main.ts conectan la experiencia completa y la navegación.
- src/types/routine.ts, src/state/routines.ts, src/services/backup.ts, src/services/routine-pdf.ts y routines-view.ts incorporan descansos y plantillas.
- server/workout.mjs, server/dev.mjs y api/workout.mjs implementan la pasarela.
- vite.config.mjs, vercel.json, package.json y .env.example preparan su ejecución.
- training.test.mjs, gateway.test.mjs y backup.test.mjs comprueban los contratos y la compatibilidad.
- main.css conserva la identidad oscuro/oliva/lima y añade diseño responsive para el panel.

No se instalaron dependencias adicionales en esta etapa.

### Resultados y evidencia

- Pasaron 54 pruebas automatizadas, incluyendo búsqueda conceptual, generación, límites de prescripción, alternativas, perfiles, sesiones, plantillas, descansos, respaldos, validación del proveedor, autorización, origen y rate limit.
- Compilación TypeScript/Vite de producción aprobada. El bundle principal resultó de alrededor de 104 KB sin comprimir y 32 KB gzip. La generación de PDF continúa separada y bajo demanda.
- npm audit de dependencias de producción reportó cero vulnerabilidades en esta comprobación.
- En navegador integrado se guardó un perfil de principiante con peso corporal, dos días y veinte minutos. Se generó y guardó un plan con ejercicios reales, se registró una sesión de dieciocho minutos y se comprobó su persistencia tras recargar.
- El proveedor desactivado devolvió error y se verificó el respaldo local.
- Se creó una plantilla desde Rutinas, se descargó perfil y sesiones y se reimportó el archivo sin duplicar la sesión.
- La vista móvil de 390 por 844 píxeles no presentó desbordamiento horizontal en el recorrido inspeccionado.
- No aparecieron errores de consola en el flujo local de planificación y registro. La respuesta 503 de la pasarela sin configuración es esperada en la prueba de fallback.
- La llamada a un proveedor real está pendiente. Las pruebas del protocolo usan transporte controlado, no una API de pago. El hosting remoto y la sincronización siguen sin verificar.
- El PDF incluye ahora pausas en cada fila. La compilación valida esa integración, pero esta etapa no repitió la revisión visual del PDF exportado.

Las capturas muestran datos de prueba creados en un origen local separado del entorno del usuario.

![Panel con actividad de prueba](evolucion-dashboard.jpg)
![Editor de propuestas](evolucion-plan-editor.jpg)
![Revisión móvil](evolucion-mobile.jpg)

### Roadmap actualizado

| Estado | Prioridad |
| --- | --- |
| Implementado localmente | Perfil opcional, sesiones, progreso registrado, propuestas editables, alternativas, descansos y plantillas. |
| Preparado y probado con transporte controlado | Pasarela generativa configurable, autorización, contrato estructurado y fallback. |
| Próxima validación | Activación del modelo y presupuesto por el propietario y prueba real en staging. |
| Pendiente antes de una IA pública | Autenticación individual, propiedad de datos, cuotas distribuidas y presupuesto diario. |
| Publicado y verificado | Agenda mensual por fechas y conexión con Mi espacio; detalle en [AGENDA-MENSUAL.md](AGENDA-MENSUAL.md) y [PLANIFICACION-SEMANAL.md](PLANIFICACION-SEMANAL.md). |
| Publicado y verificado | [Historial descriptivo por ejercicio](HISTORIAL-EJERCICIOS.md), con series, repeticiones, cargas y paginación. |
| Publicado y verificado | [Corrección por ejercicio y deshacer](CORRECCION-REGISTROS.md), conservando la sesión. |
| Publicado en `b7b857e` | [FitFinder Progress](FITFINDER-PROGRESS.md): analítica visual, calendario, marcas y comparación, sin datos inventados. |
| Pendiente de producto | Progresión basada en múltiples sesiones, limitaciones más precisas y revisión profesional del catálogo. |
| Pendiente de calidad | E2E y mediciones de laboratorio ya publicados en CI. Queda medir rendimiento en dispositivos reales y ampliar la auditoría WCAG dentro del alcance acordado; se mantienen las pruebas físicas omitidas. |
| Pendiente comercial | Validar demanda Free/Pro, entitlements de servidor, sincronización y soporte. No se activaron pagos ni restricciones. |

Consulta [la configuración de la pasarela](IA-CONFIGURACION.md) antes de habilitar un proveedor. El motor básico utiliza únicamente el navegador y la biblioteca local.


### Publicación de Progress y continuidad del registro — 9 de diciembre de 2026

Progress publicado en `b7b857e`, CI #18 aprobado (2 min 22 s) y Vercel Ready/Current en el dominio principal. La etapa local siguiente, [registro con contexto](REGISTRO-CONTEXTO.md), reutiliza hasta tres sesiones anteriores por ejercicio y permite copiar/deshacer valores antes de confirmar el registro real. No prescribe aumentos de carga ni modifica planes. La progresión personalizada automática mantiene sus requisitos independientes de revisión profesional.


### Body Intelligence — 9 de diciembre de 2026

Registro con contexto publicado primero en `687e7da`, con CI #19 aprobado, Vercel Ready y seis comprobaciones de producción correctas. [Body Intelligence](BODY-INTELLIGENCE.md) queda completo localmente: anatomía original por siete grupos, tres modos, intervalos y métricas reales, normalizador compartido con Progress e integraciones existentes. [Benchmark de siete aplicaciones](BODY-BENCHMARK.md) y licencias documentados. Validación: 91 pruebas, 54 recorridos E2E y seis cargas; 320 px/tablet/escritorio y ambos motores. No se publicó esta nueva etapa. La revisión profesional y las funciones fisiológicas/personalizadas mantienen sus requisitos independientes.


### Signature Experience — 9 de diciembre de 2026

Body Intelligence publicado primero en `baa1e76`, CI #20 aprobado y diez flujos de producción correctos. [Signature Experience](SIGNATURE-EXPERIENCE.md) refina la experiencia existente sin nuevas funciones: dirección B+A+C documentada, DS2, identidad FF, acción diaria/registro prioritarios, biblioteca y visualizaciones más claras. Tres rondas y 216 capturas; 91 pruebas, 58 E2E y seis cargas aprobados, ocho anchos desde 320 a 1920 en ambos motores. Nuevo commit local limpio, publicación pendiente. [Galería](SIGNATURE-GALLERY.md). Continúan los límites profesionales del catálogo y las validaciones físicas/manuales acordadas.


### Respaldo integral — 10 de diciembre de 2026

Signature Experience publicado en `f5b0451`: CI #21, Vercel Ready y veinte pruebas de producción aprobadas. La siguiente etapa local, [respaldo integral](RESPALDO-INTEGRAL.md), cierra la separación entre copias de rutinas y exportación de sesiones: archivo v2, restauración con vista previa, perfil y agenda, compatibilidad v1 y conservación de registros existentes. 95 pruebas, 70 E2E y seis cargas aprobadas. No incorpora sincronización ni transacciones entre claves de localStorage. Las secciones anteriores conservan el contexto histórico de cada entrega.


### Live Workout — 10 de diciembre de 2026

Respaldo integral publicado en `442b9bd`: CI #22, Vercel Ready y doce flujos de producción aprobados. [Live Workout](LIVE-WORKOUT.md) amplía el registro con sesión persistente, series detalladas, cargas/unidades, temporizadores y recuperación, conservando Signature. El desglose es la fuente exacta de repeticiones y volumen; las series efectivas determinan las marcas. Referencia al grupo guardado conecta la agenda sin inferir que todo plan del día se haya realizado. 117 pruebas, 86 E2E y seis cargas aprobados. [Capturas](LIVE-WORKOUT-GALLERY.md). Etapa local pendiente de publicar. El borrador usa un archivo separado del respaldo integral; no se afirma recarga offline completa ni avisos fiables en segundo plano.


### Offline Ready — 10 de diciembre de 2026

[Offline Ready](OFFLINE-READY.md) prepara explícitamente pantallas e ilustraciones para recargar y abrir una nueva pestaña sin red, incluyendo recuperación del entrenamiento. Caché estática con integridad, sin APIs ni datos personales; reparación y actualizaciones protegidas. Se conserva Signature. Validación: 123 pruebas, 94 E2E y seis cargas. Queda local sobre Live Workout `fa9a1ad`; no hubo nueva publicación. Se mantienen los límites de PDF/IA con conexión, almacenamiento del navegador, instalación nativa y pruebas físicas.


### Corrección por serie — 10 de diciembre de 2026

[Corrección por serie](CORRECCION-POR-SERIE.md) completa el registro detallado de Live Workout con edición individual, precisión kg/lb, esfuerzo/notas y cancelar/deshacer sin homogeneizar otras series. Añade protección frente a instantáneas obsoletas y cambios consecutivos de otra pestaña, y acceso móvil al respaldo de cambios en memoria. El editor diferido queda incluido en la descarga offline. Validación: 128 pruebas, 106 E2E y seis cargas; cuatro capturas. Sigue local sobre Live Workout y Offline Ready. Se recomienda publicar y validar juntas estas tres etapas antes de ampliar el producto.


### Publicación conjunta — 10 de diciembre de 2026

Live Workout `fa9a1ad`, Offline Ready `17bb9a6` y Corrección por serie `08e8bdf` publicados juntos. GitHub Actions #23 aprobado en 4 min 45 s; Vercel Production Ready para `08e8bdf`, dominio principal actualizado. Las 44 comprobaciones sobre producción pasaron sin reintentos (62,3 s), con datos sintéticos en contextos aislados de Chromium y WebKit móvil emulado. Incluyen recuperación y nueva apertura sin red, corrección/deshacer, unidades, cuotas bloqueadas y respaldo/restauración. [Evidencia](releases/2026-12-10-production.json). No se usó VoiceOver ni se retomaron las pruebas físicas omitidas.


### Repetir un entrenamiento — 10 de diciembre de 2026

[Repetir un entrenamiento](REPETIR-ENTRENAMIENTO.md) conecta el historial realizado con Live Workout: revisión del desglose, búsqueda y paginación, copia explícita de cargas y series individuales sin esfuerzo/notas antiguos ni series completadas. Reinicia fecha, identificadores y relojes, conserva el original y evita atribuir la repetición a un grupo de agenda. Rechaza borradores activos y vistas previas obsoletas. 132 pruebas, 112 E2E, seis cargas y cuatro capturas; etapa local preparada para publicar. La publicación anterior de las tres etapas está verificada en `08e8bdf`, CI #23 y Vercel Ready.


### Diario de entrenamientos — 10 de diciembre de 2026

Repetir entrenamiento publicado y verificado en `04a27f9`, CI #24, Vercel Ready y 22 pruebas de producción correctas. [Diario de entrenamientos](DIARIO-ENTRENAMIENTOS.md) añade consulta por sesión completa a Mi espacio, filtros inclusivos de fecha y búsqueda sin acentos, detalle diferido y navegación al registro exacto para corregir/deshacer o revisar antes de repetir. Usa los cálculos y almacenamiento existentes. 136 pruebas, 120 E2E y seis cargas aprobadas; uso offline, mil sesiones, teclado/alto contraste/320 px y cuatro capturas. Etapa local lista para publicar; producción permanece en `04a27f9`.


### Datos de sesión — 10 de diciembre de 2026

Diario publicado y verificado en `1a8bb9d`, CI #25, Vercel Ready y 14 pruebas de producción correctas. [Corregir datos de sesión](DATOS-DE-SESION.md) completa el diario con nombre, fecha realizada, duración y notas, guardado explícito, cancelar y deshacer. Conserva el desglose individual y los segundos cuando no cambian minutos; rechaza instantáneas obsoletas y cambios consecutivos de otras pestañas. Actualiza actividad, respaldos y repetición, sin modificar planes ni sesiones activas. 141 pruebas, 130 E2E y seis cargas aprobadas, cuatro capturas y uso offline/teclado/alto contraste. Etapa local lista para publicar; producción permanece en `1a8bb9d`.


### Comparar sesiones — 10 de diciembre de 2026

Corregir datos de sesión publicado y verificado en `89c9e38`, CI #26, Vercel Ready y 18 pruebas de producción correctas. [Comparar sesiones](COMPARAR-SESIONES.md) añade al diario la selección explícita de A/B, volumen visual, tablas de totales y ejercicios y diferencias descriptivas, sin equiparar ausencia con cero ni atribuir récords efectivos a calentamientos. Reutiliza los cálculos existentes; se actualiza tras corregir/deshacer y funciona offline tras preparar la descarga. 146 pruebas, 138 E2E, seis cargas y cuatro capturas; ocho flujos específicos finales. Etapa local preparada para publicación; producción permanece en `89c9e38`.
