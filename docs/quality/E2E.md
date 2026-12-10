# Flujos de navegador automatizados

La etapa añade pruebas de integración de interfaz sobre la compilación de producción. Cada caso usa un contexto de navegador nuevo y el origen local exclusivo 127.0.0.1:5192. No usa el perfil personal de Chrome ni toca Vercel, rutinas del iPhone o un proveedor de IA.

## Cobertura

Los mismos diecinueve casos se ejecutan en Chromium de escritorio y en WebKit con emulación de iPhone 13:

1. Mapa frontal/posterior, Enter y Espacio, casillas equivalentes, selección múltiple y limpiar filtros.
2. Modal, foco inicial y circular con Tab, retorno al disparador y recursos WebP sin solicitar PNG en ese recorrido.
3. Favoritos conservados tras recargar.
4. Rutina con grupo por día, ejercicio, prescripción guardada, recarga y descarga de un PDF con cabecera válida.
5. Resultados del asistente, creación confirmada de grupo y foco del mensaje de éxito.
6. Importación de JSON inválido, recuperación con archivo válido, cancelación, asociación del error y deduplicación.
7. Edición de propuesta local, foco después de subir/quitar y confirmación del plan.
8. Registro de sesión inválido y válido, mensaje local enfocado y persistencia.
9. Agenda mensual: fechas, nombre obligatorio, recarga, foco al abrir, reprogramación, navegación, validación recuperable, retirada de fecha, PDF y ancho móvil (publicada en 588a056).
10. Mi espacio y fechas reales: hoy, semana actual, grupos sin fecha, exclusión de otras semanas, fecha planificada y conservación de la fecha real (publicado en b94493f).
11. Historial por ejercicio: importación de sesiones, filtrado, paginación, foco en límites, valores y recarga (publicado en 4f4c4e8).
12. Corrección por ejercicio: cancelar, validar, guardar, deshacer, recargar, conservar otros ejercicios y foco local (publicado en 0b2bf72).

La prueba del PDF comprueba descarga y formato, sin sustituir una revisión visual de sus páginas. Los casos no hacen llamadas al proveedor generativo. Se bloquean las fuentes externas para que su disponibilidad no condicione el recorrido.

## Ejecución

- Instalar dependencias con `npm ci`.
- Instalar navegadores con `npx playwright install chromium webkit` (en Linux CI, añadir `--with-deps`).
- Ejecutar `npm run test:e2e`. Compila primero la app, abre un servidor preview temporal y ejecuta los casos.
- Consultar el reporte con `npx playwright show-report`. Los fallos conservan captura y traza en directorios ignorados por Git.

El puerto 5192 debe estar libre. No se reutiliza un servidor existente para evitar comprobar otra compilación por accidente. No hay pausas fijas ni reintentos que oculten fallos; las verificaciones esperan condiciones observables.

## Integración continua

El workflow Validate FitFinder instala Node 22, ejecuta npm ci, las 60 pruebas de lógica/recursos, instala Chromium y WebKit y lanza test:e2e, que también verifica la compilación. Si falla, conserva el informe y las trazas durante siete días como artefacto del workflow.

La configuración se publicó en el commit `29341ac`. GitHub Actions completó correctamente la [ejecución #10](https://github.com/lizctrl/FitFinder/actions/runs/48394878873), con el job validate aprobado en 1 minuto y 16 segundos el 9 de diciembre de 2026. La validación local completó 16 de 16 ejecuciones en 16,1 segundos, sin reintentos, junto con las 60 pruebas existentes y la compilación. Se usaron Playwright 1.65.2, Chromium 159 y WebKit 27.2 en macOS con Node 25.8.1; la configuración remota declara Node 22. La primera tentativa solo falló por faltar los binarios de prueba; tras instalarlos no aparecieron fallos de los flujos.

## Alcance

WebKit con viewport y eventos móviles es una emulación. No equivale a Safari en el iPhone físico, teclado virtual completo, gesto de pinza o rotación física. Esas tres pruebas manuales siguen omitidas por decisión de la usuaria. VoiceOver permanece excluido. Esta suite tampoco certifica WCAG ni mide Core Web Vitals.

La ampliación local de agenda añade un caso por navegador (18 ejecuciones en total) y eleva las pruebas de lógica/recursos a 64. El PDF con fecha se revisó también visualmente en esta etapa; las comprobaciones automáticas mantienen descarga y cabecera válida.

La conexión local de Mi espacio con la agenda eleva la suite a diez casos por navegador (20 ejecuciones) y las pruebas de lógica/recursos a 66.

La ampliación local de historial eleva la suite a once casos por navegador (22 ejecuciones) y las pruebas de lógica/recursos a 68.

La ampliación local de corrección eleva la suite a doce casos por navegador (24 ejecuciones) y las pruebas de lógica/recursos a 70.

## FitFinder Progress — ampliación local

Siete casos nuevos por proyecto: vacío sin gráficos ficticios; cifras/filtros/récords/tablas/teclado; corrección/deshacer con recálculo y persistencia; 320 px con detalles abiertos; revisión visual y enlace al historial; colores forzados/movimiento reducido/foco al adaptar tamaño; 1000 sesiones con calendario completo y DOM acotado. Total: 38 ejecuciones en dos navegadores. Las pruebas de lógica/recursos suben a 79. Condiciones, capturas y límites en [FITFINDER-PROGRESS.md](../FITFINDER-PROGRESS.md).


## Body Intelligence — validación local

`e2e/body.spec.ts` incorpora cinco flujos en dos motores (10 ejecuciones): atlas vacío y teclado, actividad/distribución/personalizado, navegación contextual y foco tras favoritos, historial/corrección/deshacer/Progress/persistencia y responsive/alto contraste. La suite completa suma **54 ejecuciones aprobadas**. Las capturas reales y las diferencias de plataforma resueltas se describen en [Body Intelligence](../BODY-INTELLIGENCE.md). La etapa anterior registro con contexto se verificó también contra producción en seis contextos aislados; esa prueba no sustituye las pruebas físicas omitidas.


## Signature Experience — validación local

`e2e/signature.spec.ts` añade dos flujos en dos motores: galería/estados y matriz de ocho anchos. El total es **58 ejecuciones aprobadas**. Comprueba búsqueda con foco, controles de filtro/registro ≥44 px, texto del asistente en columna amplia, navegación y ausencia de desbordamiento en 320/360/390/430/768/1024/1440/1920. Las 91 pruebas y los seis perfiles/muestras de carga siguen aprobados; la evidencia visual no se reduce a tests. [Tres rondas, galería y límites](../SIGNATURE-EXPERIENCE.md). Body Intelligence anterior se comprobó también contra producción: diez flujos aislados aprobados.


## Respaldo integral — validación local, 10 de diciembre de 2026

`e2e/backup-integral.spec.ts` añade seis flujos por motor: exportación y restauración a contexto nuevo con cancelación y persistencia; conflictos e idempotencia con corrección/deshacer; archivos y almacenamiento dañados; capacidad acumulada de sesiones; fallo parcial de escritura recuperable mediante descarga; y capacidad acumulada de rutinas antes de escribir. Total **70 ejecuciones aprobadas**, sin reintentos. Las pruebas de lógica/recursos suman **95**. Se verifican perfil/precaución, agenda, descansos y actualización de Progress. Revisión manual adicional a 320 px, teclado y enlace directo `#backups`, sin VoiceOver ni pruebas físicas omitidas. [Capturas y límites](../RESPALDO-INTEGRAL.md). Signature se publicó antes: CI #21, Vercel y veinte pruebas aisladas de producción aprobadas.


## Live Workout — validación local

`e2e/live-workout.spec.ts` añade ocho flujos en dos motores: sesión completa con unidades/esfuerzo/valores variables y analítica/corrección/deshacer; relojes/pausa/recarga/recuperación y uso cargado sin red; gestión dinámica y cancelación; grupo fechado y vínculo con agenda; respaldo activo entre contextos con cancelación y protección de otro borrador; teclado/alto contraste/movimiento reducido/responsive; foco útil y revisión renovada tras editar; y fallo final de persistencia con reintento sin duplicar. Total **86/86**, sin reintentos (45,5 s), más **117/117** pruebas de lógica/recursos y seis cargas de laboratorio. Se corrigieron en la revisión manual el guardado inmediato de campos, foco tras completar, estado abierto de opciones y la ocultación del título de resumen por el descanso fijo. [Entrega, doce capturas y límites](../LIVE-WORKOUT.md). Respaldo integral se publicó y verificó primero en producción: doce pruebas en contextos aislados. No se usó VoiceOver ni se retomaron las pruebas físicas omitidas.


## Offline Ready — validación local

`e2e/offline.spec.ts` incorpora cuatro recorridos por motor: preparación explícita y entrenamiento/recarga/respaldos/nueva pestaña sin red; dos revisiones del worker con sesión y múltiples pestañas protegidas; expulsión/reparación/retirada de descargas sin borrar favoritos/rutinas/sesiones y exclusión de API privada; y 320 px/teclado/alto contraste/movimiento reducido con borrador ilegible. Total **94/94** sin reintentos, más **123/123** pruebas de lógica y seis cargas de laboratorio. Se comprueba `fromServiceWorker()` y se corta la red del contexto; no se simula el éxito solo con un indicador. El servidor aislado de actualizaciones sirve archivos reales de dist con dos revisiones del worker. [Capturas, condiciones y límites](../OFFLINE-READY.md). No se usó VoiceOver ni se realizaron pruebas físicas o instalación nativa.


## Corrección por serie — validación local

Seis casos nuevos de `e2e/series-correction.spec.ts` en dos motores: corrección/cancelar/guardar/deshacer con recálculo; añadir/quitar/validar/unidades exactas; clasificación/opcionales/respaldo; otra pestaña y borrador obsoleto; primera apertura del editor sin red con teclado/alto contraste a 320 px; y cuota bloqueada con descarga de cambios en memoria y deshacer. El recorrido previo de Live Workout abre explícitamente Editar con valores iguales para comprobar esa alternativa. Total **106/106**, sin reintentos, además de **128/128** pruebas de lógica y seis cargas. [Evidencia, cuatro capturas y límites](../CORRECCION-POR-SERIE.md). Sin VoiceOver ni pruebas físicas nuevas.
