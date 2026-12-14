# Validación MR3.20 — Propuestas con contexto vigente

14 de diciembre de 2026. Pruebas locales con datos sintéticos, sin publicación. Origen personal 5211 y prueba guiada intactos.

## Resultados

- `npm test`: **285/285** correctas. Contratos/cálculos existentes sin cambios de formato. La lógica de esta etapa se verifica por recorridos reales de la interfaz, sin añadir pruebas que solo repitan su comparación interna.
- `npx playwright test e2e/proposal-context.spec.ts`: **18/18** correctas, Chromium escritorio y WebKit móvil emulado. Cambios de nivel, minutos y días tras preparar; búsqueda/modo remoto cambiados; respuestas demoradas con búsqueda/perfil modificados; regenerar y guardar solo tras revisión nueva; nombre y días del borrador editables; conservación de historial/favoritos/plan previo; offline, teclado, 320 px, alto contraste y movimiento reducido.
- `npm run build`: correcto. **124 recursos offline, 2.763.217 bytes**, versión `2289b6c4f89d70b7`.
- `npm run check:resources`: correcto. JS inicial gzip **49.034/50.000 bytes**, CSS **21.985/22.000 bytes**. Sin elevar límites ni añadir CSS o paquetes.
- Rendimiento: **6/6** muestras correctas con `playwright.performance.config.ts`. Laboratorio, no rendimiento de usuarios reales.
- `review:build` y `review:check`: paquete vigente, con componente actual. Revisión humana/profesional pendiente.
- Navegador integrado: origen aislado 5236, preparación local de core sin perfil; cambio a piernas y confirmación bloqueada con aviso visible. Borrador conservado, sin guardar ni activar Live. Inspección visual de mensaje, jerarquía y foco.

Suite general final `npx playwright test`: **467 correctas, 1 omitida, 0 fallos**, de 468 casos. Incluye los 18 recorridos nuevos y las dos comprobaciones existentes del aviso de material, sin retries.

La primera regresión obtuvo 465 correctas, una omitida y dos fallos por el texto específico de cambio de material: el guardado estaba bloqueado pero el aviso general desplazaba esa explicación existente. Se conservó la prioridad de las validaciones de material/precaución y se repite la suite completa con esa corrección, sin alterar las expectativas de las pruebas.

## Capturas reales

Escenario sintético: propuesta preparada con 30 minutos, perfil cambiado a 10 minutos y guardado rechazado. El nombre editado “Borrador conservado” sigue presente. Capturas de ventana sin ocultar navegación ni modificar el producto.

![Criterios cambiados en escritorio](stale-chromium-desktop.jpg)

![Criterios cambiados en WebKit móvil emulado](stale-webkit-mobile.jpg)

El motor remoto de los casos demorados se intercepta con una respuesta 502 controlada: se verifica también que la alternativa local tardía no aparezca con criterios anteriores. No se contactó un proveedor real, no se usaron credenciales ni hubo costos externos.

## Alcance y límites

Los escenarios de rechazo comparan el almacenamiento completo antes/después. Guardar un perfil sintético cambia únicamente lo esperado; el posterior rechazo no modifica planes ni añade sesiones. Regenerar permite guardar un plan nuevo conservando el plan anterior, favoritos e historial. Abrir una propuesta no inicia un entrenamiento.

La comparación se basa en criterios actuales y perfil confirmado de esta visita, no en campos sin guardar ni historial cronológico de modificaciones. Conserva las validaciones existentes de prescripción/material/precaución y las guardas de escritura. El borrador se reemplaza al preparar expresamente otra propuesta, como antes. No se incluye el token en el contexto ni se persiste ese contexto. No añade cancelación de red, validación fitness profesional o actualización automática de planes antiguos.

No VoiceOver ni pruebas de iPhone físico. Observación guiada, aprobación profesional y garantías comerciales/Cloud continúan pendientes. Pruebas automatizadas correctas no equivalen a aceptación humana o lanzamiento comercial.
