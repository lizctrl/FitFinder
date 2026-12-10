# FitFinder Signature Experience

Estado: refinamiento integral completado y validado localmente el 9 de diciembre de 2026, publicado el 10 de diciembre de 2026 como `f5b0451`. Esta etapa mejora diseño y presentación; no incorpora nuevas funciones de entrenamiento, almacenamiento o IA.

Primero se publicó Body Intelligence (`baa1e76`): [GitHub Actions #20](https://github.com/lizctrl/FitFinder/actions/runs/48455099346) aprobado (validate: 2 min 23 s), Vercel Production Ready con el mismo commit y dominio principal comprobado. Diez flujos reales sobre producción pasaron en Chromium y WebKit: atlas, tres modos, períodos, contexto, biblioteca, detalle/foco, asistente, constructor, historial/corrección/deshacer/Progress y responsive. Se utilizaron contextos nuevos con datos sintéticos en su almacenamiento aislado; no se modificaron datos personales ni datos de servidor.

## Publicación verificada

[GitHub Actions #21](https://github.com/lizctrl/FitFinder/actions/runs/48573418331) aprobado (validate: 2 min 50 s). Vercel Production Ready con fuente `f5b0451` y dominio https://fit-finder-coral.vercel.app/ comprobado. Veinte pruebas de producción aprobadas en Chromium y WebKit (Signature, Body Intelligence y registro con contexto), en contextos aislados con datos sintéticos. No se modificaron datos personales. La advertencia del runtime Node de Actions no impidió la ejecución.

## Dirección y diagnóstico

Se investigaron once marcas mediante fuentes y capturas oficiales públicas. Los conceptos A Athletic Performance, B Intelligent Fitness y C Premium Wellness se comparan en [SIGNATURE-BENCHMARK.md](SIGNATURE-BENCHMARK.md). Se eligió **B como estructura**, **A para energía y titulares** y **C para ritmo editorial**: encaja con anatomía, registros y analítica reales, conservando grafito, lima y tipografía reconocibles. No se copiaron interfaces ni recursos de esas marcas.

La auditoría contempló las superficies enumeradas por la usuaria y sus estados relevantes. Antes de cambiar el diseño se guardaron 27 capturas de escritorio y 27 móviles de la compilación `baa1e76`. No se pretende cubrir todas las combinaciones posibles de filtros y datos.

| Superficie | Problema observado | Resultado |
| --- | --- | --- |
| Inicio/bienvenida | Acción exploratoria poco concreta y jerarquía poco diferenciada | Titular deportivo, búsqueda con foco en un clic y acceso al entrenamiento |
| Biblioteca/buscador | Texto largo truncado y tarjetas muy densas en móvil | Placeholder corto, una columna móvil, imágenes completas y tamaños responsive correctos |
| Filtros/categorías | Cascada de estilos y selectores de distinta altura | Primitivas compartidas, chips claros y selects táctiles de 48 px |
| Detalle/favoritos | Superficies y controles con vocabulario visual desigual | Wordmark, radios, papel de ilustración, acciones y foco coherentes; diálogo nativo conservado |
| Constructor/grupos | Contenedores anidados y grilla de imágenes defectuosa | Grupo dentro del plan sin doble caja; imagen, nombre y grip en celdas correctas |
| Agenda | Exceso de chrome alrededor del contenido | Calendario y grupos en el mismo sistema de campos, divisores y tipografía |
| Mi espacio | Atlas y toda la analítica precedían a la acción del día | Siguiente paso y «Registrar sesión» primero; planes, semana, atlas y Progress con accesos directos |
| Registro/contexto | Referencias altas, campos pequeños y selector nativo reducido en Safari | Números grandes, inputs 52 px, teclado numérico/decimal y referencia compacta sin cambiar confirmación |
| Historial/corrección | Lenguaje de formulario separado del resto | Campos y feedback consistentes; cancelar/deshacer/persistencia intactos |
| Progress | Tarjetas dentro de tarjetas, divisor doble y control de fecha demasiado ancho | Bandas estadísticas, gráficos abiertos, comparación cian, un divisor y calendario compacto |
| Body Intelligence | Modos, fechas y orientación competían con igual peso | Modos con jerarquía, orientación secundaria, escala compartida y contexto menos repetitivo |
| Asistente | Demasiadas introducciones y nombres estrechados por la grilla | Entrada más directa, identidad de guía y resultados con imagen/copy legibles |
| Perfil/privacidad/configuración | Ajustes opcionales competían con tareas principales | Perfil y diseño de propuestas después de seguimiento; datos/respaldos conservan su acceso |
| Marca/iconos | Símbolo genérico y favicon con otra variante de verde | Monograma FF original y favicon coherentes; wordmark y Lucide conservados |

## Implementación y continuidad

Descubrir → seleccionar → organizar → registrar → analizar utiliza los mismos datos, rutas y mecanismos de antes. No hay cuentas ficticias, objetivos inventados, sesiones precargadas, pagos, sincronización o nuevos cálculos fisiológicos. Las fechas del mensaje de contexto se presentan en lenguaje natural mediante el formateador civil existente.

Mi espacio presenta primero su siguiente paso y la acción de registro; después resumen, accesos, formulario/semana y las áreas de análisis. Perfil, generador de propuestas y privacidad mantienen sus formularios y consentimiento. No se eliminó ningún destino de navegación ni función. Los gráficos, tablas equivalentes, selectores y estados del atlas continúan disponibles.

[Design System 2.0](SIGNATURE-DESIGN-SYSTEM.md): tokens semánticos, cinco niveles de datos, jerarquía tipográfica, controles, radios, espaciado, ilustraciones, estados y criterios responsive. Se consolidaron nueve familias de estilos históricos sin añadir otra hoja de overrides. La base CSS heredada no se eliminó por completo; queda documentada para mantenimiento gradual.

## Tres rondas de revisión visual

Cada ronda se inspeccionó mediante navegador integrado y capturas reales; los agentes de diseño y QA revisaron imágenes de escritorio y móvil con archivos separados para evitar conflictos.

| Ronda | Revisión | Correcciones y evidencia |
| --- | --- | --- |
| 1 · Composición/jerarquía | Inicio y Mi espacio en navegador; galería completa y ocho anchos | Acción diaria antes de analítica; biblioteca móvil legible; se detectó que Registrar aún quedaba demasiado abajo. [54 capturas](signature/round1/desktop/01-welcome.jpg) |
| 2 · Consistencia/detalles | Registro, Progress y guía; lectura de capturas de cada sistema | Registrar subió al bloque principal; selects Safari 48 px; referencia compactada; divisor doble eliminado; leyenda repetida simplificada; fechas legibles; se corrigió grilla de `picture` en asistente/paleta. [54 capturas](signature/round2/mobile/21-record-context.jpg) |
| 3 · Refinamiento/accesibilidad | Navegador a 320/390 px, selección del atlas con teclado, asistente y galería final | Escala de datos centralizada; texto del asistente en columna amplia; confirmación sin overlay flotante; verificaciones de contraste, foco, alto contraste y movimiento reducido. Revisión final de 20 capturas adicionales por agentes, sin defectos materiales nuevos. [54 capturas finales](SIGNATURE-GALLERY.md) |

Se conservaron las rondas intermedias con sus defectos observados como evidencia del proceso. No se considera que compilar o pasar tests reemplace la revisión visual.

## Capturas y galería

[Galería interactiva antes/después](signature/gallery.html), verificada en navegador: selector de pantalla, dispositivo y ronda, imágenes cargadas y navegación por escenas. Funciona también como archivo local con rutas relativas; no forma parte de la aplicación publicada.

[Índice con enlaces directos](SIGNATURE-GALLERY.md): 27 escenas por dispositivo, escritorio 1440 × 1000 y móvil 390 × 844. **216 capturas reales**: antes y tres rondas, con datos sintéticos de QA en contextos aislados. Las capturas muestran foco y navegación reales; los estados con datos no son ejemplos añadidos a la app. Incluyen bienvenida, biblioteca/búsqueda/vacío/filtros, detalle/favoritos, atlas, grupos/agenda, espacio/semana/perfil, registro/contexto, historial/corrección, Progress, asistente y privacidad/respaldos.

![Bienvenida de escritorio](signature/after/desktop/01-welcome.jpg)

![Mi espacio móvil](signature/after/mobile/12-my-space.jpg)

Regeneración final: `npm run build`, después `FITFINDER_SIGNATURE_CAPTURE=after npx playwright test e2e/signature.spec.ts`. No se regeneran las capturas anteriores con la versión nueva. La revisión visual del generador de propuestas mantiene la cobertura funcional previa; no se añadió una captura independiente de cada variante de propuesta.

## Validación técnica

| Comprobación | Resultado |
| --- | --- |
| Lógica/recursos | **91/91**, referencia inicial conservada |
| Interfaz completa | **58/58**, sin reintentos; 32,6 s |
| Nuevas comprobaciones | Cuatro ejecuciones de galería/estados y matriz de ocho anchos; además foco de búsqueda y ancho de copy del asistente aprobados en ambos motores |
| Producción anterior | **10/10** para Body Intelligence publicado |
| Carga local | **6/6**, tres muestras por perfil; 9,7 s |
| TypeScript/Vite | Compilación correcta |
| Presupuestos | Todos aprobados, sin aumentar límites |
| Git | `git diff --check` correcto; entrega en commit local limpio |

Se mantienen los recorridos de almacenamiento, importación, fechas, datos incompletos, corrección/cancelación/deshacer, gráficos, atlas, teclado, foco y persistencia. La nueva matriz verifica **320, 360, 390, 430, 768, 1024, 1440 y 1920 px** en biblioteca, rutinas, Mi espacio y asistente, con Chromium y WebKit. Se comprueba ausencia de overflow horizontal y estado de navegación; las capturas principales se revisaron por composición, no solo por dimensiones.

El acceso principal a buscar lleva el foco al campo existente. Los selects de filtros/registro miden al menos 44 px en ambos motores. La copia de ejercicios del asistente dispone de más de 100 px, evitando la columna estrecha detectada. El footer de registro no flota sobre campos. Se conserva el respeto a `prefers-reduced-motion`, alto contraste y equivalentes de teclado/tablas.

No se usó VoiceOver ni se reabrieron las pruebas físicas omitidas de teclado virtual, rotación o pinza. No se presenta esta revisión como auditoría WCAG completa ni como prueba en un iPhone físico. Los pares de contraste y límites figuran en el Design System.

## Rendimiento

| Métrica | Resultado final | Límite |
| --- | ---: | ---: |
| JS inicial gzip | 44.933 B | 50.000 B |
| CSS inicial gzip | 21.106 B | 22.000 B |
| Body bajo demanda gzip | 4.664 B | 160.000 B por chunk |
| Motor analítico compartido gzip | 2.240 B | 160.000 B por chunk |
| WebP colección | 2.113.872 B | 2.500.000 B |
| Recursos locales observados escritorio | 501.282 B | 1.000.000 B |
| Recursos locales observados móvil | 948.820 B | 1.000.000 B |

Muestras LCP: escritorio **176/136/168 ms**, móvil **112/108/100 ms**. CLS inicial **0** en las seis. Carga inicial sin Body, Progress, PDF ni PNG anatómicos. La biblioteca móvil solicita menos recursos pero selecciona variantes de imagen mayores para conservar nitidez. El JS crece 275 B gzip y CSS 353 B frente a Body; no se afirma reducción global de CSS, sino consolidación y coherencia sin exceder el presupuesto.

Mediciones de laboratorio locales, fuentes externas bloqueadas y contextos nuevos, no métricas de producción ni red celular. [Resumen verificable](signature/validation-summary.json).

## Archivos y límites pendientes

| Archivos | Cambios |
| --- | --- |
| `src/styles/tokens.css` | Design System 2.0, escala de datos y composición |
| `src/styles/premium.css` | Primitivas, navegación, tarjetas, formularios, ilustraciones, grid y responsive |
| `src/styles/progress.css`, `src/styles/body.css` | Visualización abierta, atlas, referencias y consistencia |
| `src/main.ts`, `src/components/training-hub.ts` | Inicio, identidad, búsqueda con foco y orden del espacio |
| `src/components/exercise-card.ts`, `filters.ts`, `assistant-panel.ts` | Tamaños de imagen, claridad de búsqueda y guía |
| `src/components/body-intelligence.ts` | Observación sin enumeración duplicada; métricas intactas |
| `src/assistant/workout-agents.ts` | Presentación civil de la fecha, sin cambiar recomendaciones/cálculos |
| `public/favicon.svg`, `public/app-icon.svg`, `index.html` | Marca original y tema coherente |
| `e2e/signature.spec.ts` | Galería, estados, foco, controles y matriz responsive |
| Documentos y `docs/signature/` | Benchmark, diagnóstico, DS, tres rondas, capturas y mediciones |

El atlas conserva siete grupos reales; no se añadió precisión secundaria ni recuperación. La revisión anatómica profesional continúa pendiente. Se conservaron ilustraciones generadas existentes con revisión visual de consistencia; su revisión biomecánica profesional no queda certificada. El benchmark usa materiales oficiales públicos, no pruebas autenticadas de las once apps; Gymshark se identifica como referencia histórica retirada.

El icono SVG es un recurso reutilizable, no una nueva instalación PWA. Sin cuentas, sincronización ni publicación de esta etapa. El CSS base histórico conserva deuda gradual documentada. La advertencia de runtime de las acciones v4 continúa en CI de la etapa publicada; no impidió su aprobación y no se modificó en esta etapa de diseño.
