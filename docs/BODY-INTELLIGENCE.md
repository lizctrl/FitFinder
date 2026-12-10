# FitFinder Body Intelligence

Estado: publicado y verificado el 9 de diciembre de 2026 en `baa1e76`. [GitHub Actions #20](https://github.com/lizctrl/FitFinder/actions/runs/48455099346) aprobado (validate: 2 min 23 s), Vercel Production Ready con el mismo commit y dominio principal comprobado. Diez flujos sobre producción aprobados en Chromium y WebKit con datos de prueba en contextos aislados, sin modificar datos personales. La etapa anterior, registro con contexto (`687e7da`), se publicó primero: [GitHub Actions #19](https://github.com/lizctrl/FitFinder/actions/runs/48426474029) aprobado (validate: 2 min 47 s), Vercel Production Ready con ese commit y dominio principal comprobado. Además pasaron seis comprobaciones de los flujos nuevos contra producción, en contextos aislados de Chromium y WebKit. Sus datos de prueba vivieron en el almacenamiento de esos contextos desechables; no se modificaron datos personales ni servicios de servidor.

## Experiencia entregada

Body Intelligence está integrado en Mi espacio y se abre directamente con «Mapa y actividad». Reutiliza las sesiones, el catálogo y la navegación existente. El mapa del catálogo también recibe la nueva anatomía, conservando sus filtros múltiples.

| Modo | Pregunta que responde | Representación |
| --- | --- | --- |
| Explorar | Qué movimientos hay para esta región | Selección anatómica, biblioteca por grupo y equipamiento, técnica y acceso al constructor |
| Actividad muscular | Cuánto trabajo quedó registrado | Series por grupo, sesiones distintas, volumen registrado y días con actividad; intensidad relativa al grupo con más series |
| Distribución de entrenamiento | Cómo se reparten las series | Porcentaje de todas las series clasificadas, acompañado por cifras y una escala de cuatro intensidades |

SVG original, frente/espalda, anatomía segmentada y siete grupos seleccionables. Las regiones se resaltan con un contorno independiente de su intensidad. La lista de siete botones ofrece las mismas acciones. Elegir un grupo que no aparece en la orientación actual cambia automáticamente a la otra vista.

Períodos: últimos 7, 30 o 90 días, todo el historial e intervalo personalizado inclusivo. Son ventanas móviles; «30 días» no significa el mes calendario. Las fechas futuras o invertidas no producen estadísticas aparentes válidas: se muestra el error y ceros. Los controles mantienen el foco y el estado durante la visita; no añaden preferencias persistidas.

Los ejercicios se ordenan por frecuencia real en el período. La región seleccionada muestra su proporción y días registrados, grupos con mayor/menor registro y grupos sin registros. Un cero nunca se presenta como ausencia real de entrenamiento. El filtro de equipamiento cambia las alternativas disponibles; no altera las estadísticas históricas.

## Integraciones

- **Biblioteca:** aplica el grupo y el equipamiento, limpiando filtros previos que podrían ocultar los resultados.
- **Detalle:** abre el diálogo existente y restaura el foco, incluso después de cambiar favoritos.
- **Historial:** selecciona el ejercicio en la tabla existente, conservando corrección, cancelación y deshacer.
- **Progress:** acceso al centro visual y botón de retorno al mapa desde la distribución muscular, con grupo/período compartidos en ese salto.
- **Constructor de grupos:** busca y selecciona el ejercicio en la paleta existente. No crea grupos ni añade ejercicios sin una acción posterior.
- **Asistente:** abre la búsqueda local con grupo y equipamiento aplicados. La agenda y los grupos siguen siendo planes; no se cuentan como actividad realizada.

No se crearon rutas ni almacenes alternativos para funciones existentes. El centro se carga dinámicamente al abrir Mi espacio y no se solicita en el catálogo inicial.

## Datos y cálculos

Se extrajo el normalizador canónico de Progress, conservando su comportamiento, para validar y deduplicar antes de agrupar. Esto evita reintroducir sesiones duplicadas al separar regiones. Cada ejercicio aporta una vez sus series al `muscleGroup` del catálogo. Repeticiones acumuladas = series × repeticiones; volumen = series × repeticiones × kg introducidos. Carga cero y decimales se conservan. No se reparte duración por músculo.

La biblioteca tiene `primaryMuscles` descriptivos, pero no `secondaryMuscles`. No se reinterpretan nombres como secundarios ni se duplican series por cada nombre anatómico. Una sesión puede pertenecer a varias regiones: sus recuentos regionales no son aditivos; las series y el volumen sí. Importar, corregir y deshacer recalculan el mapa sin modificar la clasificación o los planes.

El motor conserva la exclusión canónica de fechas futuras, IDs duplicados y datos inválidos, y el rescate de elementos válidos en sesiones parcialmente dañadas. Los intervalos usan fechas civiles, sin desplazamientos por zona horaria.

## Dirección artística y licencias

[Benchmark de las siete aplicaciones solicitadas](BODY-BENCHMARK.md), con fuentes primarias, límites y revisión de licencias. Los agentes de investigación/UX, arte/accesibilidad y analítica/pruebas trabajaron en archivos separados; la integración frontend, publicación y QA final se coordinaron desde el agente principal.

Se dibujaron trazados originales en el repositorio. No se copiaron SVG, fotos ni ilustraciones de las aplicaciones investigadas; no se contrató la API de MuscleWiki. Se conservan el grafito, lima, tipografía e iconos de FitFinder. No se añadieron dependencias de gráficos. El dibujo es un atlas orientativo por regiones superficiales, sin revisión clínica.

## Validación final

| Comprobación | Resultado |
| --- | --- |
| Lógica y recursos (`npm test`) | **91/91**; ocho casos nuevos de analítica/atlas |
| Interfaz (`npx playwright test`) | **54/54**, Chromium escritorio y WebKit móvil emulado; 21,6 s, sin reintentos |
| Carga en navegador | **6/6**, tres muestras por perfil; 6,6 s |
| TypeScript/Vite | Compilación de producción correcta |
| Recursos | Todos los presupuestos aprobados |
| Formato Git | `git diff --check` correcto |

Diez ejecuciones nuevas cubren mapa con teclado, vistas ocultas fuera de interacción, controles equivalentes, historial vacío, actividad/distribución, filtros, personalizado válido/invertido, equipamiento, detalle/favoritos/foco, biblioteca, asistente, constructor, historial, corrección/deshacer, Progress, recarga y tamaños 320/768/1440 px. Alto contraste y movimiento reducido probados en ambos motores. El selector de equipamiento mide 48 px también en WebKit; se corrigió su apariencia nativa porque inicialmente ignoraba `min-height`. Los campos móviles usan fuente de 16 px.

Las pruebas de lógica incluyen deduplicación entre regiones, atribución única, carga cero/decimal, datos incompletos, períodos inclusivos, corrección/deshacer, fecha mínima, años bisiestos y cambios de año. Las mismas fechas producen resultados iguales en UTC, Costa Rica, Los Ángeles y Apia, incluyendo el cambio DST.

Inspección visual mediante navegador integrado: frente/espalda, selección, distribución y 320 px sin desbordamiento horizontal. No se usó VoiceOver ni se reabrieron las pruebas físicas omitidas de teclado virtual, rotación o pinza. No equivale a una auditoría WCAG integral.

## Rendimiento

| Recurso | Resultado | Presupuesto |
| --- | ---: | ---: |
| JS inicial gzip | 44.658 B | 50.000 B |
| CSS inicial gzip | 20.753 B | 22.000 B |
| Centro Body dinámico gzip | 4.662 B | 160.000 B por chunk |
| Motor compartido dinámico gzip | 2.238 B | 160.000 B por chunk |
| WebP completo | 2.113.872 B | 2.500.000 B |
| Recursos locales observados, escritorio | 497.497 B | 1.000.000 B |
| Recursos locales observados, móvil | 936.585 B | 1.000.000 B |

LCP local: escritorio 152/92/108 ms; móvil 80/92/92 ms. CLS inicial 0 en las seis muestras. Sin descarga inicial de Body, Progress, PDF ni PNG anatómicos. Son mediciones de laboratorio con fuentes externas bloqueadas, contextos nuevos y recursos locales; no representan red celular, producción ni Core Web Vitals de campo. Estrés puro de analítica: 1000 sesiones × 20 ejercicios, 40–58 ms en seis muestras locales; sin umbral portátil de CPU.

El [resumen JSON](body/validation-summary.json) conserva cifras, alcance y evidencia de publicación anterior.

## Capturas reales del antes y después

Datos sintéticos solo en contextos locales de QA. Los recortes completos de componente ocultan temporalmente la barra fija **solo durante la captura** para evitar que atraviese el atlas en una imagen larga; no se oculta en la aplicación. Las capturas anteriores se tomaron con la compilación de `687e7da` antes del rediseño. Las de catálogo permiten comparar la misma superficie; las del centro muestran la integración nueva.

| Superficie | Antes | Después |
| --- | --- | --- |
| Catálogo escritorio | [Mapa anterior](body/before-chromium-desktop.png) | [Mapa refinado](body/after-catalog-chromium-desktop.png) |
| Catálogo móvil | [Mapa anterior](body/before-webkit-mobile.png) | [Mapa refinado](body/after-catalog-webkit-mobile.png) |
| Centro escritorio | No existía | [Body Intelligence](body/after-chromium-desktop.png) |
| Centro móvil | No existía | [Body Intelligence](body/after-webkit-mobile.png) |
| Tablet | No existía | [Body Intelligence](body/after-tablet.png) |
| Anatomía posterior | — | [Escritorio](body/back-chromium-desktop.png), [móvil](body/back-webkit-mobile.png) |

![Body Intelligence escritorio](body/after-chromium-desktop.png)

![Atlas posterior móvil](body/back-webkit-mobile.png)

Regenerar: `npm run build` y `FITFINDER_BODY_CAPTURE=1 npx playwright test e2e/body.spec.ts`. Las capturas anteriores permanecen como evidencia histórica y no se regeneran con la versión nueva.

## Archivos modificados y límites

| Archivos | Función |
| --- | --- |
| `src/data/muscle-map.ts` | Contornos y segmentos originales, detalles decorativos |
| `src/components/muscle-map.ts` | Nuevo dibujo en el filtro existente |
| `src/assistant/progress-analytics.ts` | Normalizador compartido, resultados previos conservados |
| `src/assistant/body-analytics.ts` | Rangos y métricas regionales |
| `src/components/body-intelligence.ts` | Tres modos, controles, contexto y acciones |
| `src/components/training-hub.ts` | Carga dinámica, refresco y accesos en Mi espacio |
| `src/components/progress-center.ts` | Retorno contextual al mapa |
| `src/main.ts` | Navegación entre superficies y retorno de foco |
| `src/styles/body.css` | Arte, composición, táctil y responsive |
| `tests/body-analytics.test.mjs`, `e2e/body.spec.ts` | Lógica, anatomía, flujos y QA visual |
| `performance/load.spec.ts` | Verificación de carga diferida de Body |
| Documentación y `docs/body/` | Benchmark, roadmap, evidencias y capturas |

No se mide activación individual, carga interna, fatiga, recuperación, calorías ni riesgo de lesión. La revisión profesional de anatomía/clasificación y la validación adicional de accesibilidad manual/rendimiento físico siguen pendientes. El almacenamiento continúa local, sin cuentas ni sincronización. El rango temporal se conserva durante la visita, no tras recargar. El equipo elegido filtra alternativas, no reconstruye el equipamiento de sesiones históricas.

GitHub Actions de la etapa publicada conserva una advertencia de runtime de las acciones v4; no impidió la validación. Su actualización se mantiene como tarea separada. La etapa se publicó con autorización posterior; la evidencia figura al inicio de este documento.
