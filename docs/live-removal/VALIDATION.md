# MR3.15 · Validación de protección al quitar series

11 de diciembre de 2026. [Decisiones y límites](../LIVE-REMOVAL-PROTECTION.md). Sin publicar.

## Comprobaciones

- Compilación TypeScript, Vite y paquete offline: correctos.
- Regresión completa final: **308/308**, Chromium escritorio y WebKit móvil emulado, sin reintentos; 2,6 min. Incluye los seis recorridos nuevos y la comprobación de que el control enfocado no esté tapado.
- `npm test`: **233/233**. Los métodos del dominio y sus guardas se conservan; las nuevas comprobaciones de esta etapa ejercitan la interfaz mediante navegador.
- Pruebas focalizadas de confirmación: **6/6**, Chromium escritorio y WebKit móvil emulado.
- Rendimiento: **6/6**, tres muestras por perfil. Mediana LCP **144 ms** en escritorio y **68 ms** en móvil emulado; CLS 0. Laboratorio en localhost, sin acreditar rendimiento real en dispositivos o redes de usuarios.
- Recursos: JS inicial gzip **49.968 / 50.000 bytes**, CSS inicial **21.467 / 22.000 bytes**, sin aumentar límites. El nuevo componente pertenece al módulo diferido de Live.
- Offline: **106 recursos**, **2.580.961 bytes**, versión `50bbfa0b739c04ff`.
- `review:check`: vigente e íntegro, 140 áreas profesionales pendientes; la huella incluye el componente nuevo.

Casos nuevos: una serie completada de 8 repeticiones y 7 kg conserva su estado al abrir y cancelar; Escape devuelve el foco sin escritura; confirmar quita exactamente esa serie y persiste tras recarga sin crear historial; valores editados antes de abrir se muestran vigentes; cambios posteriores exigen revisar de nuevo; último elemento bloqueado; conservar ejercicio explica el reparto y no escribe. Los recorridos comprueban teclado, foco, reflujo y funcionamiento offline a 320 px con alto contraste y movimiento reducido.

La primera prueba de edición concurrente del formulario comparaba el almacenamiento antes de terminar la salida del campo. Se ajustó para finalizar ese evento antes de comprobar ausencia de escritura por la confirmación. No se eliminó la comprobación de integridad ni se cambió el guardado de campos para hacer pasar el test.

## Revisión visual y capturas reales

Navegador integrado, origen local nuevo `http://127.0.0.1:5213/#live-workout`, distinto de la prueba guiada pendiente y de producción. Sesión sintética con Sentadilla y Remo con mancuerna; una serie marcada como completada con 8 repeticiones y 7 kg. Se pausó la sesión y se conservaron serie y ejercicio al cerrar las confirmaciones. No se guardó en el historial.

La primera inspección móvil mostró que la barra de finalizar podía ocultar el control enfocado. Se añadió desplazamiento al centro al abrir/cancelar/revisar cambios. Se volvió a abrir la copia local conservando sus datos y se capturó la versión corregida; el tamaño del navegador se restauró después. Este tramo es QA del agente, no observación humana sin ayuda.

![Confirmación en escritorio](confirm-desktop.jpg)

![Conservar serie visible con foco a 320 px](confirm-mobile.jpg)

![Aviso antes de quitar un ejercicio](exercise-desktop.jpg)

## Archivos modificados

- `src/components/live-set-removal.ts`: confirmación temporal, valores vigentes y control de cambios antes de confirmar, cancelación y foco.
- `src/components/live-workout.ts`: integrar protección de serie, motivos de bloqueo, detalle y cancelación de ejercicio.
- `src/components/live-workout.css`: presentación del panel.
- `scripts/build-review-kit.mjs`, `docs/review-kit/index.html`, `manifest.json`: incluir el componente en la huella.
- `e2e/live-removal.spec.ts`: escenarios nuevos en ambos navegadores.
- `e2e/live-workout.spec.ts`: el recorrido de eliminación existente confirma ahora la decisión.
- `docs/MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `LIVE-REMOVAL-PROTECTION.md` y esta carpeta: alcance y evidencias.

## Limitaciones

No hay deshacer de una eliminación confirmada; se explica antes de ejecutarla. No cambia ningún esquema ni se migra, borra o reescribe historial personal. Se conservan las protecciones de escritura y los avisos por cuota/conflicto existentes. La prueba guiada sigue pendiente a petición de la usuaria, sin visitas a su origen, resultados personales ni métricas de activación inventadas. No hay VoiceOver, pruebas físicas nuevas, revisión profesional acreditada, llamadas de IA, costos, dependencias, push ni despliegue.
