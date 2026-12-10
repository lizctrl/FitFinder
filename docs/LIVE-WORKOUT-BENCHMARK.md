# FitFinder Live Workout — benchmark y decisiones

Investigación de fuentes oficiales públicas realizada el 10 de diciembre de 2026. Se revisaron guías de uso, documentación de producto y ejemplos visuales publicados por las marcas. No se iniciaron sesiones en cuentas de terceros ni se verificó cada función en sus aplicaciones nativas. Los patrones observados orientan decisiones; no representan una comparación exhaustiva ni una certificación de las promesas comerciales.

## Entrenamiento activo

| Producto | Patrón observado en su documentación oficial | Aplicación propuesta a FitFinder |
| --- | --- | --- |
| Hevy | Valores previos junto al registro, marca explícita de serie, descanso automático y resumen antes de guardar. | Referencia anterior accesible sin abandonar la sesión; completar una serie mediante una acción clara; finalizar con confirmación. |
| Strong | Temporizador visible y ampliable; ajuste por ejercicio; distinción entre calentamiento y trabajo. | Descanso legible, controles amplios y tipo de serie explícito, sin tratar el calentamiento como una serie efectiva. |
| Fitbod | Detalle de ejercicio con instrucciones, historial, descanso, notas y esfuerzo opcional. | Mostrar lo esencial primero; detalles y RPE/RIR secundarios; reutilizar las instrucciones y el historial existentes. |
| JEFIT | Registro con valores anteriores, cambios dinámicos y resumen de duración, volumen, marcas y músculos. | Editar la sesión activa sin cambiar el plan original y cerrar con resultados calculados de los registros realmente completados. |
| StrengthLog | Botones de descanso ±30 segundos, tamaño XL opcional, copiado de sesión previa y edición de ejercicios. | Ajustes rápidos y cronómetro de lectura inmediata; consulta o copia controlada del registro anterior. |
| Ladder | Journal desplegable durante el entrenamiento y acceso a registros anteriores; secuencia guiada con ajustes de ritmo. | Mantener registro y descanso cerca del ejercicio actual, con controles explícitos de siguiente/anterior y pausa. |
| Boostcamp | Descanso por ejercicio, inicio automático y RPE opcional por serie. | Descanso que respeta el grupo guardado y esfuerzo opcional, sin obligar a completar campos secundarios. |
| Nike Training Club | Entrenamientos guiados y formato whiteboard con propósito, series, repeticiones y demostraciones. | Una secuencia comprensible del entrenamiento, con instrucciones disponibles y autonomía para avanzar. |

Fuentes primarias consultadas:

- Hevy: [registro durante el entrenamiento](https://www.hevyapp.com/features/track-workouts/) y [opciones de programación](https://www.hevyapp.com/features/exercise-programming-options/). La guía ilustra rutinas, entrenamiento vacío, valores previos, tipos de series, descanso y guardado; la pausa aparece en las opciones del cronómetro.
- Strong: [primer entrenamiento](https://help.strongapp.io/article/229-my-first-workout), [temporizador de descanso](https://help.strongapp.io/article/231-rest-timer) y [etiquetas de serie](https://help.strongapp.io/article/166-set-tags). La documentación separa los descansos de calentamiento/trabajo y excluye calentamientos de sus propias gráficas; FitFinder debe explicar sus reglas sin asumir que todos los productos calculan igual.
- Fitbod: [pantalla de detalle](https://help.fitbod.me/hc/en-us/articles/30721437384215-How-to-Navigate-the-Exercise-Details-Screen) y [refinamiento de la pestaña de entrenamiento](https://fitbod.me/blog/a-better-workout-tab/). La segunda es una referencia de diseño histórica; la guía de detalle consultada se actualizó en abril de 2026 y advierte que sus vídeos no tienen soporte offline.
- JEFIT: [preguntas frecuentes](https://www.jefit.com/support/faq) y [registro de sesiones](https://www.je.fit/features/log-track). Documenta tipos de series, notas, temporizador, historial y resumen. Sus capacidades nativas de bloqueo de pantalla/sincronización no se presuponen en FitFinder web.
- StrengthLog: [registrar entrenamiento](https://help.strengthlog.com/help-article/how-to-record-a-workout/), [temporizador](https://help.strengthlog.com/help-article/how-to-use-the-timer/) y [pausa](https://help.strengthlog.com/help-article/pause-your-workout/).
- Ladder: [Journal](https://www.joinladder.com/help-center/logging-workouts-journal) y [ritmo y ajustes](https://www.joinladder.com/help-center/ladder-workouts-and-settings). La guía diferencia explícitamente edición posterior en iOS de las limitaciones de la versión web. Su función de marcado automático no se adopta: FitFinder debe conservar confirmación humana de lo realizado.
- Boostcamp: [temporizador](https://www.boostcamp.app/features/rest-timer), [RPE](https://www.boostcamp.app/features/rpe-logging) y [registro](https://www.boostcamp.app/workout-tracker). Los artículos de funciones consultados indican actualización en octubre de 2026. Sus notificaciones nativas/Live Activities no equivalen a una capacidad de un sitio web.
- Nike: [qué ofrece NTC](https://www.nike.com/help/a/ntc-info/app). Se toma como referencia la claridad del formato whiteboard, no como evidencia de registro avanzado de cargas o RPE.

## Dirección para Signature Experience

Conservar grafito, lima, tipografía y componentes existentes. El ejercicio actual, sus números y la acción de completar dominan la pantalla; instrucciones, notas y esfuerzo opcional se despliegan a demanda. El descanso merece una banda estable y no un diálogo que bloquee todo el registro. Evitar un nuevo dashboard y no añadir fotografías o recursos de las marcas investigadas.

La navegación por botones complementa cualquier gesto. Campos etiquetados, foco visible, objetivos táctiles amplios y lectura de estado en texto: el color por sí solo no comunica una serie completada. No anunciar cada segundo mediante una región viva; anunciar solamente cambios relevantes, evitando saturación de tecnologías de asistencia. No se presupone validación con lector de pantalla ni dispositivo físico.

La finalización debe explicar qué se guardará y excluir series no completadas. Las marcas se comparan contra el historial anterior al entrenamiento; si no hay referencia, mostrar «primer registro», sin presentar una mejora ficticia. No inferir calorías, recuperación muscular, fatiga ni recomendaciones clínicas de RPE/RIR.

## Revisión arquitectónica y recomendaciones

El punto de partida es una SPA TypeScript/Vite, stores locales explícitos y un historial validado. Agenda y grupos contienen series/repeticiones/descanso previstos; el registro con contexto consulta sesiones anteriores. No existía un motor de entrenamiento activo ni un Service Worker registrado al iniciar esta investigación.

El formato histórico `Session.items` es agregado por ejercicio (`sets`, `reps`, `loadKg`), con un único elemento por identificador. Un entrenamiento con distintas cargas/repeticiones por serie no se debe convertir mediante promedios redondeados: alteraría volumen y récords. Cualquier ampliación debe preservar los detalles reales, validar y copiar profundamente los campos nuevos y mantener coherencia entre analítica, corrección/deshacer y respaldo. Las decisiones finales y las pruebas pertenecen al documento de arquitectura/entrega, no a este benchmark.

Una sesión activa necesita identidad estable y estados persistidos; el registro definitivo debe utilizar esa identidad para impedir duplicados al repetir la finalización o recuperar después de una recarga. El estado en curso debe separarse del historial completado. La recuperación no debe crear automáticamente una sesión terminada ni reemplazar silenciosamente la que ya está abierta.

Persistir referencias temporales y tiempo acumulado en pausas. Los intervalos sirven para refrescar la vista, no para contar segundos como fuente de verdad. Al volver de segundo plano, recalcular desde las referencias guardadas; definir qué ocurre con una interrupción o con un cambio del reloj del sistema y comprobarlo mediante pruebas.

## Offline, temporizadores y límites reales del navegador

Los navegadores retrasan temporizadores en pestañas inactivas. Un contador visual puede dejar de actualizarse aunque el cálculo temporal siga siendo recuperable. La referencia persistente permite corregir la cifra al volver, pero no garantiza ejecución puntual de un aviso con la pantalla bloqueada. [MDN: `setTimeout`](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout), [Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API).

Sonido sólo tras activación explícita y con manejo de rechazo o suspensión de Web Audio. Un permiso o gesto previo tampoco garantiza reproducción en segundo plano. Vibración es opcional y tiene disponibilidad limitada; la ausencia de soporte debe mantener un aviso visual usable. No describir el aviso como alarma del sistema. [MDN: autoplay](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay), [Vibration API](https://developer.mozilla.org/en-US/docs/Web/API/Vibration_API).

Una app ya cargada puede seguir calculando y escribiendo datos locales cuando pierde conexión, sin que eso garantice abrirla o recargarla offline. localStorage no es una transacción entre colecciones y su escritura puede fallar; debe conservarse la advertencia y una vía de exportación. IndexedDB ofrece transacciones pero no una protección absoluta contra eliminación, cuotas o políticas de almacenamiento.

Un Service Worker y una política versionada de caché pueden habilitar carga offline del shell, pero exigen pruebas de instalación, recarga sin red, actualización y recursos diferidos. No conviene introducir caché indefinida de toda la aplicación únicamente para afirmar que es PWA. La experiencia debe declarar con precisión qué se comprobó: sesión ya abierta sin red, recarga offline controlada, o funcionamiento completo. [MDN: operación offline y en segundo plano](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation).

Estas son restricciones de plataforma y criterios de implementación. Las pruebas locales de Chromium/WebKit no verifican iPhone físico, notificaciones de sistema, pantalla bloqueada ni ejecución de audio/vibración en un dispositivo real.
