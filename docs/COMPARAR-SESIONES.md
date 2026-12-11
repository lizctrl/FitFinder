# FitFinder — Comparar sesiones

Etapa completada localmente el 10 de diciembre de 2026 sobre `89c9e38`. Lista para publicar; producción conserva Corregir datos de sesión.

## Experiencia

En **Mi espacio → Ver mi diario → Ver sesión → Comparar con otra sesión**, el registro de origen queda identificado como **A**. Elegir otra sesión **B** y confirmar **Comparar sesiones**. La selección excluye A y permite recorrer todo el historial mediante búsqueda y páginas de veinte opciones. Esta búsqueda es independiente de los filtros del diario.

Las tarjetas muestran el volumen real de A y B con barras relativas a esos dos valores. La tabla de totales compara ejercicios, series, repeticiones, volumen y minutos registrados. Cada ejercicio ofrece su comparación al abrir el detalle: series, repeticiones, volumen y carga máxima registrada. Las diferencias son **B − A**: pueden ser positivas, negativas o cero. No se atribuye un orden horario a sesiones de la misma fecha ni se recomienda aumentar cargas.

La comparación cambia al confirmar una selección; escribir otra búsqueda no sustituye el resultado actual. Cerrar devuelve el foco al botón de origen si sigue visible, o a la búsqueda del diario. Con una única sesión se informa que hacen falta dos y no se generan resultados. La selección y el resultado duran durante la visita; no se guardan en el historial.

## Cálculos y significado

Reutiliza `sessionDigest`, `itemRepCount` e `itemVolumeKg`, manteniendo el desglose individual como fuente exacta y los agregados antiguos como respaldo compatible. El volumen incluye calentamientos. Ejemplo verificado: **367 kg·rep en A y 490 en B → +123**. Corregir una serie de A cambia su volumen a 385 y la diferencia a +105; deshacer devuelve +123.

Los ejercicios presentes solo en una sesión se identifican como **Solo en A/B**. La otra columna y la diferencia muestran **—**, sin inventar un registro de cero. Una carga de cero realmente registrada conserva su cero. Si ambos volúmenes son cero, las dos barras tienen anchura cero.

La carga máxima registrada incluye calentamientos: describe el mayor peso de los registros, no un récord de series efectivas. Los registros sin desglose se identifican y utilizan sus valores agregados sin inferir clasificación. Los totales incluyen todos los ejercicios de cada sesión; por eso los cambios de ejercicios también pueden explicar un cambio de volumen.

La duración se compara en **minutos registrados**, sin atribuir a registros antiguos una precisión en segundos que no conservan. Las cifras se formatean hasta ocho decimales y los cálculos usan los valores canónicos existentes. No hay porcentajes de mejora, estimación de fuerza, equivalencia entre esfuerzos ni recomendaciones de entrenamiento.

## Integración y persistencia

Corregir series, nombre o duración y deshacer mediante los editores existentes refresca la comparación abierta. Los cambios de fecha actualizan sus etiquetas sin cambiar el significado de A y B. Los cambios externos a esta pestaña mantienen las condiciones de recarga del store; no se añade sincronización.

La comparación no escribe datos, crea sesiones ni modifica planes. Si el store conserva cambios solo en memoria, los cálculos utilizan ese estado y se mantienen sus avisos y opciones de respaldo. No añade claves, migraciones o dependencias. Se integra en el módulo diferido del diario y en su preparación offline existente. Las tablas por ejercicio se construyen solo al abrirlas.

## Accesibilidad y validación local

Controles nativos, estado anunciado al comparar, nombres A/B explícitos, tablas con títulos y encabezados de fila/columna, regiones desplazables con teclado y devolución del foco. Las barras son decorativas y los valores completos permanecen en texto. Se probaron 320 px, alto contraste, movimiento reducido, mil sesiones y apertura sin red después de preparar la descarga actual.

| Comprobación | Resultado |
| --- | --- |
| Lógica y recursos | 146/146 aprobadas |
| Suite completa Chromium y WebKit móvil emulado | 138/138, sin reintentos |
| Flujos específicos tras los ajustes finales de texto | 8/8 (5,8 s) |
| Cargas iniciales de laboratorio | 6/6 (6,6 s) |
| TypeScript, build, presupuestos y diff | Aprobados |
| JS inicial gzip | 49 537 / 50 000 bytes |
| CSS inicial gzip | 21 132 / 22 000 bytes |
| Descarga offline | 98 recursos, 2 513 820 bytes |

Cinco pruebas nuevas de lógica verifican totales exactos y diferencias, ausencia frente a cero real, identidad y fechas iguales, actualización tras corregir/deshacer, agregados y calentamientos. Cuatro recorridos nuevos por motor comprueban selección explícita sin escrituras, devolución del foco, actualización desde ambos editores, una sesión sola, cargas cero, búsqueda/paginación, historial extenso, teclado, alto contraste y uso offline.

En el navegador integrado se verificaron el estado de una sola sesión y una comparación entre dos sesiones sintéticas locales identificadas como QA, con volúmenes 0 y 240 kg·rep. No se usó VoiceOver ni se retomaron las pruebas físicas omitidas. Las mediciones de carga son de laboratorio local, no métricas de usuarios reales.

## Capturas reales

![Comparación de sesiones y ejercicios](comparison/report-chromium-desktop.png)

[Comparación en móvil emulado](comparison/report-webkit-mobile.png) · [Tarjetas en alto contraste Chromium](comparison/contrast-chromium-desktop.png) · [Tarjetas en alto contraste WebKit](comparison/contrast-webkit-mobile.png)

Las capturas largas del panel ocultan temporalmente la cabecera/navegación fija y el enlace de salto para evitar superposiciones en el recorte. La aplicación conserva ambos y los flujos se prueban con la navegación normal.

## Archivos y reproducción

`src/assistant/session-comparison.ts`, `src/components/session-comparison.ts/css`, integración en `session-diary.ts`, `tests/session-comparison.test.mjs` y `e2e/session-comparison.spec.ts`, más documentación y cuatro capturas.

Reproducir con `npm test`, `npm run build`, `npm run check:resources`, `npx playwright test` y `npx playwright test --config=playwright.performance.config.ts`. `FITFINDER_COMPARE_CAPTURE=1` regenera las capturas al ejecutar los flujos de esta etapa.


Actualización de publicación: `d7f8062` verificado en producción, GitHub Actions #27 correcto y Vercel Ready; 18/18 recorridos aislados sin reintentos. [Acta](releases/comparison-production.json). El resto describe la entrega y validación locales históricas.
