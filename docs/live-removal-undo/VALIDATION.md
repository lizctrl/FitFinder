# MR3.16 · Validación de deshacer eliminaciones

11 de diciembre de 2026. [Alcance y límites](../LIVE-REMOVAL-UNDO.md). Sin publicación ni acceso a datos de producción.

## Resultados

| Comprobación | Resultado |
| --- | --- |
| Unitarias | 237/237 |
| Regresión completa de la lógica y recorridos | 312/312, Chromium escritorio y WebKit móvil emulado; 2,7 min, sin reintentos |
| Recorridos finales tras el ajuste de foco | 4/4 en ambos navegadores |
| Rendimiento final | 6/6; tres muestras por perfil |
| TypeScript, Vite, offline | Correctos |
| JS inicial gzip | 49.958 / 50.000 bytes |
| CSS inicial gzip | 21.467 / 22.000 bytes |
| Paquete offline final | 106 recursos, 2.582.178 bytes, versión `a0a7723b925795d8` |
| Paquete de revisión | Vigente; 140 áreas profesionales pendientes |

La regresión completa pasó antes del último ajuste, que enfoca y centra el botón de recuperación después de eliminar. Tras ese cambio de interfaz se reconstruyó la app y se repitieron los cuatro recorridos específicos en ambos navegadores, incluyendo comprobación del foco y de que el centro del botón no esté cubierto por otro elemento. También se repitió rendimiento sobre esa compilación final. No se modificó el dominio después de la regresión.

LCP mediano final: 132 ms en escritorio y 92 ms en móvil emulado, CLS 0 en las seis muestras. Laboratorio en localhost; no acredita móviles físicos ni conexiones de usuarios.

## Conservación comprobada

- Recuperar serie completada y ejercicio mantiene exactamente IDs, orden, repeticiones, cargas, notas, tipo, esfuerzo y flags; no rebobina reloj o descanso ni decrementa revisiones.
- Un solo paso: la segunda eliminación sustituye a la primera y deshacer consume la recuperación.
- Otra edición, recarga, permiso de solo lectura o conflicto rechaza una recuperación antigua sin sobrescribir el disco.
- Cuota: restauración completa en memoria, disco anterior sin mezcla parcial y aviso de respaldo; no es garantía de persistencia si se cierra sin recuperar espacio o respaldar.
- Segundos y modalidades por lado no se convierten ni duplican.
- Preparar, recuperar y recargar no crean registros nuevos en el historial; el entrenamiento guardado queda separado.
- Recorridos offline a 320 px con teclado, alto contraste y movimiento reducido; estado de recuperación visible y foco tras la eliminación.

## Capturas reales

Navegador integrado en otro origen aislado: `http://127.0.0.1:5214/#live-workout`. Se preparó Remo con mancuerna con datos sintéticos, se completó una serie de 8 repeticiones y 7 kg, se pausó, se eliminó con confirmación y se recuperó. Se repitió para verificar la aparición inmediata del botón en móvil. La serie restaurada volvió a mostrar 8 y 7 en sus campos y el estado completada. No se guardó esa sesión en el historial ni se visitó el origen de la prueba guiada pendiente. Se restauró el tamaño del navegador al terminar.

![Recuperación disponible en escritorio](undo-desktop.jpg)

![Recuperación visible en móvil](undo-mobile.jpg)

![Serie completada recuperada](restored-desktop.jpg)

## Archivos modificados

- `src/state/live-workout.ts`: recuperación de una eliminación en memoria, vinculada a sesión y revisión; validación y guardado por métodos existentes, invalidación tras cambios/importación/finalización.
- `src/components/live-workout.ts`: aviso, botón de recuperación y foco visible tras quitar serie o ejercicio.
- `src/components/live-set-removal.ts`: explicar la recuperación limitada en la confirmación.
- `tests/live-workout.test.mjs`, `tests/rep-sides.test.mjs`, `e2e/live-removal-undo.spec.ts`: conservación, cuota, conflictos, expiración y recorridos.
- `docs/review-kit/index.html`, `manifest.json`: huella actualizada sin decisiones humanas nuevas.
- `docs/MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `LIVE-REMOVAL-PROTECTION.md`, `LIVE-REMOVAL-UNDO.md` y esta carpeta: evolución, límites y evidencias.

## Pendientes

La recuperación no sobrevive recarga/cierre ni viaja en archivos; otro guardado de Live, incluido un cronómetro, la invalida. No es un historial de deshacer ni sustituye respaldar datos. Sin cambios de esquema, migraciones, dependencias o publicación. La prueba guiada continúa pendiente por decisión de la usuaria: no se rellenan observaciones personales ni se declara activación sin ayuda. Revisión profesional, pruebas físicas omitidas y validación humana completa siguen abiertas; sin VoiceOver, servicios externos, push o despliegue.
