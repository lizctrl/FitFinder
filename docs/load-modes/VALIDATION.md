# MR3.8 — Validación local

11 de diciembre de 2026 · base `5ba33fe` · sin publicar.

| Comprobación | Resultado |
|---|---|
| `npm test` | 226/226, sin fallos ni omisiones |
| Regresión completa de navegador | 266/266, Chromium y WebKit, sin reintentos ni omisiones; 2,5 min |
| Último ajuste de texto | 8/8 escenarios de modalidad repetidos tras el ajuste de concordancia singular/plural |
| Rendimiento | 6/6; 9,5 s; laboratorio local |
| Build | TypeScript, Vite y manifiesto offline correctos |
| Recursos del build final | JS inicial gzip 49.745 / 50.000 bytes; CSS 21.467 / 22.000 |
| Descarga offline explícita | 105 recursos, 2.569.602 bytes; versión `3e611bc1f5733bc9` |
| `git diff --check` | Correcto |

La regresión completa y rendimiento se ejecutaron antes del último ajuste de texto; el build final, los presupuestos y los ocho escenarios nuevos se verificaron después. El cálculo no cambió con ese ajuste. No se añadieron dependencias ni se elevaron presupuestos.

## Cobertura nueva

Seis pruebas unitarias: curvas y marcas independientes; base previa del período por modalidad; agregados anteriores sin atribución de lado; calentamientos/0 kg; totales invariantes y ausencia de mutación; corrección/cambio de modalidad/deshacer; máxima diaria única; períodos 7/30/90/todo, vacío y futuro. Se conserva la suite anterior de fechas/zonas horarias y persistencia.

Cuatro escenarios × dos motores:

1. Selector cambia cargas/marcas y base histórica, conserva período y no escribe datos; totales intactos.
2. Corrección de carga y deshacer actualizan el gráfico abierto y conservan la modalidad seleccionada.
3. Agregado anterior produce vacío en un lado sin registros, sigue disponible sin lado, con teclado/foco, 320 px, alto contraste, movimiento reducido y sin red.
4. Historial vacío permite elegir modalidad, conserva foco y no crea preferencias o actividad.

La suite completa conserva planes, historial, copias integrales/partes, restauración, correcciones, escritor exclusivo, agenda, Body, duración, cuentas atrás, avisos y conteo por lado.

## Capturas reales

Navegador integrado: `http://127.0.0.1:5205/#home`, origen nuevo con tres sesiones sintéticas importadas por la interfaz. No se usaron ni alteraron datos de producción u otras vistas locales. Selección **Solo lado izquierdo**: curva 7 → 8 kg, base histórica 6 kg y dos marcas propias; el valor sin lado de 45 kg no se atribuye al lado izquierdo. Totales de actividad se mantienen.

![Gráfica real por modalidad](preview-chart.jpg)

![Récords reales de la muestra local](preview-records.jpg)

Otras capturas, de pruebas aisladas: [gráfica Chromium](chart-chromium-desktop.png), [gráfica WebKit](chart-webkit-mobile.png), [vacío offline Chromium](empty-offline-chromium-desktop.png), [vacío offline WebKit](empty-offline-webkit-mobile.png). Los valores son exclusivamente datos QA, no resultados personales ni estadísticas incluidas en una instalación vacía.

## Archivos modificados

- `src/types/training.ts`: mejor serie efectiva opcionalmente restringida a un lado, con comportamiento anterior por defecto.
- `src/assistant/progress-analytics.ts`: modalidad validada, puntos/máximas/base/PR independientes sin filtrar totales de actividad.
- `src/components/progress-center.ts`: selector, foco, etiquetas, paginación, estados vacíos y contexto de marcas.
- `src/components/live-workout.ts`: remisión de las modalidades laterales a Progress.
- `src/styles/progress.css`: disposición del selector y explicación de alcance.
- `tests/load-modes.test.mjs`, `e2e/load-modes.spec.ts`: pruebas nuevas.
- `docs/LOAD-MODE-ANALYTICS.md`, roadmap, preparación comercial, documento de repeticiones por lado, Live y esta carpeta: alcance, cierre del pendiente operativo y evidencia.

## Límites

No migra ni añade almacenamiento. El selector es de visita y vuelve a «sin lado especificado» al recargar. No calcula 1RM, récords de duración/repeticiones ni equivalencia de fuerza entre lados. No diagnostica asimetría. Las series temporales/calentamientos no participan en PR; 0 kg no crea marcas positivas.

Sin VoiceOver. WebKit iPhone 13 es emulación; no se repitieron teclado virtual, rotación o pinza físicos omitidos por la usuaria. Revisión profesional de contenido/convenciones y beta observada siguen pendientes. No se publicó, contrató servicio ni llamó a un proveedor real.
