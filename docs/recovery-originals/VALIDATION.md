# Validación de MR2.3

Fecha: 2026-12-11. Datos sintéticos en contextos aislados; revisión visual en origen nuevo 5222. No se accedió al origen 5211 de la prueba guiada ni a datos personales de producción.

## Pruebas específicas

257 pruebas unitarias aprobadas en Node local 25.8.1; CI conserva Node 22 y no se ejecutó remotamente. Tres casos nuevos verifican texto exacto de las cinco claves, JSON incompleto, espacios/Unicode/surrogates, ausencia explícita, consultas limitadas a las claves documentadas y rechazo ante lectura fallida o cambios observados. La interfaz de captura solo recibe un lector y no dispone de mutadores de almacenamiento.

18 pruebas E2E focalizadas aprobadas en Chromium y WebKit móvil. Los casos nuevos comprueban la ruta desde Live ilegible, bloqueo de preparación, descarga real de cinco originales dañados y rechazo del archivo por importador normal sin modificar claves; exportación desde una lectora con otra editora abierta; fallo de lectura sin descarga parcial; y uso offline preparado a 320 px con teclado, foco, alto contraste y movimiento reducido. La primera ejecución detectó un selector ambiguo de prueba y una comprobación de foco tras clic táctil: se precisó la región y se usó Enter para probar el recorrido de teclado, sin cambiar el producto para ocultar fallos.

## Regresión completa

350 pruebas E2E aprobadas en Chromium escritorio y WebKit móvil (2,7 minutos), sin fallos. Se conservaron desde HEAD las capturas históricas generadas por otras etapas. Kit profesional vigente; las aprobaciones humanas continúan pendientes. Se revisaron también las capturas sintéticas de Live protegido y del panel offline en alto contraste.

## Build y rendimiento

TypeScript/Vite/offline y presupuestos aprobados. JS inicial gzip 49.968/50.000 bytes y CSS 21.985/22.000. Sin ampliar presupuestos ni añadir dependencias. Offline: 117 recursos, 2.738.790 bytes, versión db8f281df3ba9c52. Seis mediciones de laboratorio aprobadas: móvil 660.296 bytes iniciales; no representa medición de campo en dispositivos físicos.

## Revisión visual y capturas reales

Navegador integrado en origen 5222 sin datos personales: sección de originales desplegada, alcance, aviso privado y controles en escritorio y viewport móvil 390 × 844; viewport restablecido. Las pantallas de corrupción se capturan desde los contextos sintéticos de las pruebas de navegador, que crean originales ilegibles intencionalmente; se revisan aparte. No se dañó almacenamiento del navegador de la usuaria ni se hizo reparación manual.

- [Panel de escritorio, navegador integrado](panel-desktop.jpg).
- [Panel móvil, navegador integrado](panel-mobile.jpg).
- [Live protegido, Chromium con datos sintéticos](protected-chromium-desktop.jpg).
- [Originales de datos dañados](originals-chromium-desktop.jpg).
- [Offline y alto contraste, WebKit móvil](offline-contrast-mobile.jpg).

![Conservar originales en móvil](panel-mobile.jpg)

## Archivos principales

`src/services/recovery-originals.ts` centraliza la captura sin parsear. `src/components/backup-panel.ts` la usa y explica alcance/resultados; `live-workout.ts` añade acceso desde la sesión ilegible. `tests/recovery-originals.test.mjs` y `e2e/recovery-originals.spec.ts` verifican preservación. El script/kit profesional incluye huellas de las fuentes modificadas. Roadmap, privacidad y portabilidad actualizados.

## Límites

Los ajustes de contraste y movimiento se solicitaron mediante emulación de laboratorio; no acreditan modos nativos de iOS ni una prueba física de accesibilidad.

Archivo técnico sin cifrado y no importable automáticamente. No garantiza reparar corrupción ni captura atómica. Sin datos solo en memoria, caché o historial opcional del asistente. Acceso bloqueado impide exportación; no se genera una copia engañosamente vacía. Responsables de soporte y pruebas guiada/profesional/física siguen pendientes. Sin VoiceOver, publicación, costos externos ni validación remota de Actions/Vercel.
