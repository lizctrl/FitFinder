# Validación MR3.22 — Deshacer ejercicios de propuesta

14 de diciembre de 2026. Contextos locales nuevos y datos sintéticos; origen personal 5211 sin tocar. Sin publicación; prueba guiada pendiente.

## Resultados

- `npm test`: **290/290** correctas, sin fallos. Modelo persistente y cálculos sin cambios; fixture de manifest actualizado para exigir el módulo offline nuevo. Los comportamientos de UI se verifican con recorridos completos.
- Pruebas dedicadas finales: **20/20**, Chromium escritorio y WebKit móvil emulado. Quitar/deshacer con segundos, series, descanso y orden; nombre y días conservados; sustitución/restauración de repeticiones y lado; un solo paso tras eliminaciones sucesivas; estado vacío sin escritura; invalidación por ajuste numérico, orden, lado o perfil; cierre tras preparación/cancelación/guardado; reintento de módulo; offline, teclado, foco, alto contraste y movimiento reducido a 320 px.
- `npm run build`: correcto. **125 recursos offline, 2.766.143 bytes**, versión `196c17cf1f64e92a`.
- `npm run check:resources`: correcto. JS inicial gzip **49.436/50.000 bytes**, CSS **21.985/22.000 bytes**. Sin ampliar límites, añadir dependencias o CSS.
- Rendimiento: **6/6** muestras correctas, laboratorio aislado con `playwright.performance.config.ts`. No mediciones de usuarios reales.
- Review kit: regenerado y vigente; revisión humana/profesional pendiente. Módulo nuevo incluido en la huella de revisión.
- Navegador integrado: origen 5238, Diseña un entrenamiento → core → quitar Plancha → deshacer. Restauración de la posición y valores 3 series, 30 segundos, 60 de descanso; foco en el ejercicio, aviso visible, sin guardar o usar Live. Inspección visual de capturas reales de ambos navegadores.

Suite general final `npx playwright test`: **497 correctas, 1 omitida, 0 fallos**, de 498 casos, sin retries. Incluye los veinte recorridos nuevos y las comprobaciones actualizadas de foco en ambos navegadores.

La primera regresión general obtuvo 495 correctas, una omitida y dos fallos de expectativa de foco: la prueba anterior esperaba el siguiente ejercicio tras Quitar. Esta etapa enfoca deliberadamente Deshacer para ofrecer recuperación inmediata. Se actualizó ese contrato de la prueba, conservando la comprobación de que el siguiente ejercicio sigue visible, y se repite la suite completa. No se cambió el producto para ocultar el resultado.

La primera prueba de sustitución agotó el tiempo porque el selector de la prueba buscaba el texto exacto del label que contiene opciones. Se dirigió al combobox por su nombre accesible; los 20 casos finales pasan sin modificar el producto para ese selector ni aumentar tiempos/retries.

## Capturas reales

Borrador sintético tras quitar Plancha: alcance explicado y control de recuperación enfocado/visible. No se ocultó navegación ni se retocaron las capturas.

![Deshacer disponible en escritorio](removal-chromium-desktop.jpg)

![Deshacer disponible en WebKit móvil emulado](removal-webkit-mobile.jpg)

## Datos y límites

Los escenarios comparan localStorage completo antes/después de quitar, sustituir, deshacer, rechazar por contexto o cancelar. El guardado explícito de un plan restaurado conserva el plan anterior, favoritos e historial; conserva los nuevos nombre/días y persiste los segundos originales. Las respuestas remotas del caso de cancelación son controladas, sin proveedor real, credenciales o costos externos.

La copia temporal contiene solo la lista de ejercicios de esa propuesta. No se persiste, no respalda la sesión Live ni permite recuperar un paso después de recargar. La lista actual y los criterios se vuelven a comprobar; otros ajustes de ejercicios cierran la copia, evitando sobrescribirlos. Validación de la propuesta/propiedad y confirmación siguen siendo necesarias al guardar.

No se usó VoiceOver ni un iPhone físico. Prueba guiada, observación humana y revisión profesional pendientes. Los resultados no equivalen a certificación de accesibilidad, adecuación fitness o preparación comercial.
