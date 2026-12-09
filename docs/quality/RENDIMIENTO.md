# Presupuestos de recursos

Esta etapa protege el tamaño de la compilación mediante `npm run build` seguido de `npm run check:resources`. El workflow ejecuta el control después de las pruebas E2E, que generan una compilación nueva. Un exceso termina con código 1 y bloquea la validación.

| Recurso | Medido el 9 de diciembre de 2026 | Límite |
| --- | ---: | ---: |
| JavaScript inicial, gzip | 37.670 bytes | 50.000 bytes |
| CSS inicial, gzip | 16.276 bytes | 22.000 bytes |
| Mayor chunk JavaScript, gzip | 128.890 bytes | 160.000 bytes |
| Colección WebP completa | 2.113.872 bytes | 2.500.000 bytes |
| Mayor ilustración WebP | 96.728 bytes | 120.000 bytes |

Los límites dejan margen sobre el estado actual. El script lee el HTML y el manifiesto de Vite, recorre las dependencias estáticas y suma sus estilos sin duplicarlos. Los imports dinámicos, como el PDF, no cuentan como carga inicial, pero cada chunk tiene un límite propio. La colección WebP se mide completa: no significa que toda ella se descargue en una visita.

La prueba del control comprueba un caso válido, una dependencia estática demasiado grande y una imagen que supera el límite. Los PNG originales siguen disponibles para PDF y fallback; las pruebas E2E comprueban que el recorrido habitual usa WebP.

Esta medición es reproducible sobre archivos locales. Gzip representa una estimación comparable y no garantiza la compresión del servidor. No mide latencia, fluidez, memoria, LCP, INP o CLS y no sustituye mediciones de campo ni pruebas en el iPhone físico. Las pruebas físicas omitidas permanecen omitidas y no se usa VoiceOver.

Estado: implementado y validado localmente; publicación de esta etapa pendiente.
