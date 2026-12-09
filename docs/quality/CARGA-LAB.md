# Carga inicial en laboratorio

Ejecutar `npm run test:performance` compila la app y mide tres cargas nuevas por perfil, en Chromium de escritorio y Chromium móvil emulado. Utiliza contextos aislados y un servidor preview exclusivo en `127.0.0.1:5193`; no accede a datos personales ni servicios de IA.

El informe JSON queda en `performance-results/results.json` (ignorado por Git), con un adjunto `load-metrics.json` por ejecución. Incluye versión de navegador y Node, viewport efectivo, densidad, LCP observado, CLS observado, DOMContentLoaded y bytes de recursos del mismo origen. El workflow usa Ubuntu 24.04 y Node 22. La ampliación local conserva ese informe durante siete días, incluso si falla la medición; publicada en el commit `16cc2bd`. La [ejecución remota #13](https://github.com/lizctrl/FitFinder/actions/runs/48397424189) pasó: job validate en 2 minutos y 12 segundos, con el artefacto load-lab-results disponible. Vercel confirmó la misma versión lista en producción.

## Condiciones y resultados

Medición local del 9 de diciembre de 2026, macOS, Chromium 159, Node 25.8.1. Sin limitación artificial de CPU/red. Las fuentes de Google se bloquean para usar la alternativa del sistema y evitar depender del servicio externo. Cada carga usa caché de navegador y almacenamiento nuevos; el servidor y sistema operativo pueden estar calientes.

La muestra termina tras 500 ms sin tráfico de red y la carga de las imágenes visibles, sin desplazamiento ni interacción. CLS utiliza ventanas de sesión y excluye desplazamientos asociados a interacción reciente. Las métricas solo describen esa ventana inicial.

| Perfil efectivo | LCP, mediana de 3 | CLS observado | Recursos locales sin compresión HTTP |
| --- | ---: | ---: | ---: |
| 1280 × 720, DPR 1 | 112 ms | 0 | 449.049 bytes |
| 390 × 664, DPR 3 | 92 ms | 0 | 888.137 bytes |

Se aprobaron las seis cargas. Se conserva una [referencia resumida de las seis muestras](carga-lab-baseline.json). El viewport móvil efectivo refleja la emulación de Chromium con el descriptor de iPhone 13; no representa Safari físico. Las imágenes siguen comprimidas como WebP: «sin compresión HTTP» corresponde a `decodedBodySize`, no al tamaño de los píxeles decodificados en memoria. Se cuentan todos los recursos locales observados, incluidas imágenes lazy que Chromium decide anticipar; no solo las visibles.

Se exige que haya WebP, que no se pidan originales PNG ni chunks de PDF antes de necesitarlos, y que los recursos locales observados no excedan 1.000.000 bytes. El límite se calibró después de observar 888.137 bytes en móvil: la propuesta inicial de 750.000 era inferior al estado de referencia. Los tiempos y CLS se registran sin imponer umbrales sensibles al hardware del ejecutor.

## Límites

Estas cifras no son una puntuación Lighthouse, Core Web Vitals de campo, INP ni una garantía sobre conexiones móviles reales. No incluyen fuentes externas ni la navegación posterior, PDF o llamadas de IA. No se reabren las pruebas físicas de teclado virtual, rotación o pinza omitidas por la usuaria. VoiceOver permanece excluido.

Estado: publicado y verificado en GitHub Actions y Vercel el 9 de diciembre de 2026.
