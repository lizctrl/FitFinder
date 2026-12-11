# FitFinder — Repetir un entrenamiento

Publicada y verificada en `04a27f9`: GitHub Actions #24 aprobado (4 min 23 s), Vercel Production Ready/Current y 22/22 pruebas de producción aprobadas. [Acta](releases/repeat-production.json). Las mediciones y capturas siguientes documentan la entrega local original.

## Experiencia

En **Mi espacio → Entrenar en vivo → Repetir un entrenamiento**, buscar por nombre, ejercicio o fecha ISO y seleccionar una sesión anterior. La lista recorre todo el historial en páginas de veinte opciones; los controles de paginación aparecen cuando son necesarios. Cada ejercicio ofrece su desglose antes de confirmar **Preparar esta sesión**. Cerrar el panel o cambiar la selección no guarda nada.

La preparación conserva el nombre, orden de ejercicios, repeticiones, cargas canónicas en kg y clasificación de calentamiento/efectiva. Genera identificadores nuevos, fecha local actual y series pendientes. El esfuerzo, notas, duración y descansos de la sesión anterior no se presentan como realizados hoy. El descanso inicial es 60 segundos y se puede ajustar; el historial no conserva descansos reales por ejercicio. Los registros antiguos sin desglose se expanden con sus valores agregados iguales por serie, con un aviso explícito.

La nueva sesión conserva todas las acciones de Live Workout: ajustar cargas/unidades y series, comenzar, pausar, recuperar tras recarga, revisar, cancelar y finalizar. Únicamente las series completadas se registran al confirmar el cierre. Preparar no incrementa las estadísticas. El historial original, planes y agenda permanecen intactos. El origen `history:<id>` distingue la repetición de la realización de un grupo planificado.

## Integridad y alcance

- Reutiliza las validaciones, persistencia y protección de borradores activos de Live Workout; no añade claves ni migra esquemas.
- Relee el historial antes de preparar y rechaza cambios consecutivos de otra pestaña o una vista previa obsoleta. No constituye una transacción atómica entre pestañas.
- La copia conserva la precisión canónica; el formato de la vista previa es solo presentación. Caso verificado: 45,359237 kg.
- Los fallos de persistencia mantienen la preparación en memoria con el aviso y respaldo existentes; cerrar sin respaldo puede perder esos cambios.
- Funciona sin red después de preparar la descarga actual de Offline Ready. Se integra en el módulo diferido existente, sin dependencias nuevas.
- No recomienda progresiones de carga ni replica esfuerzo, marcas de completado o anotaciones antiguas.

## Validación

| Comprobación | Resultado |
| --- | --- |
| Pruebas de lógica y recursos | 132/132 |
| Suite de interfaz Chromium y WebKit móvil emulado | 112/112, sin reintentos (48,8 s) |
| Recorridos nuevos tras el ajuste visual final | 6/6 |
| Cargas iniciales de laboratorio | 6/6 (6,5 s) |
| TypeScript, build, presupuestos y diff | Aprobados |
| JS inicial gzip | 48 994 / 50 000 bytes |
| CSS inicial gzip | 21 132 / 22 000 bytes |
| Descarga offline de la compilación final | 96 recursos, 2 489 668 bytes |

Cuatro pruebas nuevas del store verifican copia exacta y datos reiniciados, compatibilidad con registros agregados y finalización independiente, rechazos por historial cambiado/datos inválidos/borrador activo y persistencia bloqueada. Tres recorridos nuevos por motor verifican revisión, conservación del original, registro parcial, búsqueda/paginación, resultados vacíos, rechazo de vista previa obsoleta, teclado, 320 px, alto contraste, movimiento reducido y preparación sin red. Se revisó además el estado vacío en el navegador integrado.

Datos sintéticos en contextos aislados. No se usó VoiceOver ni se retomaron las comprobaciones físicas omitidas de teclado virtual, rotación y pinza. Las mediciones de carga son de laboratorio local; no representan Core Web Vitals de usuarios reales.

## Capturas reales

Escritorio:

![Vista previa y confirmación](repeat/preview-chromium-desktop.png)

[Móvil emulado](repeat/preview-webkit-mobile.png) · [Alto contraste Chromium](repeat/contrast-chromium-desktop.png) · [Alto contraste WebKit](repeat/contrast-webkit-mobile.png)

## Archivos

`src/components/live-replay.ts`, integración y estilos en `live-workout.ts/css`, preparación en `src/state/live-workout.ts`, `tests/live-workout.test.mjs`, `e2e/repeat-workout.spec.ts`, documentación y capturas. También se consolida la evidencia de publicación anterior en `docs/releases/2026-12-10-production.json`.

Para reproducir: `npm test`, `npm run build`, `npm run check:resources`, `npx playwright test` y `npx playwright test --config=playwright.performance.config.ts`. `FITFINDER_REPEAT_CAPTURE=1` regenera las capturas al ejecutar los recorridos de esta etapa.
