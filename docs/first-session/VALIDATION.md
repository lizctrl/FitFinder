# Validación local MR3.1

11 de diciembre de 2026. Sin publicación.

- `npm test`: 175/175, sin fallos ni omitidas.
- `npm run build`: TypeScript y Vite correctos; manifiesto offline generado.
- `npm run check:resources`: presupuestos respetados; JS inicial gzip 49.781/50.000 bytes; CSS 21.418/22.000.
- `npx playwright test`: 188/188, Chromium escritorio y WebKit móvil emulado, sin reintentos ni omitidas, 1,6 min. Incluye cuatro comprobaciones nuevas (dos escenarios en ambos motores).
- `npx playwright test --config=playwright.performance.config.ts`: 6/6, 7,7 s. Laboratorio local, no rendimiento de campo.
- `git diff --check`: correcto.

## Inspección integrada

Vista previa aislada `http://127.0.0.1:5197/#live-workout`, sin datos personales. Guía revisada a 390 y 320 px; documento 305 px en viewport de 320, sin desbordamiento horizontal. Espacio selecciona Sentadilla; Enter prepara; foco al título. Reloj 00:00 y series pendientes. Sin VoiceOver ni pruebas físicas previamente omitidas.

![Guía móvil](mobile-integrated.jpg)

![Sesión preparada](prepared-integrated.jpg)

Capturas adicionales automatizadas: `start-chromium-desktop.png`, `start-webkit-mobile.png`. No confundir emulación con iPhone físico ni recorridos automatizados con validación de usuarios. Inventario, fuentes y limitaciones en [revisión de contenido](../EXERCISE-CONTENT-REVIEW.md).

## Archivos

Código: `src/data/exercises.ts`, `src/components/exercise-detail.ts`, `src/components/live-workout.ts`, `src/components/live-workout.css`.

Pruebas: `e2e/first-session.spec.ts`.

Documentación: `docs/EXERCISE-CONTENT-REVIEW.md`, `docs/MASTER-ROADMAP.md`, `docs/MARKET-READINESS.md` y evidencias de esta carpeta. Sin migración de datos, dependencias, proveedores ni costos nuevos.
