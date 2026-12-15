# Design System — gobierno de la experiencia

Auditoría comercial: 10 de diciembre de 2026. Este documento gobierna la evolución del sistema existente; no crea otra identidad ni sustituye su evidencia histórica.

## Fuente de verdad

- [Signature Design System 2.0](SIGNATURE-DESIGN-SYSTEM.md): decisiones visuales y contraste medido durante esa etapa.
- `src/styles/tokens.css`: colores, tipografía, escala espacial, radios y movimiento ejecutables.
- `src/styles/premium.css` y `main.css`: composiciones y base histórica; los componentes diferidos conservan CSS propio.
- [Signature Experience](SIGNATURE-EXPERIENCE.md) y [galería](SIGNATURE-GALLERY.md): revisión visual histórica, condiciones y capturas.

La auditoría confirma tokens grafito/lima, Manrope/DM Sans con fuentes de sistema alternativas, campos de 48 px y números tabulares. Existe deuda de cascada entre hojas históricas y componentes: no se declara una biblioteca de componentes completamente normalizada.

## Identidad que se conserva

FitFinder debe sentirse como un cuaderno de entrenamiento deportivo: una acción clara, anatomía legible y datos verificables. Fondo `#0c0e12`, superficie `#161a20`, texto `#f5f7fa`, secundario `#a5adbb` y acento `#bdfb45`. Cian distingue comparaciones. La lima señala acción/selección, no recuperación fisiológica ni aprobación médica.

Usar la escala tipográfica existente y espacios de 4–48 px. Reservar números grandes a la cifra que responde la pregunta del usuario. Evitar más paneles estadísticos en el primer paso de una sesión. No añadir recursos decorativos que resten legibilidad o excedan los presupuestos de `scripts/check-resource-budget.mjs`.

## Contrato de experiencia central

| Momento | Regla de diseño y aceptación |
| --- | --- |
| Llegar | Explicar qué hacer y dónde se guardan los datos; no exigir perfil para explorar o registrar. |
| Preparar | Elegir rutina/grupo o ejercicios; revisar antes de crear una sesión; preservar el plan original. |
| Entrenar | Un ejercicio principal; carga/unidad/repeticiones visibles; completar una serie mediante acción explícita. |
| Interrumpir | Mostrar estado y recuperación; nunca presentar un temporizador como alarma de fondo garantizada. |
| Finalizar | Resumen de valores reales; confirmación y resultado de persistencia inequívocos. |
| Volver | Diario, repetición y progreso enlazados; consulta/comparación no escriben datos. |
| Proteger | Estado local y fallo de guardado con lenguaje claro; respaldo accesible y no confundido con sincronización. |

No añadir una sexta sección de navegación por cada nueva función. Mi espacio concentra hoy muchos módulos y requiere observación con usuarios antes de otra ampliación. Evaluar éxito por completar el circuito, no por cantidad de tarjetas visibles.

## Componentes y lenguaje

- Reutilizar botones primarios/secundarios, diálogo nativo, formularios etiquetados, `details` y regiones de estado. Una primaria dominante por contexto.
- Cancelar no escribe; quitar/borrar explica el alcance. Deshacer debe describir su duración y condiciones reales. No extender verbalmente su garantía a otra visita.
- Estados vacíos enseñan el siguiente paso sin cifras sintéticas. Datos ausentes se muestran como ausentes; cero solo representa cero conocido.
- Decir «guardado en este navegador» cuando corresponda; «IA» solo si se ejecuta un proveedor, diferenciándolo del modo local determinista. No llamar «personalización profesional» a filtros y reglas locales.
- Gráficos con período, unidad, leyenda y alternativa tabular; no depender exclusivamente del color. Separar carga máxima registrada de récord efectivo según el cálculo concreto.
- Ilustraciones anatómicas actuales son recursos originales generados por IA; no equivalen a vídeo de técnica ni revisión profesional. Véase [procedencia](ILUSTRACIONES-ANATOMICAS.md).

## Accesibilidad y responsive: condición de aceptación

Cada cambio debe comprobar foco visible, orden lógico, retorno de foco, teclado sin arrastre obligatorio, errores asociados a campos y mensajes de éxito/fallo anunciables. Mantener alternativa de casillas al mapa y alternativa al drag-and-drop. A 320 px no perder acciones ni campos; comprobar también tablet y escritorio. Objetivo táctil operativo de 44 px o mayor, controles principales de 48 px, campos móviles ≥16 px. Mantener movimiento reducido y colores forzados.

Las pruebas actuales cubren muchas de estas condiciones en Chromium y WebKit emulado: [alcance E2E](quality/E2E.md), `e2e/signature.spec.ts`, `progress-quality.spec.ts`, `live-workout.spec.ts`, `offline.spec.ts` y suites de edición/diario/comparación. Eso no constituye una auditoría WCAG completa. Los contrastes documentados en Signature son mediciones de pares concretos, no garantía de todos los estados.

VoiceOver está excluido por instrucción de la usuaria. Las pruebas físicas de teclado virtual, rotación y pinza fueron omitidas por decisión expresa y continúan sin validación; no reabrirlas de forma implícita ni presentar WebKit emulado como iPhone físico. Una evaluación adicional con otra tecnología de asistencia puede planificarse con autorización y disponibilidad, sin darla por realizada.

## Revisión visual por etapa

1. Capturar estado vacío, preparado, activo, resultado y error pertinente con datos sintéticos aislados.
2. Revisar 390 px y 1440 px en navegador integrado, además de pruebas automatizadas de anchura/teclado.
3. Identificar motor, tamaño, origen local/producción, datos sintéticos y cualquier ocultación de elementos usada para una captura larga.
4. Guardar capturas reales y resultados bajo la carpeta de la etapa; enlazarlos desde su entrega. Una captura histórica solo demuestra esa versión.
5. Rechazar publicación si hay texto cortado, acción tapada, foco perdido, unidad ambigua o mensajes de guardado engañosos.

## Deuda priorizada

P0: comunicación y protección de datos locales, consistencia de confirmaciones y errores de persistencia. P1: probar comprensión del primer entrenamiento y reducir fricción en Mi espacio a partir de observación. P1: revisión profesional del contenido y representación anatómica. P2: consolidar CSS al tocar componentes, sin reescritura masiva. P2: audiovisual profesional accesible, con subtítulos/transcripción y derechos documentados, antes de prometer enseñanza técnica completa.


### Tipografía local — MR-S3

DM Sans y Manrope se distribuyen con la app, con pesos variables y fallback de sistema. Fuentes y licencias incluidas en preparación offline; sin importación automática de Google Fonts. [Alcance y validación local](LOCAL-TYPOGRAPHY.md). Sin publicar.

## Dirección fotográfica deportiva — 15 de diciembre de 2026

Aplicación local de la referencia elegida por la propietaria a toda la app, incluidas rutinas y Live: negro `#090b0a`, superficies verdes grafito `#151816`, secundario `#afb8b0`, acento lima existente, botones primarios de radio completo y tarjetas de 20–28 px. La portada editorial original usa una fotografía generada con la herramienta de imágenes de OpenAI: `public/images/brand/training-editorial.webp` (1280×854, 19.300 bytes). No representa una persona avalando FitFinder ni una ejecución técnica: es decorativa (`alt=""`). Las fichas, rutinas, Live y PDF conservan sus ilustraciones instructivas.

Mi espacio prioriza la siguiente acción en una tarjeta destacada; rutinas separa la cabecera del plan y agrupa visualmente las biseries; Live distingue reloj, ejercicio activo y ronda. Asistente, Favoritos, Body, Progress y respaldos heredan tokens y controles compartidos. No se inventan calorías, objetivos cumplidos o estadísticas para llenar tarjetas. El PDF conserva la identidad de papel pedida anteriormente.

Se sustituyó la composición anterior de portada y se quitaron declaraciones exactamente sobrescritas. Los estilos exclusivos de rutinas se cargan con su vista; no se elevan presupuestos. Fotografía incluida en recursos offline e integridad SHA-256. Foco, movimiento reducido y colores forzados conservados; en colores forzados la fotografía queda cubierta por Canvas para priorizar lectura.

[Galería real de 27 pantallas/estados en cada perfil](signature/athletic-reference/) obtenida localmente con datos sintéticos: Chromium 1440×1000 y WebKit emulado 390×844. Navegador integrado usado para inspeccionar portada y rutinas vacías en origen separado 5198. Pruebas de navegación/reflujo en ocho anchos 320–1920 px. No equivale a revisión WCAG completa ni validación física; R6 conserva sus límites y R7 sigue al final.

La petición posterior del 15 de diciembre extiende también la identidad al PDF: negro/lima, tipografía sans y texto claro, manteniendo ilustraciones sobre blanco y agrupación A1/A2. Sustituye la decisión previa de conservar la paleta de papel, sin cambios de contenido o datos. [Muestra y validación](BISERIES.md#pdf-verde-y-negro--actualización-local).

## Biblioteca y modelos visuales — piloto local

[Exercise Library Pro](EXERCISE-LIBRARY-PRO.md): preferencia visual neutral/masculina/femenina en selector nativo, independiente de identidad o prescripción. Mismos tokens/lima/grupos/cifras en ambos SVG originales. Ilustraciones piloto con fondo blanco, escala de grises y resaltado rojo; badges identifican modelo/alternativa. No se atribuye revisión profesional ni equivalencia clínica a las referencias. Mantener foco y campos al cambiar dibujos; no ocultar variantes pendientes ni inventar medios. Ver inventario y capturas en esa entrega.
