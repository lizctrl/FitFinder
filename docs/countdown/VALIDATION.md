# Validación local — cuenta atrás y aviso de serie

11 de diciembre de 2026. Datos sintéticos aislados; sin publicación.

- `npm test`: **201/201**, sin fallos ni omitidas; nueve casos nuevos de dominio/avisos.
- `npm run build`: TypeScript y Vite correctos.
- `npx playwright test`: **228/228**, sin fallos, reintentos ni omitidas, 1,9 min; Chromium escritorio y WebKit móvil emulado. Dieciséis casos nuevos: ocho recorridos en ambos motores.
- `npx playwright test --config=playwright.performance.config.ts`: **6/6**, 7,6 s. Laboratorio local, no métricas de campo.
- `npm run check:resources`: límites respetados, sin elevar presupuestos; JS inicial gzip **49.001/50.000 bytes**, CSS **21.418/22.000**.
- Offline: **102 recursos**, **2.556.024 bytes**, versión `d131dd47f3d206ed`.
- `git diff --check`: correcto.

## Recorridos comprobados

Objetivo acotado y metadatos inválidos; formato anterior sin conversión; restante que no llega a cero prematuramente; detención al objetivo; aviso procesado una vez; objetivo separado del valor manual; aplicación anticipada de solo lo transcurrido sin aviso futuro; pausas independientes/globales; reinicio con nueva identidad; descarte; protección de cuota y pestañas obsoletas; traspaso de edición nativo; retorno de otra vista sin alarma atrasada; recarga sin repetición; restauración del respaldo activo con tiempo restante pausado; manual con configuración inválida abandonada; registro explícito de dos series consecutivas; persistencia y uso sin red a 320 px, alto contraste y movimiento reducido.

Se conserva la regresión previa de cronómetro, rutinas, PDF, historial, correcciones/deshacer, analítica e integridad. Las capturas y archivos descargados de etapas anteriores se conservan como evidencia histórica.

### Avisos: alcance real de las pruebas

Las pruebas automatizadas instrumentan `AudioContext` y `navigator.vibrate` para contar **intentos**, simular audio bloqueado y verificar que la app no repita o dispare avisos sin activación. No verifican volumen audible, altavoz, vibración física ni cumplimiento de alarmas con pantalla bloqueada. El contador y aviso visual usan la UI operativa, no un mock.

La revisión integrada activó el control de sonido mediante una acción de usuario y observó el estado visual real al vencer; no se certifica que se haya oído el sonido o sentido vibración. Límites y fuentes primarias en [contrato de la cuenta atrás](../SET-COUNTDOWN.md).

## Navegador integrado

Vista previa aislada: `http://127.0.0.1:5201/#live-workout`. Sesión «QA · cuenta atrás», Plancha. Objetivo de 5 s: se observa 00:05 → 00:00, estado terminado y transcurrido 00:05. La duración realizada permanece en 30 y el progreso en cero hasta aplicar. Después de aplicar, el campo pasa a 5 s y sigue habiendo cero series completadas. Se dejó la sesión pausada, sin historia personal confirmada.

![Cuenta atrás terminada](desktop-integrated.jpg)

A 320 px, documento de 305 px sin desbordamiento horizontal. Tab permite llegar a Usar tiempo medido sin que lo cubra la barra inferior. En la comprobación integrada, borde inferior del botón 415,8 px frente a barra inferior a 588 px. La regresión verifica también este límite con alto contraste; el desplazamiento no se aplica a clics de puntero. En WebKit se usa Option-Tab para incluir botones según su configuración nativa, sin cambiar ajustes del sistema.

![Foco visible en móvil](mobile-integrated.jpg)

Capturas automatizadas adicionales: `ended-*.png`, `paused-*.png`, `offline-*.png`. Sin VoiceOver. WebKit móvil es emulación; no se atribuyen pruebas a un iPhone físico ni se reintroducen las pruebas de teclado, rotación o pinza omitidas por la usuaria.

## Archivos y limitaciones

Código: `src/types/live-workout.ts`, `src/state/live-workout.ts`, `src/components/live-set-timer.ts`, `src/components/series-alert.ts`, `src/components/live-workout.ts`, `src/components/live-workout.css`.

Pruebas: `tests/countdown.test.mjs`, `tests/series-alert.test.mjs`, `e2e/countdown.spec.ts`.

Documentación: `docs/SET-COUNTDOWN.md`, enlaces de Live/cronómetro, Market Readiness, roadmap y esta carpeta. Inventario completo en `validation-summary.json`.

No garantiza alarmas de sistema o segundo plano, ni detecta postura o prueba que se haya ejercitado. No modifica datos antiguos ni completa una serie al vencer. Revisión profesional y validación observada de usuarios pendientes. Sin dependencias nuevas, costos externos ni publicación.
