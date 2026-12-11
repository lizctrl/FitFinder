# Validación local — cronómetro por serie

11 de diciembre de 2026. Datos sintéticos aislados. Sin publicación.

- `npm test`: **192/192**, sin fallos ni omitidas; nueve pruebas nuevas de dominio.
- `npm run build`: TypeScript y Vite correctos.
- `npx playwright test`: **212/212**, sin fallos, reintentos ni omitidas, 2,1 min; Chromium escritorio y WebKit móvil emulado. Doce casos nuevos: seis recorridos en ambos motores.
- `npx playwright test --config=playwright.performance.config.ts`: **6/6**, 8,4 s; laboratorio local, no rendimiento de campo.
- `npm run check:resources`: límites respetados, sin elevar presupuestos; JS inicial gzip **49.001/50.000 bytes**, CSS **21.418/22.000**.
- Offline: **102 recursos**, **2.549.550 bytes**, versión `856090b3fe44374e`.
- `git diff --check`: correcto.

## Qué se verificó

Tramos activos con fracciones de segundo; pausa independiente y global; reanudar sesión sin arrancar automáticamente el cronómetro; aplicar sin completar ni añadir progreso; descarte/reinicio explícitos; límite de una hora y reloj atrasado; referencias inválidas; guardado/finalización/repetición sin copiar el cronómetro al historial; datos anteriores; cuota bloqueada; lectura y traspaso nativos entre pestañas; sesiones restauradas desde copia detenida; uso sin red a 320 px, teclado, alto contraste y movimiento reducido. Se conserva la regresión de planes, PDF, correcciones, deshacer, analítica y portabilidad existentes.

Ejemplo controlado: 5,2 s activos + 2 s pausados + 1,8 s activos = 7 s aplicados, con 9 s de sesión. La duración manual se mantiene en 30 hasta aplicar; después siguen cero series completadas hasta pulsar Completar serie. Solo confirmar al final crea historia.

## Navegador integrado

Vista previa aislada: `http://127.0.0.1:5200/#live-workout`. Plancha lateral seleccionada e iniciada con teclado. Contador pausado en 13 s; recarga lo conserva pausado; volver a la sesión no lo arranca. Al aplicar, el campo pasa de 30 a 13 s, con foco en el campo y cero series completadas. Sesión de QA dejada pausada, sin crear actividad personal.

A 320 px, el documento mide 305 px, sin desbordamiento horizontal. Tab permite acceder al botón de aplicar; el descanso permanece disponible sin ocupar el espacio fijo del cronómetro. No se usó VoiceOver ni se atribuyen pruebas a un iPhone físico.

![Cronómetro en escritorio](desktop-integrated.jpg)

![Cronómetro a 320 px](mobile-integrated.jpg)

`measuring-*.png`, `recovered-*.png` y `offline-*.png` son capturas automatizadas de ambos motores, sobre la compilación comprobada. Los archivos de etapas anteriores se conservan como evidencia histórica.

## Archivos y límites

Código: `src/types/live-workout.ts`, `src/state/live-workout.ts`, `src/components/live-set-timer.ts`, `src/components/live-workout.ts`, `src/components/live-workout.css`, `src/components/live-backup.ts`.

Pruebas: `tests/set-timer.test.mjs`, `e2e/set-timer.spec.ts`.

Documentación: `docs/SET-TIMER.md`, roadmap, Market Readiness, enlaces de Live/segundos y evidencias de esta carpeta. Inventario exacto y comandos en `validation-summary.json`.

[Límites operativos y recuperación](../SET-TIMER.md): el tiempo recuperado puede incluir el intervalo hasta reabrir y requiere revisión. No hay cuenta atrás, alarma ni detección del ejercicio. No se infiere duración antigua ni se modifica historia al medir. No hay publicación, costo externo, revisión profesional o validación de usuarios implícitos en estas pruebas.
