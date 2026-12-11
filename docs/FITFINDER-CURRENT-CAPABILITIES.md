# Qué puede hacer FitFinder actualmente

**11 de diciembre de 2026 · producción `817cd52` · revisión desde el navegador integrado.** Esta es una descripción del producto para su propietaria, no una certificación de calidad fitness, seguridad o accesibilidad. [Guía visual paso a paso](FITFINDER-USER-GUIDE.md) · [Qué queda por hacer](FITFINDER-REMAINING-ROADMAP.md).

## La respuesta sencilla

FitFinder ya permite **encontrar movimientos, construir un plan por grupos y fechas, registrar una sesión serie a serie, corregirla y consultar el progreso**. Es más que un catálogo y todavía menos que un servicio completo de entrenamiento con cuenta, sincronización y programas profesionales.

Su público propuesto son adultos hispanohablantes que entrenan fuerza de manera autónoma y conocen la técnica básica o reciben orientación. Resuelve la separación entre apuntes, rutina, calendario y registro. El beneficio actual es organización y memoria del entrenamiento; no se ha demostrado todavía una mejora de salud, adherencia o resultados físicos en una cohorte real.

### Cómo leer los estados

| Estado | Significado |
| --- | --- |
| **Disponible** | Existe y puede usarse para el alcance indicado. La evidencia aclara si se ejecutó o solo se inspeccionó el control durante esta revisión. |
| **Parcial** | Existe una parte operativa, pero falta una condición importante para la promesa completa. |
| **Pendiente** | No existe un flujo operativo para el usuario en la versión revisada. No significa que esté comprometido ni financiado. |
| **No verificada** | No hay evidencia suficiente en este recorrido para afirmar su funcionamiento real en el entorno indicado. No es lo mismo que inexistente. |

Evidencia: **Ejecutada** = acción y resultado observados en producción; **Inspeccionada** = pantalla/controles visitados y alcance contrastado con implementación; **Documentada** = pruebas o documentación anteriores, sin nueva ejecución específica aquí. No se ejecutaron borrados, no se hicieron llamadas externas de IA y no se usó VoiceOver.

## Biblioteca, planes y calendario

| Funcionalidad | Estado | Qué recibe el usuario / límite | Evidencia de esta revisión |
| --- | --- | --- | --- |
| Entrada sin cuenta y navegación en español | Disponible | Acceso inmediato a las cinco pantallas. No hay inicio de sesión ni elección de idioma. | Ejecutada en escritorio y vista móvil. |
| Biblioteca de 20 ejercicios / 7 grupos | Disponible | Buscar y leer movimientos concretos. No representa todos los ejercicios de gimnasio. | Catálogo recorrido; búsqueda de Sentadilla ejecutada. |
| Filtros por grupo, dificultad y equipo | Disponible | Controles combinables y contador; limpiar evita búsquedas restringidas sin querer. | Pantalla inspeccionada y búsqueda ejecutada; no se recorrieron todas las combinaciones. |
| Cuadrícula/lista y acceso por teclado | Disponible | Dos presentaciones y accesos semánticos. | Controles inspeccionados; no auditoría completa de teclado en este recorrido. |
| Ficha de ejercicio e instrucciones | Disponible | Imagen, pasos, músculos, material, favorito y añadir a rutina. | Ficha de Sentadilla abierta. |
| Exactitud profesional de técnica/anatomía/prescripción | Parcial | Contenido editorial e ilustraciones IA disponibles; aprobación profesional aún pendiente. | Aviso visible y paquete de revisión con estados pendientes. |
| Favoritos persistentes | Disponible | Selección personal de movimientos. | Sentadilla guardada y consultada en Favoritos. |
| Rutinas con nombre, series, repeticiones y descanso | Disponible | Plan editable que no es una sesión completada. | «Demo · Diciembre» creada y utilizada. |
| Grupos por día dentro de una rutina | Disponible | Ejemplo: mes → viernes → piernas y core. | Grupo creado y Sentadilla movida a él. |
| Paleta de ejercicios, selección + Añadir | Disponible | Añadir al destino sin depender de arrastrar. | Plancha añadida al grupo. |
| Arrastrar ejercicios en escritorio/táctil | No verificada | Se ofrece arrastre y alternativa por botones; no se probó el gesto durante esta revisión. | Interfaz inspeccionada; no afirmar arrastre móvil acreditado. |
| Reordenar, mover y quitar ejercicios; renombrar/duplicar/eliminar | Disponible | Gestión del plan con acciones de confirmación/recuperación donde se ofrecen. | Mover ejecutado; las demás acciones inspeccionadas/documentadas, sin borrados. |
| Plantillas reutilizables | Disponible | Copia de estructura sin fechas; crear planes a partir de ella. | Guardar plantilla ejecutado; crear otra rutina desde ella no ejecutado. |
| Agenda mensual y fechas opcionales | Disponible | Programar grupos y abrirlos desde el mes. | Fecha 2026-12-11 y agenda de diciembre verificadas. |
| Distribución semanal en Mi espacio | Disponible | Consulta del plan semanal. No calendario externo ni confirmación de asistencia. | Viernes planificado visible. |
| PDF ilustrado por grupo/día | Disponible | Archivo para consultar o imprimir; no es respaldo importable. Requiere conexión para el alcance ilustrado actual. | Descarga real obtenida; contenido de cada página no revalidado aquí. |
| Crear ejercicios personales fuera del catálogo | Pendiente | No hay formulario de creación de movimientos personalizados. | UI y modelo actual contrastados. |

## Entrenar y registrar

| Funcionalidad | Estado | Qué recibe el usuario / límite | Evidencia |
| --- | --- | --- | --- |
| Live desde grupo/rutina | Disponible | Preparación con el plan, revisión y comienzo explícito. | Circuito completo ejecutado desde grupo. |
| Preparación manual y desde selector de planes | Disponible | Elegir movimientos o plan guardado sin iniciar aún el reloj. | Controles visitados; arranque manual comprobado en revisión de publicación previa. |
| Repetir desde historial | Disponible | Vista previa; copia cifras y deja series pendientes. No duplica notas/esfuerzo ni registra actividad hasta confirmar una nueva sesión. | Vista previa abierta; no se preparó/guardó la repetición en esta visita. |
| Series con distintas repeticiones/cargas | Disponible | Cada serie conserva lo realizado. | Dos series de 8 rep con 10 y 12 kg. |
| kg y lb | Disponible | Entrada/presentación de Live y editor; analítica puede mostrar kg. | Selectores inspeccionados, conversión documentada/pruebas previas; no se cambió a lb en esta visita. |
| Calentamiento, efectivas, RPE/RIR y notas | Disponible | Detalle opcional por serie. | RPE 7 y nota guardados; resto de controles inspeccionados. |
| Repeticiones por lado | Disponible | Cuatro variantes compatibles; modalidad explícita, no inferida de historia antigua. | Selector observado en propuesta y contrato contrastado; no se registró una serie lateral nueva aquí. |
| Segundos en Plancha y Plancha lateral | Disponible | Series temporales sin convertir repeticiones antiguas. Lado de plancha lateral en nota. | Plancha 30/25/20 s guardada. |
| Cronómetro general y pausas | Disponible | Tiempo activo, independiente del descanso y del reloj por serie. | Comienzo y pausa; 52 s activos conservados en diario. |
| Descanso y ajustes rápidos | Disponible | Cuenta atrás ajustable al completar series. | Descanso observado; controles de ajuste inspeccionados. |
| Cronómetro por serie y cuenta atrás | Disponible | Medición que debe aplicarse o descartarse antes de completar. | Objetivo de 2 s finalizado, aviso visual, aplicación explícita y edición posterior. |
| Sonido, vibración y avisos de segundo plano | No verificada | Capacidades y permisos dependientes de navegador; no garantizan entrega con app cerrada o teléfono bloqueado. | Controles/documentación; sin permisos ni pruebas auditivas/físicas nuevas. |
| Añadir/sustituir/reordenar/eliminar en Live | Disponible | Ajustes sobre la sesión actual usando catálogo real. | Menú de gestión abierto; no se ejecutaron cambios destructivos. |
| Técnica, historial y mapa desde Live | Disponible | Consultas sin salir del circuito de entrenamiento. | Controles inspeccionados; sus destinos se recorrieron por otras entradas. |
| Revisión antes de guardar y sesiones parciales | Disponible | Saber qué se incluye/excluye; no autocompleta pendientes. | Cinco de cinco guardadas en esta visita; 1 de 6 y bloqueo de 0 de 6 verificados en publicación previa. |
| Recuperación tras recarga / no duplicar finalización | Disponible | Estado local y sesión guardada recuperables bajo condiciones normales. No protege frente a borrar el navegador o perder el dispositivo sin copia. | Recarga y diario con dos sesiones sintéticas, sin duplicación. |
| Registro posterior sin Live | Disponible | Elegir plan, marcar lo realizado y confirmar cifras. No duplica automáticamente una sesión Live, pero el usuario puede registrar dos veces la misma actividad si la introduce dos veces. | Formulario abierto y plan seleccionado; no confirmado para evitar un registro redundante. |
| Respaldo independiente de sesión activa | Disponible | Copia del borrador para recuperación; diferente del respaldo integral. | Controles e información inspeccionados; descarga/restauración activa no ejecutadas aquí. |

## Historial, Progress y Body Intelligence

| Funcionalidad | Estado | Qué recibe el usuario / límite | Evidencia |
| --- | --- | --- | --- |
| Mi espacio y resumen general | Disponible | Plan de hoy y contadores de todo el historial. | Visitado después de recargar. |
| Diario con fechas, búsqueda y detalle | Disponible | Ver lo realizado con series reales; fechas sin orden horario dentro del día. | Dos sesiones y detalles consultados. |
| Corregir datos de sesión / cancelar | Disponible | Nombre, fecha, minutos y notas, manteniendo series. | Editor abierto y cancelado sin alterar el registro. |
| Corregir series / deshacer | Disponible | Modificar un registro sin crear otro entrenamiento. | 10→11 kg y deshacer: 176→184→176 kg·rep. |
| Comparar sesiones | Disponible | Diferencias descriptivas B−A, sin recomendar aumentos. | Comparación de dos sesiones sintéticas ejecutada. |
| Progress 7/30/90 días/todo | Disponible | Totales, períodos, carga por ejercicio, volumen semanal y récords. | Centro abierto y Sentadilla seleccionada; no se ensayaron todos los intervalos. |
| Récords de carga por modalidad | Disponible | Máxima carga positiva efectiva, separada por forma de conteo. No 1RM ni récord de tiempo. | Marca ficticia de 12 kg visible; límites contrastados. |
| Calendario de actividad, rachas y frecuencia | Disponible | Actividad que se registró, no toda la actividad física de la persona. | Un día, dos sesiones, seis series observados. |
| Distribución muscular | Disponible | Reparto por grupo principal; no esfuerzo total de todos los músculos. | Piernas 2 series, Core 4 al incluir QA anterior. |
| Body: explorar frente/espalda y enlaces al catálogo | Disponible | Encontrar ejercicios desde una zona general. | Modos y mapa posterior visitados. |
| Body: actividad y reparto por período | Disponible | Cifras derivadas del historial, sin sensores. | Tres modos abiertos; series/volumen consultados. |
| Escaneo corporal, recuperación o diagnóstico de asimetrías | Pendiente | No existe medición corporal ni interpretación clínica. | No se presenta como capacidad operativa. |
| Objetivos con fecha, metas y seguimiento completo | Parcial | Hay una preferencia de objetivo y marcas de carga, pero no un ciclo completo de metas personales. | Perfil/Progress inspeccionados. |
| Tendencia longitudinal con usuarios reales | No verificada | Una sesión o un día sintético no demuestra evolución física, retención ni utilidad comercial. | Sin cohorte observada. |

## Asistente, datos y acceso

| Funcionalidad | Estado | Qué recibe el usuario / límite | Evidencia |
| --- | --- | --- | --- |
| Buscador guiado por frases | Disponible | Reglas que interpretan un enfoque y filtran catálogo. No chat general. | «Glúteos sin equipo» devolvió tres coincidencias. |
| Crear grupo desde selección asistida | Disponible | Marcar ejercicios, escoger rutina/día/nombre y confirmar. | Formulario inspeccionado; no se creó otro grupo desde él. |
| Últimas diez búsquedas opcionales | Disponible | Historial local con borrado propio, fuera del respaldo integral. | Controles inspeccionados; no activado. |
| Perfil opcional local | Disponible | Objetivo, experiencia, días, tiempo y equipo. No cuenta. | Perfil ficticio guardado con consentimiento local. |
| Propuesta automática con reglas | Parcial | Produce un plan editable del catálogo; no es un programa firmado ni una prescripción profesional evaluada. | Propuesta local real de piernas/peso corporal; dejada sin confirmar. |
| IA generativa externa para visitantes | No verificada | Existe pasarela opcional y controles de envío/acceso. No se verificó que el proveedor esté configurado ni una respuesta real. | Sin llamada remota, sin gasto ni credenciales. |
| AI Coach autónomo que ejecuta acciones | Pendiente | No escribe planes/historial por su cuenta ni analiza cámara, lesiones o adaptación fisiológica. | Arquitectura e interfaz contrastadas. |
| Guardado en este navegador | Disponible | Persistencia local y mensajes de errores/conflicto. No continuidad entre dispositivos. | Recarga conservó plan, favorito y sesiones. |
| Exclusión de escrituras entre pestañas | Disponible | Una editora, otras lectoras; cambios entre versiones antiguas requieren precaución. | Solo consulta y solicitud de edición observadas. No prueba de carreras masivas nueva. |
| Respaldo integral JSON y restauración con revisión | Disponible | Favoritos, planes/agenda, perfil e historial. No mezcla una sesión activa aún sin guardar. | Descarga, vista previa y reimportación ejecutadas sin duplicados. |
| Respaldos por partes y recuperación de errores | Disponible | Herramientas implementadas y límites visibles; no capacidad ilimitada. | Documentada en DATA-PORTABILITY; no estrés de cuota/corrupción nuevo en producción. |
| Restauración real en otro móvil | No verificada | Traslado manual mediante archivo; no se ensayó físicamente en esta revisión. | Reimportación en el mismo contexto únicamente. |
| Exportar/importar solo perfil e historial | Disponible | Copia parcial distinta del respaldo integral. | Controles visitados, no ejecutados aquí. |
| Preparación para uso sin conexión | Disponible | Descarga explícita de pantallas e ilustraciones y datos locales. | 105 archivos, 2,6 MB, estado listo verificado. |
| Apertura/recarga con red realmente cortada en este recorrido | No verificada | Implementada y con pruebas anteriores; esta visita no acreditó un corte de red nuevo. | OFFLINE-READY documenta pruebas previas. |
| Offline universal | Parcial | Alcance local preparado; PDF ilustrado y proveedor IA necesitan conexión; navegador puede liberar almacenamiento. | Límites visibles en panel offline. |
| PWA / instalación | Parcial | Manifest y preparación web; instalación depende del navegador. No app nativa. | Panel visitado; no instalación física nueva. |
| Accesibilidad completa en dispositivos físicos/lector de pantalla | No verificada | Hay foco, nombres, tablas y presentación responsive; no equivalen a certificación. | Vista móvil emulada; sin VoiceOver, sin pruebas físicas omitidas por el usuario. |
| Cuentas, Cloud, recuperación de contraseña, sincronización automática | Pendiente | No hay un servicio que restaure tus datos al iniciar sesión en otro dispositivo. | Contrato local visible. |
| Programas y biblioteca audiovisual profesional | Pendiente | Las fichas actuales y propuestas no sustituyen vídeos/programas revisados y licenciados. | No revisión humana acreditada. |
| Pagos, FitFinder Pro, comunidad, Coach Pro e integraciones deportivas | Pendiente | No existen suscripción, feed social, gestión de clientes, Apple Health/Strava/reloj operativos. | Roadmap e interfaz contrastados. |
| Nutrición, calorías, GPS, cámara para contar repeticiones | Pendiente | No forman parte de la experiencia operativa actual. | No deben anunciarse como implementados. |

## Lo que la demostración demuestra y lo que no

Se completó el circuito biblioteca → rutina → grupo con fecha → Live → series → resumen → historial → Progress. Se probaron corrección/deshacer, comparación, exportación/reimportación y preparación offline. [Las capturas y las cantidades exactas están en la guía](FITFINDER-USER-GUIDE.md#13-demostración-completa-qué-se-hizo-y-qué-resultó).

Los totales generales incluyen una sesión anterior **también sintética**. La sesión nueva tiene cinco series, 16 repeticiones, 176 kg·rep y 75 s de isometría; el total visible tiene dos sesiones, seis series y 105 s. No son datos de rendimiento de una persona real.

No se ejecutaron nuevas pruebas automatizadas ni se modificó la app para esta revisión documental. Las verificaciones de publicación previas dieron Actions satisfactorio para `817cd52`; eso no sustituye la inspección de usuario ni la revisión profesional. No se hicieron pruebas clínicas, con usuarios reclutados, voz, alarmas físicas, restauración en otro móvil ni llamadas de pago a IA.

## Qué valor ofrece hoy y dónde pierde fuerza

**Valor actual:** un circuito conectado, en español, sin obligación de cuenta, con grupos por mes/día, PDF, detalle por serie y correcciones reversibles. Permite entender de dónde sale una cifra de progreso y conservar una copia propia.

**Fricciones observadas:** Mi espacio reúne muchas secciones largas; hay dos entradas de ayuda con nombres parecidos pero capacidades diferentes; plantilla aparece como otro contenedor de plan; planificar, preparar y registrar son acciones distintas que una persona nueva necesita aprender. Los resúmenes en minutos pueden parecer discordantes con los segundos del diario en sesiones muy cortas. «Actividad muscular» necesita la explicación de que se trata de registros, y «0 kg» debe seguir distinguiéndose de esfuerzo o peso corporal.

**Límite comercial principal:** veinte movimientos y ningún dictamen profesional acreditado, sin cuenta/sync y sin usuarios observados que prueben que el circuito se entiende y genera retorno. Las próximas mejoras deberían resolver esas limitaciones, no ocultarlas con más estadísticas o una etiqueta de IA.

Fuentes de alcance: pantallas publicadas; [roadmap maestro](MASTER-ROADMAP.md), [arquitectura de IA](AI-ARCHITECTURE.md), [offline](OFFLINE-READY.md), [portabilidad](DATA-PORTABILITY.md), [conteo por lado](REPETITIONS-BY-SIDE.md), [modalidades y récords](LOAD-MODE-ANALYTICS.md) y [paquete de revisión humana](review-kit/README.md). Algunos documentos históricos dicen «local/sin publicar» porque describen la entrega de entonces; el estado de publicación que rige esta revisión es `817cd52`.
