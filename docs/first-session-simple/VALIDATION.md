# MR3.11 · Validación local

11 de diciembre de 2026 · base de producto publicada `817cd52` y guía archivada localmente en `4b4d363`. Sin publicación de esta mejora.

## Pruebas automatizadas

| Comprobación | Resultado |
| --- | --- |
| `npm test` | 228/228, cero fallos, omisiones o cancelaciones |
| TypeScript + Vite + generación offline | Correctos |
| Regresión completa Chromium y WebKit | 286/286, 2,4 min; cero reintentos, fallos u omisiones |
| Rendimiento local | 6/6, 6,9 s; sin reintentos |
| `npm run check:resources` | Correcto; límites sin modificar |
| JS inicial gzip | 49.941 / 50.000 bytes |
| CSS inicial gzip | 21.467 / 22.000 bytes |
| Offline | 105 recursos, 2.575.358 bytes; versión `a388a67371f449e5` |
| `npm run review:check` | Fuentes y plantillas vigentes; revisión humana pendiente |

Rendimiento: tres muestras por perfil de laboratorio, mediana LCP 108 ms en escritorio y 64 ms en móvil, CLS 0 en las seis. Son mediciones locales de carga inicial, sin simular una sesión física ni representar una red móvil real. El JS inicial queda cerca del límite; futuras ampliaciones deben conservar este presupuesto, no aumentarlo para hacer pasar el control.

Los cinco escenarios nuevos, en ambos motores, cubren:

1. Mi espacio sin historial → preparación sin perfil/rutina → primera serie temporal → cierre y confirmación → recarga con una sola sesión. Registrar posteriormente sigue disponible y recupera su posición habitual después del primer guardado.
2. Elegir entre filtros distintos, conservar seleccionados fuera del resultado visible, retirar uno con retorno del foco, buscar sin coincidencias y preparar únicamente lo que sigue seleccionado. Buscar con Enter no crea borrador ni historia.
3. Plan e historial anteriores —incluida una plancha antigua en repeticiones— conservados exactamente; cambiar plan/manual no elimina elecciones ni reinterpreta medidas.
4. Uso de teclado desde el control enfocado a 320 px, alto contraste y movimiento reducido, con red realmente cortada tras preparar offline. No se afirma que la navegación nativa por Tab sea idéntica en todos los sistemas: una comprobación inicial se ajustó para seleccionar con Espacio desde el control enfocado en WebKit móvil.
5. Perfil anterior con precaución: conserva el aviso de generación automática pausada y sus datos al abrir la nueva entrada y buscar ejercicios.

Las pruebas usan orígenes/contextos locales aislados y registros sintéticos. Los snapshots previos comparan datos guardados; no basta con que un botón se muestre.

## Inspección visual en navegador integrado

Origen nuevo `http://127.0.0.1:5208`, separado de producción. Se abrió Mi espacio vacío, se siguió la entrada de primera sesión, se eligió Plancha, se filtró Sentadilla y se conservó la primera selección, se revisó el resultado a 320 × 760 y se preparó la sesión sin comenzar el reloj. Viewport restablecido. Capturas JPEG reales:

- [Mi espacio](home-desktop.jpg).
- [Selección en escritorio](selection-desktop.jpg).
- [Selección móvil](selection-mobile.jpg).
- [Preparado](prepared.jpg).

Se corrigieron en la revisión el texto antiguo que sugería necesitar un plan y la alineación de casilla/nombre. No se usó VoiceOver ni se acreditan pruebas en dispositivos físicos. La sesión local queda preparada con dos ejercicios; no se añadieron registros manuales de QA al historial de producción durante esta etapa.

## Archivos y conservación

Código: `src/components/training-hub.ts`, `src/components/live-workout.ts`, `src/components/live-workout.css` y presentación del acceso secundario en `src/main.ts`. Nuevos recorridos: `e2e/first-session-simple.spec.ts`.

Documentación: `docs/FIRST-SESSION-SIMPLIFIED.md`, esta carpeta, MASTER-ROADMAP, MARKET-READINESS y BETA-LAUNCH-PLAN. El generador `scripts/build-review-kit.mjs` amplía el conjunto de fuentes vigiladas; README/HTML/manifiesto del paquete se regeneran sin aprobar contenido ni añadir observaciones humanas. Las guías y 41 capturas de producción de la revisión anterior se conservaron en un commit separado; no se mezclan con capturas de esta versión local.

Sin cambios en stores, esquema, claves de datos, catálogo, unidades o prescripciones. No hay dependencias nuevas, migraciones, proveedor IA, nuevas cuentas ni servicios contratados. Las capturas históricas regeneradas automáticamente por pruebas se conservan en su versión previa para no reescribir la evidencia de otras etapas.

## Pendientes

Revisión profesional y observación consentida de personas reales: pendientes, como antes. Esta entrega no acredita una reducción medida de tiempo, más activación, satisfacción o retención. Selecciones sin preparar siguen siendo un formulario temporal: no adquieren persistencia al recargar. Respaldos, conflictos, correcciones/deshacer y confirmación del realizado siguen usando los mecanismos existentes. Sin publicación ni push.
