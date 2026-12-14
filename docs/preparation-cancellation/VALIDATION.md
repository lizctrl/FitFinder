# Validación MR3.21 — Cancelar preparación

14 de diciembre de 2026. Entrega local; prueba guiada pendiente. Sin publicación, migraciones, credenciales reales o acceso al origen personal 5211.

## Resultados

- `npm test`: **290/290** correctas. Cinco casos nuevos: señal ya cancelada sin llamada ni alternativa local; aborto del transporte; respuesta tardía ignorando aborto; cancelación durante lectura de JSON; plazo de 20 s conservado con fallback y limpieza del temporizador (reloj simulado, sin espera real).
- Recorridos dedicados finales: **10/10**, Chromium escritorio y WebKit móvil emulado. Cancelación durante carga del módulo evita enviar el intento cancelado; nueva búsqueda local posible; continuaciones antiguas antes/después de la nueva no alteran estado ni propuesta; cancelación de petición controlada conserva todos los valores de localStorage; teclado, foco y alto contraste/movimiento reducido a 320 px.
- `npm run build`: correcto. **124 recursos offline, 2.764.296 bytes**, versión `cab1f4baa44389af`.
- `npm run check:resources`: correcto. JS inicial gzip **49.198/50.000 bytes**; CSS **21.985/22.000 bytes**. Sin ampliar límites o añadir paquetes/CSS.
- Rendimiento final: **6/6** muestras correctas, `playwright.performance.config.ts`, laboratorio aislado. No métricas de usuarios reales.
- `review:build` / `review:check`: paquete vigente, con adaptador híbrido incluido en las fuentes revisables. Revisión humana/profesional pendiente.
- Navegador integrado, origen 5237: apertura de Diseña un entrenamiento y propuesta local Core; vista de revisión normal intacta, sin control de cancelación una vez concluida. Sin confirmar guardado ni iniciar Live. Cancelación demorada verificada con escenarios E2E controlados y revisión de sus capturas reales.

Suite general final `npx playwright test`: **477 correctas, 1 omitida, 0 fallos**, de 478 casos, sin retries. Incluye los diez recorridos de esta etapa y las regresiones de contexto MR3.20, equipamiento, guardado, offline y Live.

## Revisión visual y capturas

La primera captura de escritorio mostró el aviso por debajo de la ventana al volver el foco al botón. Se centró el control mediante desplazamiento, sin animación ni CSS nuevo, y se añadió comprobación del aviso completamente dentro del viewport. La ejecución general inicial se detuvo para incorporar ese ajuste; no se usa como aceptación final.

Capturas del build final, sin ocultar navegación o retocar contenido:

![Cancelación y siguiente paso en escritorio](cancelled-chromium-desktop.jpg)

![Cancelación y siguiente paso en WebKit móvil emulado](cancelled-webkit-mobile.jpg)

## Datos, simulaciones y límites

Los recorridos comparan localStorage completo antes/después y comprueban ausencia de propuesta guardada. Las peticiones remotas se interceptan en el contexto local; las carreras de un transporte que ignora aborto usan un módulo de prueba explícito con resultados sintéticos, sin modificar el bundle del producto. Las pruebas unitarias ejercitan el adaptador real. No hubo llamadas reales al proveedor ni costos.

La cancelación no afecta datos guardados ni la sesión Live. La nueva preparación requiere una acción explícita; la anterior no puede cerrar o sobrescribir sus controles. El guardado posterior continúa requiriendo revisión/confirmación y conserva el control de contexto MR3.20. Las pruebas generales mantienen recorridos offline locales; una petición remota no está disponible sin red. No se afirma cancelación garantizada del cálculo síncrono, servidor, procesamiento remoto o facturación.

No VoiceOver ni pruebas con un iPhone físico. La observación guiada y revisión profesional permanecen pendientes, al igual que los gates de lanzamiento y operación externos.
