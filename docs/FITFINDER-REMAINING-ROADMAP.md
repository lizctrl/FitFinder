# FitFinder: qué falta y qué conviene hacer después

**11 de diciembre de 2026 · revisión de producción `817cd52`.** Documento explicativo, sin autorizar implementación, publicación, servicios ni gastos. Complementa [MASTER-ROADMAP](MASTER-ROADMAP.md); no lo reemplaza con otra lista de módulos. [Guía de uso](FITFINDER-USER-GUIDE.md) · [Inventario de capacidades](FITFINDER-CURRENT-CAPABILITIES.md).

## 1. Qué falta del plan original

El primer encargo era una web de portafolio para explorar unos veinte ejercicios, filtrar, abrir fichas, guardar favoritos y crear rutinas con persistencia local, sin backend ni cuenta. **Ese alcance funcional está cubierto** y se amplió considerablemente: agenda, grupos, PDF, Live, historial/correcciones, Progress y mapa no eran requisitos de aquella primera versión.

| Requisito original | Estado actual | Qué sigue abierto |
| --- | --- | --- |
| Catálogo de unos 20 ejercicios y búsqueda/filtros | Disponible | Ampliarlo no es necesario para cumplir la cantidad original; sí importa para un servicio comercial más útil. |
| Ficha ilustrada e instrucciones | Disponible como interfaz; contenido parcialmente validado | Revisión profesional de anatomía, técnica, material, dificultad y dosificación. |
| Favoritos persistentes | Disponible | Continuidad entre dispositivos no estaba en la primera versión. |
| Rutinas: crear/editar/quitar/guardar | Disponible | Validar que principiantes distingan contenedor, grupo, fecha y entrenamiento realizado. |
| Aspecto cuidado y adaptable | Disponible | Pulir claridad con observación real; no reiniciar el diseño. Negro/grafito/lima responde a la referencia posterior aceptada, no al esquema turquesa inicial. |
| Teclado, contraste, accesibilidad y buen rendimiento | Parcial como validación integral | Auditoría especializada y pruebas físicas que no se hayan omitido. Sin VoiceOver por instrucción de la usuaria. |
| GitHub, Vercel y publicación | Disponible | Ya publicado hasta `817cd52`; no hay una nueva publicación en esta revisión. |
| Documentación y explicación de uso | Disponible, ampliada con esta entrega | Mantener estas guías al cambiar el producto y validarlas con personas nuevas. |

La pregunta actual ya no es «¿falta la aplicación original?», sino «¿qué necesitamos para que personas reales confíen en ella cada semana y quieran seguir usándola?».

## 2. El siguiente paso prioritario: validar el circuito existente

Mi recomendación es **revisión profesional + primera sesión observada**, no añadir inmediatamente otro gran módulo.

En el recorrido se pudo completar el entrenamiento y recuperar los datos. También se observó que Mi espacio acumula muchas secciones y que una persona debe aprender varias distinciones: plan/realizado, Asistente/propuesta local, perfil/cuenta, descargar app/respaldar datos. Probarlas con usuarios es más valioso ahora que asumir que el número de funciones equivale a facilidad de uso.

El [paquete de revisión](review-kit/README.md) ya tiene veinte fichas y 140 áreas pendientes. No hay profesional asignado ni dictámenes obtenidos. El [plan beta](BETA-LAUNCH-PLAN.md) está preparado, pero no hay una cohorte reclutada ni métricas reales.

| Orden | Mejora propuesta | Valor para el usuario | Dependencias | Cómo aceptar la etapa |
| --- | --- | --- | --- | --- |
| **P0 · ahora** | Revisar profesionalmente la ruta mínima de ejercicios y prescripciones | Confiar en lo que ve y en la unidad de registro | Profesional cualificado, alcance y evidencia por ficha | Dictámenes reales, correcciones verificadas y versión de contenido identificada. Cero aprobaciones inventadas. |
| **P0 · ahora** | Observar una primera sesión con adultos del segmento | Poder preparar, entrenar, guardar y volver sin ayuda continua | Autorización de invitaciones, consentimiento y responsable de soporte/privacidad | Medir tareas intentadas, ayudas, errores y comprensión del guardado local; resultados desconocidos hasta observarlos. |
| **P1 · después de observar** | Simplificar los accesos al entrenamiento de hoy y a continuar/repetir | Menos búsqueda y menos pulsaciones durante el entrenamiento | Hallazgos reales; conservar todos los flujos actuales | Menor tiempo y errores en tareas equivalentes sin pérdida de funciones ni datos. |
| **P1** | Explicar mejor las dos ayudas, plantilla y plan frente a registro | Saber qué botón elegir sin aprender la arquitectura | Texto probado con usuarios y diseño actual | La persona describe correctamente qué se guarda y cuándo. |
| **P1** | Completar validación móvil, accesibilidad y recuperación | Poder usarla con poca precisión táctil, zoom o condiciones adversas | Dispositivos y método acordado; respetar exclusiones existentes | Evidencia física y especializada separada de emulación; ninguna pérdida silenciosa en casos verificados. |
| **P1–P2** | Ampliar catálogo y material audiovisual revisado | Representar mejor su entrenamiento y aprender movimientos con más claridad | Revisión profesional, derechos de imagen/vídeo y presupuesto si procede | Variantes bien definidas, equipo y medidas correctos, subtítulos y referencias; no solo imágenes adicionales. |
| **P2 · si hay retorno** | Cuentas, sincronización y recuperación seguras | Cambiar de teléfono sin depender únicamente de archivos manuales | Arquitectura Cloud, propiedad, conflictos, privacidad, soporte y costos autorizados | Restauración y sincronización verificadas sin duplicar ni sobrescribir cambios; exportar/borrar con control. |
| **P2** | Metas y programas progresivos revisados | Saber qué seguir durante varias semanas | Contenido firmado y objetivos del segmento | Objetivo comprensible, evolución trazable, ajustes revisables; no subida automática de cargas sin evidencia. |
| **P2** | Récords de tiempo y otras medidas útiles, si se necesitan | Entender mejoras en planchas sin forzar una métrica de carga | Semántica profesional de duración/lado y demanda observada | Historia antigua preservada, no mezclar duración con volumen ni inferir lados. |
| **P2** | Ejercicios propios y variantes, si el catálogo limita a los usuarios | No abandonar la app por faltar un movimiento habitual | Modelo de medición, imágenes/derechos, distinción entre contenido personal y revisado | Crear/editar sin romper historia ni presentar contenido personal como certificado. |

No propongo nuevas fechas de entrega ni costos. Un criterio pendiente no se convierte en alcanzado por tener una prueba automatizada.

## 3. Estado de las 18 áreas del plan comercial ampliado

| Área | Estado desde el producto | Lo que queda | Prioridad/dependencia |
| --- | --- | --- | --- |
| Signature Experience | Disponible | Coherencia y claridad de tareas observadas; no otro rediseño total | P1, después de investigación de uso |
| Live Workout | Disponible | Pulir velocidad, referencias y avisos; validar en contexto físico | P0–P1, núcleo del producto |
| Cloud | Pendiente | Cuenta, propiedad, sincronización, recuperación y soporte | P2, integridad y autorización de servicio/costo |
| Onboarding y personalización | Parcial | Perfil y guía existen; primera sesión no validada con usuarios | P1, contenido y observación |
| Goals y récords | Parcial | Récords de carga sí; ciclo completo de metas no | P2, demanda y cálculos claros |
| Programs | Pendiente como oferta profesional | Propuestas/plantillas no son programas revisados de varias semanas | P1 ruta mínima; ampliación P2 |
| Biblioteca audiovisual | Parcial | Veinte ilustraciones IA; revisión y vídeos/licencias profesionales pendientes | P1 revisión; P2 expansión |
| Body Intelligence | Disponible con alcance limitado | Atlas por siete grupos y registros; revisión anatómica pendiente | P1, no prometer biometría |
| AI Coach | Parcial como ayudas locales; entrenador autónomo pendiente | Evaluación profesional/modelo, permisos, límites de costo y herramientas seguras | P3; antes Cloud y utilidad demostrada |
| Offline | Disponible para alcance preparado; parcial universalmente | Evidencia física adicional y límites claros; no PDF/IA remota offline | P0–P1, datos y recuperación |
| PWA y móvil | Parcial | Web responsive/manifest; instalación física no acreditada, nativo inexistente | P1 web, P2 instalación, nativo posterior si aporta |
| Seguridad, privacidad y accesibilidad | Parcial | Controles locales no sustituyen auditoría, soporte y garantías comerciales | P0–P1, puerta antes de vender |
| Beta privada | Pendiente | Asignar responsables, reclutar con permiso, observar y corregir | P1, sin invitaciones automáticas |
| Pro y monetización | Pendiente | Validar retorno/precio y servicio antes de integrar pagos | P2, no cobrar por una promesa de continuidad inexistente |
| Integraciones deportivas | Pendiente | Apple Health, relojes, Strava, etc., con privacidad y APIs autorizadas | P3 |
| Comunidad | Pendiente | Problema validado, masa crítica y moderación | P3, no necesaria para probar el núcleo |
| Coach Pro | Pendiente | Cuentas/roles, consentimiento, gestión de clientes y soporte | P3; validar B2B por separado |
| Marketing y crecimiento | Parcial | Sitio público existe; no hay embudo ni retención medida | P1 investigación/distribución manual; campañas posteriores |

**No verificadas**, aunque existan piezas técnicas: llamada a IA externa, instalación en un móvil real, avisos con app cerrada/bloqueada y accesibilidad física completa. No son promesas que se deban vender hoy.

## 4. Qué priorizar para competir

Las referencias actuales refuerzan tres necesidades concretas, sin necesidad de copiarlas:

- **Registro rápido con contexto:** Hevy conecta rutinas, registro y rendimiento en su [descripción oficial de funciones](https://www.hevyapp.com/features/). FitFinder ya conecta esos pasos; conviene mejorar su descubrimiento y velocidad antes de crear más destinos.
- **Contenido que cubra la rutina habitual:** la [biblioteca oficial de Hevy](https://www.hevyapp.com/features/exercise-library/) ofrece instrucciones, demostraciones y creación de ejercicios propios. Para FitFinder, el paso sensato es una biblioteca revisada que cubra el segmento elegido y luego variantes personales si hacen falta; no perseguir una cantidad arbitraria.
- **Continuidad confiable:** [Strong](https://www.strong.app/) presenta registro, progreso, acceso entre dispositivos y exportación como parte de su propuesta. FitFinder tiene exportación manual, pero carece de la continuidad automática que muchos usuarios pueden esperar. Cloud debe ser una inversión seria en datos y soporte, no solo una pantalla de acceso.

Fuentes oficiales consultadas el 11 de diciembre de 2026; sus descripciones comerciales no son una prueba independiente de calidad ni requieren que FitFinder adopte su modelo social o de pago. No se compararon precios ni se contrataron servicios.

### La ventaja que sí conviene construir

Un cuaderno de fuerza en español, visual, flexible para agrupar por mes/día y transparente sobre lo realizado y lo guardado. Su fortaleza potencial es que el usuario entienda sus datos y vuelva a entrenar con confianza. Esa preferencia todavía debe medirse, no anunciarse como diferenciación demostrada.

Evitaría por ahora una red social, integraciones múltiples, gamificación decorativa y un «AI Coach» autónomo. Añaden costo y riesgo antes de resolver la técnica, el retorno y la recuperación. Tampoco convertiría seguridad básica, exportación o correcciones en obstáculos de pago.

## 5. Cómo saber que avanzamos

Antes de añadir más funciones, registrar en una beta consentida:

| Pregunta de producto | Medida propuesta, todavía sin resultados |
| --- | --- |
| ¿Entiende cómo empezar? | Personas que completan preparar→guardar sin ayuda / personas que lo intentan; objetivo propuesto del plan: ≥80%. |
| ¿Sabe dónde están sus datos? | Personas que explican correctamente alcance local y respaldo / personas preguntadas; objetivo propuesto: 100%. |
| ¿Confía en guardar y recuperar? | Guardados durables / guardados confirmados; cualquier pérdida silenciosa bloquea expansión. Restauraciones logradas / intentos autorizados. |
| ¿El registro es cómodo? | Tiempo de preparación, número de ayudas/errores y observaciones durante una sesión. No solo satisfacción declarada. |
| ¿Vuelve por decisión propia? | Retorno en segunda semana entre quienes tienen seguimiento disponible. El plan propone ≥50%; actualmente desconocido. |
| ¿Tiene valor por el que pagaría? | Motivos de retorno, alternativa que sustituye y evidencia de disposición a pagar; sin integrar cobros para averiguarlo. |

Estas cifras son criterios de investigación, no métricas actuales. El recorrido de QA con datos ficticios no cuenta como activación de usuarios, sesión física ni retención.

## 6. Entrega de esta revisión

Se crearon únicamente las tres guías solicitadas y 41 capturas reales en `docs/user-guide-images/`. No hubo cambios en código, datos del catálogo o configuración, ni commit, push, publicación, campañas, invitaciones o llamadas de pago. Las acciones de la demostración afectaron datos sintéticos del navegador de pruebas, no un servicio multiusuario.

La prioridad que queda preparada es coordinar revisión profesional y observación del circuito con responsables reales. A partir de sus resultados se elige una mejora concreta de claridad/rapidez, se comprueba que conserve los datos y luego se decide su publicación por separado.
