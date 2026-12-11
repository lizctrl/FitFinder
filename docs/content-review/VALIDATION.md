# MR3.12 · Validación del contenido de ejercicios

11 de diciembre de 2026. Validación local sobre la revisión de [20 fichas](../EXERCISE-CONTENT-REVIEW-MR3.12.md). Sin publicación.

## Resultados

| Comprobación | Resultado |
| --- | --- |
| Unitarias, `npm test` | 229/229 |
| Regresión, `npx playwright test` | 292/292, Chromium escritorio y WebKit móvil emulado; 2,5 min |
| Rendimiento, configuración performance | 6/6; tres muestras por perfil |
| Nuevos recorridos de contenido | 6/6 incluidos en la regresión |
| Compilación TypeScript y Vite | Correcta |
| Presupuesto JS inicial gzip | 49.970 / 50.000 bytes |
| Presupuesto CSS inicial gzip | 21.467 / 22.000 bytes |
| Paquete offline | 106 recursos, 2.576.843 bytes, versión `725d295deafa1612` |

Las medianas de LCP fueron 92 ms en escritorio y 64 ms en móvil emulado, con CLS 0 en las seis muestras. Son mediciones de laboratorio en localhost, sin equivalencia con rendimiento real en dispositivos o redes de usuarios.

La prueba de identidad compara los 20 IDs, nombres, grupos, dificultad, material, músculos e imágenes con una instantánea de `9d74563`. Los recorridos abren las 20 fichas, comprueban sus instrucciones y notas, cierre y retorno de foco. Verifican que historial, favoritos y rutinas sintéticos anteriores permanezcan idénticos, incluyendo una plancha antigua en repeticiones y un Dead bug con lado de referencia ambigua. No se convierten datos antiguos a segundos ni se les asignan variantes.

La prueba sin red comprueba fichas a 320 px, alto contraste y movimiento reducido. También solicita por primera vez una propuesta local después de desconectar la red: no transmite datos a `/api/workout`. La primera ejecución detectó que el nuevo módulo diferido del generador faltaba en el paquete offline; se añadió explícitamente y se repitieron la prueba focalizada y la regresión completa con resultado satisfactorio. No se aumentaron los presupuestos para admitir el contenido.

## Capturas reales y revisión visual

Navegador integrado, origen local aislado `http://127.0.0.1:5209/#catalog`, sin utilizar datos de producción. Capturas JPEG originales del navegador. Revisión de texto, ajuste de líneas, notas y foco; no certificación de las ilustraciones.

### Press de banca · escritorio

La nota visible indica los elementos omitidos de la imagen.

![Press de banca en escritorio](bench-desktop.jpg)

### Aperturas · escritorio

La nota identifica el banco inclinado sin atribuir esa variante a registros antiguos.

![Aperturas con banco inclinado](aperturas-desktop.jpg)

### Dead bug · instrucciones

Las cuatro instrucciones explican la unidad de conteo y la referencia del lado.

![Conteo de Dead bug](deadbug-count.jpg)

### Press de banca · 320 × 760 px

La nota y el material se ajustan a varias líneas. El panel permite desplazarse hasta las instrucciones. Se restauró el tamaño del navegador después de revisar y Escape devolvió el foco al botón del ejercicio.

![Press de banca en pantalla estrecha](bench-mobile.jpg)

## Archivos de la etapa

- Contenido: `src/data/exercises.ts`, `src/types/exercise.ts`, `src/components/exercise-detail.ts`.
- Carga diferida y disponibilidad offline: `src/components/training-hub.ts`, `scripts/build-offline.mjs`, `tests/offline.test.mjs`.
- Compatibilidad y recorridos: `tests/content-compatibility.test.mjs`, `tests/fixtures/catalogue-identity.json`, `e2e/content-review.spec.ts`.
- Paquete de revisión: `scripts/build-review-kit.mjs`, `docs/review-kit/index.html`, `manifest.json`, `README.md`.
- Diagnóstico y roadmap: revisión MR3.12, enlace desde revisión histórica, `MASTER-ROADMAP.md`, `MARKET-READINESS.md` y esta carpeta de evidencias.

## Límites

No se modifican imágenes, dependencias, esquemas ni datos personales. No hay migración, publicación, llamadas de IA externa ni contratación de servicios. La revisión profesional sigue pendiente: las 140 áreas del paquete no se marcaron aprobadas ni se inventaron observaciones humanas. El PDF de rutina no contiene todas las instrucciones o notas y no equivale a una guía técnica completa. Sin VoiceOver ni nuevas pruebas en iPhone físico. Los casos automatizados usan datos sintéticos aislados.
