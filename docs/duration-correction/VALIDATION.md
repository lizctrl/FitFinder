# MR3.17 · Validación de corrección del tiempo activo

11 de diciembre de 2026 · [Alcance y límites](../LIVE-DURATION-CORRECTION.md). Cambios locales, sin publicar.

## Resultados

| Comprobación | Resultado |
| --- | --- |
| Unitarias | 242/242 |
| Regresión completa final | 322/322, Chromium escritorio y WebKit móvil emulado; 2,8 min, sin reintentos |
| Recorridos nuevos | 4/4, incluidos en la regresión |
| Rendimiento | 6/6 |
| TypeScript y Vite | Correctos |
| JS inicial gzip | 49.963 / 50.000 bytes |
| CSS inicial gzip | 21.467 / 22.000 bytes |
| Offline | 106 recursos, 2.586.212 bytes, versión `0afb6e9c219bf45c` |
| Paquete de revisión humana | Vigente; 140 áreas profesionales pendientes |

Mediana LCP: 200 ms en escritorio y 96 ms en móvil emulado; CLS 0 en las seis muestras. Son mediciones de laboratorio en localhost, sin equivalencia con teléfonos o redes reales. El control nuevo se carga con Live, sin aumentar presupuestos.

## Casos comprobados

- Reloj de seis horas: el guardado se rechaza antes de corregir; después de pausar y aplicar 15 min 30 s se guarda una sola sesión con 930 segundos y 16 minutos, que se conserva tras recargar.
- Aplicar cambia solo `elapsedMs` y la revisión: ejercicios, IDs, notas, cargas, fecha, inicio y descanso permanecen idénticos.
- Un borrador sin aplicar impide confirmar el guardado; conservar o Escape no escriben.
- Minutos/segundos inválidos, fracciones, valores no numéricos y totales superiores a cinco horas se rechazan. Se cubre el límite de 300 min y 1 s.
- El dominio rechaza corregir una sesión preparada, en marcha o completada, un cronómetro de serie sin aplicar, una pestaña lectora y una revisión obsoleta.
- Cuota: corrección completa en memoria con aviso; el disco conserva su versión anterior, sin sustitución parcial.
- Segundos por serie y conteo lateral no se modifican. El reloj de sesión es independiente de las planchas y del descanso.
- Uso offline, teclado, foco y reflujo a 320 px con alto contraste y movimiento reducido.

La regresión se ejecutó sobre la compilación final con las cabeceras de seguridad de MR-S1 activas. No se modificó código después de esas comprobaciones.

## Revisión visual y capturas reales

Navegador integrado en otro origen local: `http://127.0.0.1:5217/#live-workout`. Se restauró mediante el selector de archivo el [respaldo activo sintético](fixture-live.json): sesión pausada con seis horas de reloj, una serie completada de Sentadilla (8 repeticiones y 7 kg), dos pendientes y una Plancha completada de 45 s. No representa ejercicio físico real ni observación de usuaria.

Se abrió el cierre, se corrigió a 15 min 30 s y se verificó que seguían incluidas las mismas dos series de cuatro y la Plancha de 45 s. La fecha permaneció igual. Se revisaron campos y controles a 320 × 760 px y se restauró el tamaño al terminar. La demostración visual no se confirmó en el historial; el guardado y la recarga se verifican en los contextos automatizados aislados.

![Sesión sintética de seis horas antes de corregir](long-session-desktop.jpg)

![Reloj corregido antes de guardar](corrected-desktop.jpg)

![Corrección en pantalla estrecha](corrected-mobile.jpg)

## Archivos modificados

- `src/state/live-workout.ts`: corrección validada del tiempo de sesión pausada/interrumpida.
- `src/components/live-duration-correction.ts`: formulario explícito, pausar/aplicar/conservar, validación, mensajes y teclado.
- `src/components/live-workout.ts`: integrar la corrección en el cierre y bloquear confirmación con borrador sin aplicar.
- `src/components/live-workout.css`: presentación responsive de minutos/segundos.
- `tests/live-workout.test.mjs`, `tests/rep-sides.test.mjs`, `e2e/live-duration-correction.spec.ts`: conservación, límites y recuperación.
- `scripts/build-review-kit.mjs`, `docs/review-kit/index.html`, `manifest.json`: componente nuevo en la huella.
- `docs/MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `LIVE-DURATION-CORRECTION.md` y esta carpeta: decisiones y evidencia.

## Límites

El límite de cinco horas permanece. Si la actividad real lo supera, se conserva el respaldo y no se debe reducir su duración para encajar. Las cifras del formulario son temporales hasta aplicar; no se promete recuperación del borrador al salir o recargar. Los minutos se redondean con mínimo de uno según el modelo anterior; los segundos exactos permanecen separados.

No se cambian esquemas, datos históricos, dependencias o prescripciones. La prueba guiada continúa pendiente por decisión de la usuaria y no se visitó su origen ni producción. Sin observaciones humanas inventadas, VoiceOver, pruebas físicas nuevas, revisión profesional acreditada, llamadas de IA, push o publicación.
