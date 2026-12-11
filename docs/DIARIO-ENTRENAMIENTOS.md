# FitFinder — Diario de entrenamientos

Publicada y verificada en `1a8bb9d`: GitHub Actions #25 aprobado (4 min 31 s), Vercel Production Ready/Current y 14/14 pruebas de producción aprobadas. [Acta](releases/diary-production.json). Las mediciones y capturas siguientes documentan la entrega local original.

## Experiencia

**Mi espacio → Ver mi diario** abre un panel de sesiones completas. Incluye búsqueda por nombre, ejercicio y grupo muscular, sin distinguir mayúsculas ni acentos; intervalo de fechas civiles inclusivo; limpieza de filtros y páginas de diez sesiones. Los filtros se aplican al confirmar. Un intervalo invertido se rechaza sin sustituir los resultados anteriores. Las sesiones del mismo día se ordenan por nombre e identificador, sin atribuirles una hora de realización.

Cada sesión muestra fecha, ejercicios, series, repeticiones, volumen y duración registrada. El desglose se construye al abrirla: calentamientos y series efectivas, cargas, RPE/RIR, notas de serie, ejercicio y sesión. Los registros agregados conservan su presentación de valores iguales, identificada como registro sin desglose individual. Las notas se muestran como texto, incluso si contienen etiquetas HTML.

**Historial y corrección** lleva al ejercicio y a la página del registro exacto en el editor existente, con foco en su botón. Guardar y deshacer recalcula también el diario, sin otra interfaz de edición ni otra fuente de datos.

**Revisar para repetir** abre la sesión elegida en la revisión existente de Live Workout, también si está más allá de las primeras veinte opciones. Esta navegación no crea un borrador ni registra actividad; preparar sigue siendo una confirmación separada. Un entrenamiento activo o ilegible se conserva y se muestra un aviso.

## Cálculos y datos

El diario usa las sesiones existentes de `fitfinder.training.v1`. Reutiliza `itemRepCount` e `itemVolumeKg`: el desglose individual es la fuente exacta cuando existe y el registro agregado conserva su cálculo compatible. Los calentamientos cuentan en el volumen. Por ejemplo, 10×5 + 8×20,25 + 10×15,5 suma **367 kg·rep**; corregir la segunda serie a 6×30 produce **385**, y deshacer devuelve 367.

Los segundos de duración se muestran cuando el registro los conserva; de lo contrario se muestran sus minutos registrados. No se infieren relojes, descansos ni detalles de series ausentes. No se incorporan claves, migraciones, dependencias o escrituras nuevas. El diario presenta los avisos existentes del store cuando los cambios solo están en memoria.

## Rendimiento y accesibilidad

Panel y estilos diferidos; solo se muestran diez tarjetas por página y los ejercicios/series se construyen al abrir una tarjeta. El módulo se incluye en la preparación de Offline Ready, con lo que puede abrirse por primera vez sin red después de descargar la compilación actual. La caché estática no guarda las sesiones personales.

Formularios y controles nativos con nombres, estado de resultados anunciado, foco al llegar al registro y protección del entrenamiento activo. Verificados teclado, 320 px, alto contraste, movimiento reducido, mil sesiones y estado vacío. Inspección manual del estado vacío en el navegador integrado. No se usó VoiceOver ni se retomaron las pruebas físicas omitidas.

## Validación local

| Comprobación | Resultado |
| --- | --- |
| Pruebas de lógica y recursos | 136/136 |
| Suite completa Chromium y WebKit móvil emulado | 120/120, sin reintentos (50,0 s) |
| Flujos específicos del diario | 8/8 |
| Cargas iniciales de laboratorio | 6/6 (6,8 s) |
| TypeScript, build, presupuestos y diff | Aprobados |
| JS inicial gzip | 49 321 / 50 000 bytes |
| CSS inicial gzip | 21 132 / 22 000 bytes |
| Preparación offline | 98 recursos, 2 498 201 bytes |

Cuatro pruebas nuevas de lógica cubren desglose/agregados y recálculo, fechas inclusivas, búsqueda sin acentos y orden sin mutar el historial. Cuatro flujos nuevos por motor cubren navegación exacta a repetición, corrección y deshacer, protección del entrenamiento activo, fechas inválidas, páginas, ausencia de resultados, notas como texto, mil sesiones, funcionamiento sin red y accesibilidad visual/de teclado. Se usan contextos nuevos con datos sintéticos; las mediciones son de laboratorio local, no métricas de usuarios.

## Capturas reales

![Sesión completa en escritorio](diary/detail-chromium-desktop.png)

[Detalle de series en móvil emulado](diary/detail-webkit-mobile.png) · [Alto contraste Chromium](diary/contrast-chromium-desktop.png) · [Alto contraste WebKit](diary/contrast-webkit-mobile.png)

## Archivos y límites

- `src/assistant/session-diary.ts`: consulta descriptiva y resumen con los cálculos existentes.
- `src/components/session-diary.ts/css`: filtros, tarjetas y detalle diferido.
- `training-hub.ts`, `exercise-history.ts`, `main.ts`: panel, atajo y selección del registro exacto.
- `live-replay.ts`, `live-workout.ts`: selección explícita para revisar, sin preparar automáticamente.
- `scripts/build-offline.mjs`, pruebas unitarias/E2E y fixture del generador offline.

El diario filtra sesiones completas; no filtra ni oculta ejercicios dentro de ellas. No incluye borrado, cambio de fecha/nombre o exportación individual de sesiones: el respaldo integral y los editores existentes mantienen su alcance. No añade sincronización ni transacciones entre pestañas. Los filtros de esta vista duran durante la visita; los datos del entrenamiento conservan su persistencia actual. No se afirma validación en iPhone físico.

Reproducción: `npm test`, `npm run build`, `npm run check:resources`, `npx playwright test` y `npx playwright test --config=playwright.performance.config.ts`. `FITFINDER_DIARY_CAPTURE=1` regenera las capturas al ejecutar `e2e/session-diary.spec.ts`.
