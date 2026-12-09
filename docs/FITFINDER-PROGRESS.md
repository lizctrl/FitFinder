# FitFinder Progress — Progreso y Analítica Visual

Estado: publicado y verificado el 9 de diciembre de 2026 en `b7b857e`. [GitHub Actions #18](https://github.com/lizctrl/FitFinder/actions/runs/48423232673) aprobado (validate: 2 min 22 s). [Vercel](https://vercel.com/virtual-buddy/fit-finder/J9NdBfjD7Yo9pGGuwgN2N8dvt8qb) Ready y Current en producción, dominio principal comprobado. El despliegue quedó inicialmente Staged y se promovió explícitamente al dominio autorizado. Se verificaron Mi espacio, Progress vacío y los filtros 7/30 días sin importar datos en producción. CI conserva una advertencia de deprecación del runtime de las acciones v4; no impidió la validación. La etapa anterior, corrección de registros con cancelación y deshacer, está publicada en `0b2bf72`: [GitHub Actions #17](https://github.com/lizctrl/FitFinder/actions/runs/48404283443) aprobado (job validate: 2 min 2 s) y Vercel Production Ready para el mismo commit. Se comprobó Mi espacio público sin cargar sesiones de prueba allí.

## Revisión del estado y alcance

Se reutilizan Mi espacio, agenda mensual, distribución semanal, sesiones realizadas, historial paginado y corrección/deshacer. Progress es una sección de Mi espacio que consulta esas mismas sesiones; no añade otro registro de entrenamientos, otro historial editable, una cuenta o una copia persistida de los datos.

La agenda contiene intenciones de entrenamiento. Solo las sesiones registradas como realizadas alimentan las estadísticas. El usuario conserva la edición existente mediante «Ver historial y corregir», que selecciona el ejercicio y lleva el foco al historial. Los accesos a la semana y al registro evitan recorrer todos los gráficos para usar esas funciones.

## Benchmark y dirección visual

La [investigación visual](PROGRESS-BENCHMARK.md) documenta fuentes oficiales e inspección de interfaces de Hevy, Strong, Fitbod, Apple Fitness, Nike Training Club y referencias históricas de Gymshark Training. No se copiaron sus activos ni componentes. La disponibilidad actual de Gymshark quedó limitada: su página consultada no está disponible y el artículo oficial redirige.

Se adoptan la jerarquía editorial deportiva, un período compartido, pocas cifras dominantes, tarjetas oscuras, acento lima y detalle progresivo. Se mantienen los tokens, las fuentes, Lucide y las ilustraciones de FitFinder. El nuevo CSS ajusta también tipografía, contraste de campos, radios y estados de las superficies existentes. Se revisaron en el navegador integrado catálogo, Rutinas y Mi espacio, sin reconstruir sus flujos.

## Funcionalidades

- Períodos de 7, 30 y 90 días inclusivos hasta la fecha local del navegador, y todo el historial.
- Entrenamientos realizados, días activos, minutos, series, repeticiones acumuladas y volumen con carga.
- Evolución de la máxima carga introducida por ejercicio y día, con punto seleccionable por teclado, toque o clic.
- Volumen por semanas naturales con valores exactos, selección de semana y navegación por ventanas de doce semanas. Los extremos del período pueden ser semanas parciales.
- Comparación con el período inmediatamente anterior de igual duración: entrenamientos, series o volumen; cifras, diferencia y porcentaje cuando existe una base distinta de cero.
- Distribución de series entre los siete grupos principales del catálogo, con botones, porcentajes y tabla.
- Calendario de actividad con intensidad por sesiones, navegación de 84 días, selector de fecha y acceso a todo el intervalo seleccionado, incluidos años anteriores.
- Frecuencia mensual consultable, promedio semanal del período, racha actual y mayor racha del período.
- Evolución de nuevas máximas cargas positivas y seis marcas recientes de todos los ejercicios. Cargas y marcas se paginan en ventanas de veinte puntos.
- Cinco ejercicios más registrados, con acceso al gráfico correspondiente.
- Estados vacíos honestos: ceros de datos guardados y ninguna línea ficticia.

Cambiar un período actualiza conjuntamente las tarjetas y los gráficos. Corregir o deshacer un registro recalcula las métricas desde las sesiones actuales; no se guardan acumuladores que puedan quedar desactualizados.

## Definiciones de cálculo

| Métrica | Definición y límite |
| --- | --- |
| Entrenamientos | Número de sesiones válidas realizadas dentro del período. Dos sesiones en un día cuentan como dos entrenamientos. |
| Días activos | Fechas civiles distintas con al menos una sesión; no se deducen de la agenda. |
| Series | Suma de series registradas por ejercicio. |
| Repeticiones | Suma de series × repeticiones introducidas. El modelo no dispone de una unidad separada para duración isométrica. |
| Volumen con carga | Suma de series × repeticiones × carga introducida, en kg·rep. Es un indicador de carga registrada, no trabajo biomecánico ni gasto energético. |
| Cero kg | Conserva las series y repeticiones. Aporta cero al volumen externo; no estima peso corporal ni resistencia de bandas. |
| Evolución de carga | Máximo valor introducido por día para el ejercicio; los puntos usan las fechas reales. No infiere el orden de sesiones del mismo día. |
| Marca personal | Nuevo máximo de carga positiva frente a todo el historial anterior del ejercicio, conservando series/repeticiones del registro. Un empate no crea otra marca. El primer registro del filtro no se convierte automáticamente en récord. |
| Reparto muscular | Cada serie se asigna una vez al grupo principal del catálogo. Los músculos secundarios no se duplican. No estima activación, crecimiento o recuperación. |
| Comparación | Ventanas consecutivas de igual duración y sin solapamiento. Si la base anterior es cero, el porcentaje no se calcula. Todo el historial no tiene una comparación anterior equivalente. |
| Rachas | Días consecutivos con registros dentro del período. La actual puede terminar hoy o ayer; no representa un hábito completo fuera del intervalo. |

Los cálculos usan fechas civiles UTC a partir del día local de referencia para evitar desplazamientos por zona horaria. Los datos inválidos, desconocidos, duplicados o futuros se excluyen y se contabilizan en metadatos; el aviso se refiere a todo el historial recibido. La analítica no modifica esos datos. Los avisos de almacenamiento existentes se muestran también junto a Progress.

## Accesibilidad y rendimiento

Los gráficos SVG son decorativos para tecnologías de asistencia: sus datos y acciones están disponibles mediante controles nativos, mensajes y tablas semánticas. Los filtros usan `aria-pressed`; los sliders exponen fecha, valor y unidad; el calendario mantiene una sola celda en el orden de Tab y admite flechas, Inicio/Fin y selector de fecha. Las leyendas y etiquetas acompañan al color.

Se conservan el foco y el punto elegido al adaptar los gráficos entre móvil y escritorio. La paginación enfoca el título del gráfico al alcanzar un límite. El acceso desde la clasificación desplaza la vista al selector enfocado. Los detalles tabulares y el calendario tienen desplazamiento contenido, sin desbordar la página a 320 px. Se respetan movimiento reducido y colores forzados; no se activó VoiceOver ni se reabrieron las pruebas físicas omitidas.

No se añadió una biblioteca de gráficos ni una dependencia. Progress se descarga solo al entrar en Mi espacio. Los datos del calendario permanecen dispersos en los cálculos; la vista crea como máximo 84 casillas y los gráficos de carga y marcas, veinte puntos cada uno. El motor ofrece además una muestra de calendario acotada a 365 días, pero la interfaz navega todo el intervalo usando los agregados dispersos.

Las tablas de datos se construyen al abrir su detalle. Los refrescos consecutivos de una misma edición se agrupan en una microtarea. Se verificó el caso de 1000 sesiones, incluidas sus fechas más antiguas, sin crear miles de puntos o filas en el centro.

## Validación

- 79 pruebas de lógica y recursos, incluidas nueve de analítica: límites inclusivos de períodos, comparaciones, carga cero/decimal, volumen, músculos, récords anteriores al filtro, empates, corrección/deshacer, entradas incompletas, duplicados, fechas futuras, años bisiestos y fechas extremas.
- Fechas verificadas en UTC, America/Los_Angeles, America/Costa_Rica y Pacific/Apia, incluidos cambios de horario estacional.
- 38 recorridos E2E en Chromium de escritorio y WebKit móvil emulado: se mantienen todos los anteriores y se añaden filtros, gráficos, tablas, calendario, recálculo, foco, 320 px, colores forzados, movimiento reducido, reflow y 1000 sesiones.
- Compilación y presupuestos de recursos. Medición de carga inicial en seis ejecuciones; el catálogo no solicita el chunk de Progress ni el PDF.
- Revisión visual en el navegador integrado y capturas reales de la compilación en escritorio y móvil.

No equivale a una certificación WCAG, a pruebas con lector de pantalla manual o a Core Web Vitals de campo. Los resultados de emulación no sustituyen un iPhone físico.

## Cierre de validación

Revisión final del 9 de diciembre de 2026: **79/79 pruebas de lógica y recursos, 38/38 recorridos E2E y 6/6 cargas de laboratorio aprobados**, sin reintentos. La última suite de navegador completó en 21,5 segundos. Compilación TypeScript/Vite y `git diff --check` correctos.

| Recurso de la compilación final | Gzip | Presupuesto |
| --- | ---: | ---: |
| JavaScript inicial | 42.009 bytes | 50.000 bytes |
| CSS inicial | 19.396 bytes | 22.000 bytes |
| Progress bajo demanda | 9.656 bytes | 160.000 bytes por chunk |

La carga inicial observada fue de 481.358 bytes locales sin compresión HTTP en escritorio y 920.446 bytes en móvil emulado, ambas por debajo del límite de 1.000.000. Progress y PDF no se solicitaron en el recorrido inicial del catálogo. Estas mediciones son de laboratorio con fuentes externas bloqueadas, no una predicción de una conexión real.

El [resumen verificable en JSON](progress/validation-summary.json) conserva las seis muestras, el entorno y los tamaños finales. Este JSON conserva la fotografía de validación local anterior a la publicación; la evidencia de publicación de Progress figura al inicio de este documento.

## Capturas reales

Las imágenes contienen **36 sesiones sintéticas de QA**, importadas en un origen/contexto local aislado. Son capturas de la app renderizada, no mockups ni estadísticas personales; el producto no carga datos de ejemplo automáticamente. El período de la captura es 30 días, que contiene quince de esas sesiones. La fuente externa se bloquea en la suite para usar la alternativa de sistema.

![Progress en escritorio](progress/progress-desktop.png)
![Gráficos en escritorio](progress/charts-desktop.png)
![Progress en móvil emulado](progress/progress-mobile.png)
![Calendario en escritorio](progress/activity-desktop.png)
![Calendario en móvil emulado](progress/activity-mobile.png)

Para regenerarlas: `npm run build` y `FITFINDER_CAPTURE=1 npx playwright test e2e/progress-quality.spec.ts --grep 'revisión visual'`.

## Archivos principales

| Archivo | Responsabilidad |
| --- | --- |
| `src/assistant/progress-analytics.ts` | Cálculos puros, períodos y calidad de datos. |
| `src/components/progress-center.ts` | Interacción, gráficos SVG/HTML y alternativas semánticas. |
| `src/components/training-hub.ts` | Integración con Mi espacio, carga bajo demanda y reutilización del historial. |
| `src/styles/progress.css` | Diseño responsive, estados, contraste, movimiento reducido y pulido compartido. |
| `src/main.ts` | Importación de estilos. |
| `tests/progress-analytics.test.mjs` | Pruebas numéricas y de fechas. |
| `e2e/progress.spec.ts` | Filtros, datos, gráficos, recálculo y persistencia. |
| `e2e/progress-quality.spec.ts` | Accesibilidad, rendimiento con 1000 sesiones y capturas. |
| `performance/load.spec.ts` | Ausencia de Progress en la descarga inicial del catálogo. |

Se coordinaron investigación visual/UX, diseño/accesibilidad y analítica/pruebas mediante agentes especializados; la integración frontend, publicación y validación final permanecieron bajo coordinación del agente principal.

## Límites y siguiente publicación

No hay calorías, sensores, fuerza estimada, 1RM, recuperación muscular, objetivos inventados, recomendación automática de carga ni sincronización entre dispositivos. La métrica de récords se limita a carga positiva introducida; los ejercicios a cero kg siguen visibles en actividad, series, repeticiones e historial. Los filtros son estado de la vista y vuelven a 30 días al recargar; las sesiones continúan persistidas mediante el mecanismo existente.

Pendientes: mediciones de campo en dispositivos reales dentro del alcance acordado y auditoría manual de accesibilidad adicional sin VoiceOver. La revisión profesional del catálogo y las funciones de cuentas/IA pública conservan su roadmap independiente.
