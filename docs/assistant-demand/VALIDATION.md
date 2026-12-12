# Validación de MR-P1

Fecha: 2026-12-11. Contextos sintéticos aislados; navegador integrado en origen nuevo 5224. Sin acceso al origen 5211 de la prueba guiada ni al almacenamiento personal de producción.

## Unidad y comprobaciones específicas

262 pruebas unitarias aprobadas en Node local 25.8.1; CI conserva Node 22, sin ejecución remota de esta etapa. Se amplió el fixture de construcción offline para comprobar la inclusión explícita del módulo asistente. Kit profesional generado y verificado, con las 140 áreas humanas todavía pendientes. Al añadir fuentes al kit se mantuvo el catálogo como primera entrada, que requiere su generador.

32 pruebas focalizadas del asistente y flujos aprobaron antes del ajuste final de la leyenda. Los cuatro casos nuevos, en Chromium y WebKit móvil, comprueban:

- Catálogo sin descargar el módulo ni consultar su historial; apertura posterior, consentimiento/historial conservado, borrador entre vistas y formulario único.
- Carga demorada: cambiar de pantalla conserva el foco y rechaza una navegación tardía.
- Fallo de red: aviso y reintento por teclado sin recargar, con claves de datos intactas.
- Apertura directa y búsqueda offline a 320 px, texto de 30 s para planchas y ausencia de desbordamiento.

La primera ejecución esperaba autofocus tras recarga en WebKit. Se ajustó a disponibilidad y foco tras interacción explícita, sin exigir al navegador abrir un campo automáticamente. Los ajustes de contraste/movimiento son emulación, no validación física de iOS.

## Regresión completa final

364 pruebas E2E aprobadas en Chromium escritorio y WebKit móvil (2,8 minutos), sin fallos. Incluye la conexión real desde Body Intelligence al asistente con sus filtros, creación de grupos y foco de confirmación, Live, portabilidad, Progress y protección entre pestañas. Se inspeccionó también la captura del fallo de carga. Se conservaron desde HEAD los artefactos históricos generados por otras etapas.

## Recursos y rendimiento

TypeScript/Vite/offline aprobado. JS inicial gzip 47.812/50.000 bytes (antes 49.962); CSS 21.985/22.000. Chunk del asistente: 3.438 bytes gzip. Sin ampliar presupuestos ni añadir dependencias. Offline: 118 recursos, 2.741.141 bytes, versión 1f7480f680da246d.

Seis mediciones finales de laboratorio aprobadas; carga inicial móvil 653.348 bytes. La prueba verifica que el catálogo no solicita el chunk del asistente. [Muestras de laboratorio](performance-samples.json). No se promete una latencia equivalente en dispositivos o redes reales.

## Inspección visual

Navegador integrado: abrir catálogo, entrar al asistente, buscar «Core principiante» sin guardar historial y revisar sus dos coincidencias; escritorio y viewport 390 × 844. No se seleccionaron ejercicios ni se crearon grupos o entrenamientos. Se revisó y capturó también la leyenda corregida, y se restableció el viewport. Las pantallas de carga/error provienen de contextos de prueba con red retrasada/fallida deliberadamente y se inspeccionan por separado.

- [Búsqueda en escritorio](search-desktop.jpg).
- [Búsqueda en móvil](search-mobile.jpg).
- [Valores iniciales corregidos](defaults-mobile.jpg).
- [Carga demorada](loading-chromium-desktop.jpg).
- [Error con reintento](error-webkit-mobile.jpg).
- [Búsqueda offline](offline-webkit-mobile.jpg).

![Asistente móvil](search-mobile.jpg)

## Archivos principales

`src/main.ts`: importación diferida, promesa compartida, carga/error/reintento y control de intención de navegación/foco. `src/components/assistant-panel.ts`: leyenda acorde al comportamiento existente. `scripts/build-offline.mjs`, `tests/offline.test.mjs`: módulo offline explícito. `e2e/assistant-demand.spec.ts`: nuevas pruebas y capturas. `performance/load.spec.ts`: guardia de coste inicial. Script y artefactos del kit incluyen huellas de las fuentes modificadas; roadmap y arquitectura actualizados.

## Límites

Sin recursos disponibles, la primera apertura del asistente requiere recuperar conexión o completar preparación offline. No se rediseñó la lógica de recomendaciones ni se añadió IA remota. CSS global permanece próximo al límite. Prueba guiada, revisión profesional y validación física pendientes; sin VoiceOver ni publicación, contratación o validación remota de Actions/Vercel.
