# Validación de MR-S3

Fecha: 2026-12-11. Datos sintéticos en contextos aislados y origen visual nuevo 5220. Sin acceso al origen 5211 de la prueba guiada ni al almacenamiento personal de producción.

## Pruebas específicas

250 pruebas unitarias aprobadas en el entorno local Node 25.8.1; CI conserva Node 22 y no se ha ejecutado remotamente en esta etapa. Validan binarios WOFF2, hashes/tamaños, licencias, rechazo de rutas ajenas o binarios alterados y ausencia de importación remota. Los fixtures offline/presupuesto se actualizaron para incluir fuentes; el nuevo build comprueba su integridad antes de generar la descarga.

12 pruebas focalizadas aprobadas en Chromium y WebKit: fuentes reales con acentos y pesos 550/650/750; ausencia de solicitudes a terceros; conservación de claves de datos; descarga de ocho fuentes y licencias; carga de fuentes desde SW tras apertura offline a 320 px con alto contraste/movimiento reducido; primera sesión completa y guardado cuando fallan todas las fuentes; CSP y resto de cabeceras.

## Regresión completa

338 pruebas E2E aprobadas en Chromium escritorio y WebKit móvil (2,7 minutos), sin fallos. Se conservaron los artefactos históricos de otras etapas. El kit profesional sigue vigente, sin convertir sus áreas humanas pendientes en aprobaciones.

## Rendimiento

La primera medición móvil con fuentes reales superó 1 MB. Ajustar solo la portada no bastó porque las tarjetas seguían solicitando 1536 px y provocaban otra descarga de Sentadilla. Se ajustaron las dos declaraciones de tamaño a los dibujos contenidos, sin modificar imágenes ni ampliar presupuestos.

Las [seis muestras finales](performance-samples.json) aprobaron (tres escritorio y tres móvil). Descarga inicial decodificada: 580.021 bytes escritorio y 660.305 móvil. LCP de laboratorio móvil 52–56 ms y CLS 0 en las muestras finales; no son métricas de campo ni predicción en redes reales. El informe no compara velocidades entre dispositivos físicos.

Build TypeScript/Vite/offline aprobado. JS inicial gzip 49.971/50.000 bytes; CSS inicial gzip 21.985/22.000; fuentes WOFF2 129.436/150.000. La descarga offline incluye 117 recursos, 2.736.344 bytes, versión db7dca21e78d4d8e, bajo el máximo existente de 4 MB. Sin nuevas dependencias npm ni servicios.

## Revisión visual

Navegador integrado: portada, catálogo y ficha de Sentadilla en escritorio; portada en viewport 390 × 844. Se comprobó jerarquía, legibilidad, acentos, foco visible y ausencia de cortes del texto mostrado. No se modificaron rutinas, favoritos o sesiones personales. Viewport restablecido al terminar.

- [Portada de escritorio](home-desktop.jpg).
- [Portada móvil](home-mobile.jpg).
- [Catálogo](catalog-desktop.jpg).
- [Ficha de ejercicio](technique-desktop.jpg).

![Portada móvil con tipografías locales](home-mobile.jpg)

## Archivos principales

- `public/fonts`: ocho WOFF2 oficiales, licencias, metadata y procedencia.
- `src/styles/fonts.css`, `main.css`: fuentes locales y fallback.
- `src/main.ts`, `src/components/exercise-card.ts`: tamaños declarados de dibujos móviles.
- `scripts/font-assets.mjs`, `build-offline.mjs`, `check-resource-budget.mjs`: integridad y presupuestos.
- `vercel.json`: CSP sin permisos de fuentes/estilos Google.
- `tests/local-fonts.test.mjs`, fixtures de offline/presupuesto y política de seguridad.
- `e2e/local-fonts.spec.ts`, `performance/load.spec.ts`: pruebas con fuentes reales y caída de carga.
- Roadmap, seguridad, diseño, offline e informe de etapa.

## Limitaciones

La política de producción requiere publicación autorizada y comprobación posterior. Fallback del sistema si faltan recursos, sin garantía de idéntica métrica tipográfica. Idiomas sin glifos en estas distribuciones usan fallback; no se amplió el catálogo lingüístico. PDF conserva su mecanismo tipográfico existente. Validación física, revisión fitness profesional y prueba guiada siguen pendientes. Sin VoiceOver ni publicación.
