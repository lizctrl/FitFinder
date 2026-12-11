# MR3.7 — Validación local de repeticiones por lado

11 de diciembre de 2026 · base `0b75ea8` · sin publicar.

## Casos nuevos

Nueve pruebas unitarias cubren:

- Modalidad válida, ausencia de campo y rechazo de valores desconocidos/nulos, combinación con segundos o ejercicios no incluidos.
- Cálculo de ambos lados y lados individuales, carga intacta, suma de volumen, copias y conservación del agregado anterior.
- Corrección explícita, deshacer a formato agregado anterior y recarga sin convertir datos.
- Preparación de Live, añadido de series, finalización y repetición conservando modalidades, y legado sin inferencias.
- Guardado de rutina, actualización numérica sin perder modalidad y retirada explícita de lado.
- Comparación entre modalidades distintas, totales de Progress y exclusión de récords convencionales.
- Referencias uniformes frente a registros mezclados y protección de lectora.
- Respaldo integral/por partes, firmas de rutinas y cuota que conserva el borrador sin sobrescribir disco.
- Contrato remoto que rechaza que el proveedor decida la modalidad. Transporte de pruebas controlado; sin proveedor real ni gasto.

Cinco escenarios × Chromium escritorio y WebKit iPhone 13 emulado:

1. Live guarda por cada lado/izquierdo/derecho, calcula 3 series, 28 repeticiones y 304 kg·rep con los datos sintéticos del caso, muestra desglose y conserva datos tras recarga.
2. Registro agregado anterior conserva su formato al abrir/cancelar; corrección explícita y deshacer recuperan el original sin desglose.
3. Ficha/rutina permiten elegir modalidad, PDF identifica el lado y registro manual conserva la modalidad realizada.
4. Respaldo activo restaura modalidades en contexto nuevo sin crear historia realizada.
5. Selector con teclado/foco a 320 px, alto contraste, movimiento reducido, sin conexión y recarga.

La regresión completa mantiene los demás flujos de perfil, equipamiento, agenda, Progress/Body, diario/comparación, correcciones/deshacer, importación/exportación, exclusión de escritor, duración, cronómetros y avisos.

## Revisión visual

Navegador integrado: origen independiente `http://127.0.0.1:5204/#live-workout`, sesión sintética «QA · repeticiones por lado», preparada con Remo y sin series completadas ni historia guardada. Modalidad de primera serie seleccionada explícitamente y conservada tras recarga. Se verificó el selector con teclado y foco visible. La inspección detectó una compresión del botón Completar serie: se corrigió colocando el nuevo control en una fila propia y se añadió una comprobación geométrica.

![Vista real del navegador integrado](preview-desktop.jpg)

Capturas aisladas: [resumen Chromium](summary-chromium-desktop.png), [resumen WebKit](summary-webkit-mobile.png), [offline Chromium a 320 px](offline-chromium-desktop.png), [offline WebKit a 320 px](offline-webkit-mobile.png).

PDF de ambos motores renderizados con Poppler y fuentes del sistema, inspeccionados visualmente sin cortes ni solapamiento en la etiqueta «12 rep izq.»: [PDF Chromium](plan-chromium-desktop.pdf), [PDF WebKit](plan-webkit-mobile.pdf), [render Chromium](pdf-preview.png), [render WebKit](pdf-webkit-preview.png). Ilustraciones existentes conservadas; esta revisión del documento no certifica su anatomía.

## Resultados

- Unitarias: **220/220**, sin fallos ni omisiones.
- Build: TypeScript, Vite y manifiesto offline correctos.
- Recursos: **49.734 / 50.000 bytes** JS inicial gzip; **21.435 / 22.000** CSS. Límites conservados.
- Offline explícito: **105 recursos, 2.567.963 bytes**, versión `c60fc7ca80f3a3f8`.
- Navegador: **258/258**, dos motores, sin fallos, omisiones ni reintentos; 2,2 min.
- Rendimiento: **6/6**, 8,0 s; medición de laboratorio local.
- `git diff --check`: correcto.

La carga diferida de controles de lado y referencias anteriores permite conservar el presupuesto inicial. El manifiesto y su prueba incluyen ambos módulos. Fallo de referencias no impide el registro manual; campos y modalidades del plan permanecen disponibles. No se añadieron dependencias, claves de almacenamiento, versiones, migraciones o servicios.

## Archivos modificados

- `src/types/training.ts`, `routine.ts`, `live-workout.ts`: modalidad opcional, validadores, copias, etiquetas y cálculos.
- `src/state/training.ts`, `routines.ts`, `live-workout.ts`: validación y conservación en lectura/escritura, planes y sesión.
- `src/assistant/record-context.ts`, `session-comparison.ts`, `workout-agents.ts`, `hybrid.ts`: referencias compatibles, comparación, estimación y contrato remoto.
- `src/components/rep-side-control.ts`, `add-to-routine.ts`, `routines-view.ts`, `live-workout.ts/.css`, `training-hub.ts`, `record-reference.ts`, `exercise-history.ts`, `series-record-editor.ts`, `session-comparison.ts`, `progress-center.ts`: controles, corrección, foco y explicación de métricas.
- `src/services/backup.ts`, `routine-pdf.ts`: firmas, conservación y PDF.
- `server/workout.mjs`: contrato remoto sin inferencia de lado.
- `scripts/build-offline.mjs`, `tests/offline.test.mjs`: nuevas entradas diferidas y fixture.
- `tests/rep-sides.test.mjs`, `tests/gateway.test.mjs`, `e2e/rep-sides.spec.ts`: pruebas.
- `docs/REPETITIONS-BY-SIDE.md`, roadmap, preparación comercial, revisión de contenido, Live y esta carpeta: alcance, evidencia y pendientes.

## Límites pendientes

Sin publicación ni cambios en datos personales de producción. No se usó VoiceOver ni se repitieron pruebas físicas de teclado virtual, rotación o pinza omitidas por la usuaria. WebKit móvil es emulación. Revisión profesional de técnica, anatomía y ciclos alternos, gráfica/récords por modalidad y observación de usuarios siguen pendientes. Los clientes antiguos pueden perder la modalidad al reescribir; conservar respaldo y cerrar versiones anteriores antes de una futura transición autorizada. No se infiere equivalencia física entre una serie de ambos lados y dos series unilaterales.

Se conservaron desde HEAD las capturas/PDF de etapas anteriores regenerados por la suite. No se publicó ni se modificó la instalación de producción.
