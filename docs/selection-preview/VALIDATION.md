# MR3.13 · Validación de consulta previa

11 de diciembre de 2026. [Alcance y decisiones](../TECHNIQUE-BEFORE-PREPARING.md). Sin publicar ni utilizar datos personales de producción.

## Resultados técnicos

- `npm run build`: TypeScript, Vite y paquete offline correctos.
- `npm test`: **229/229**.
- Regresión completa, `npx playwright test`: **296/296**, Chromium escritorio y WebKit móvil emulado, sin reintentos; 2,6 min. Incluye los cuatro recorridos nuevos de esta etapa.
- `npm run check:resources`: correcto; JS inicial gzip **49.966 / 50.000 bytes**, CSS inicial **21.467 / 22.000 bytes**. El CSS de Live se carga bajo demanda.
- Rendimiento: **6/6**. LCP mediano **112 ms** escritorio y **72 ms** móvil emulado; CLS **0** en las seis muestras. Laboratorio en localhost, sin representar teléfonos físicos ni redes reales.
- Offline: **106 recursos**, **2.577.372 bytes**, versión `a41422e52fda5d1f`.

Los nuevos recorridos verifican consulta sin escritura, material y nota de banca, retorno de foco, búsqueda y selección conservadas, preparación con los IDs seleccionados y persistencia byte a byte del historial sintético previo. El caso offline comprueba acceso por teclado, ausencia de selección automática, cierre y estado vacío a 320 px con alto contraste y movimiento reducido. Chromium verifica además Tab desde la casilla hasta su botón. WebKit móvil no incluye esa comprobación de tabulación secuencial: su configuración no la expuso en la primera ejecución; sí se comprueban activación con Enter y retorno de foco al cerrar. No equivale a teclado físico en iPhone.

## Capturas reales

Navegador integrado en origen local aislado `http://127.0.0.1:5210/#live-workout`. Se inspeccionaron las tarjetas en escritorio y a 320 × 760 px, la ficha de banca y sus notas. El tamaño se restauró después. Selecciones sintéticas en memoria; no se preparó ni guardó una sesión de demostración en esta revisión visual.

### Selector en escritorio

![Selector con consulta de técnica](selection-desktop.jpg)

### Ficha abierta desde el selector

![Ficha de press de banca](technique-desktop.jpg)

### Selector en pantalla estrecha

![Selector a 320 px](selection-mobile.jpg)

## Archivos modificados

- `src/components/live-workout.ts`: botón de consulta por ejercicio, contenedor y filtrado de la tarjeta completa.
- `src/components/live-workout.css`: tarjetas y estado de selección, respetando una columna móvil.
- `e2e/selection-preview.spec.ts`: dos casos nuevos ejecutados en ambos motores.
- `docs/review-kit/index.html`, `manifest.json`: huella regenerada por cambio en el circuito; 140 áreas humanas aún pendientes.
- `docs/MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `TECHNIQUE-BEFORE-PREPARING.md` y esta carpeta: alcance y evidencia.

## Límites

Sin cambios de catálogo, datos o migraciones, sin dependencias nuevas y sin publicación. La consulta puede usar las acciones existentes de favoritos/rutinas si la persona las pulsa expresamente; esas acciones conservan sus efectos normales. Sin VoiceOver, pruebas físicas nuevas, observación de usuarios ni certificación de fitness. El siguiente gate comercial permanece en la revisión profesional y la observación consentida, no en añadir más módulos.
