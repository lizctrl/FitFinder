# FitFinder · Rediseño de experiencia

Entrega local del 9 de diciembre de 2026.

## Dirección y diagnóstico

El punto de partida tenía un catálogo y constructor funcionales, con una identidad negro/oliva/lima. La jerarquía competía entre etiquetas, descripciones, controles y formularios. La misma superficie y el mismo tamaño de título se repetían en muchas secciones. El asistente se intercalaba con otras vistas y no tenía destino propio en navegación.

Se adoptó una dirección deportiva editorial con grafito, lima, fotografía sustituida por la colección original disponible de ilustraciones anatómicas y acciones concretas. Las ilustraciones conservan sus proporciones y posiciones completas sobre superficie clara. El rediseño prioriza explorar, reconocer el movimiento y elegir su destino.

El [benchmark de las siete referencias oficiales](BENCHMARK.md) documenta las fuentes y la adaptación de patrones. Se consultaron páginas públicas y capturas oficiales, sin instalar aplicaciones ni recorrer cuentas autenticadas.

## Sistema implementado

Los tokens se centralizan en src/styles/tokens.css y la presentación en src/styles/premium.css. La hoja anterior conserva la base de compatibilidad. Una futura consolidación puede retirar reglas históricas tras ampliar la cobertura visual automatizada.

| Elemento | Decisión |
| --- | --- |
| Fondo | Grafito #0C0E12 |
| Superficies | #161A20 y #1D222B |
| Acento | Lima #BDFB45 para selección y acciones principales |
| Texto | #F5F7FA y secundario #A5ADBB |
| Advertencias | #FF8E87 para conservar legibilidad sobre superficies oscuras |
| Controles | Borde #657084, independiente del separador estructural más sutil |
| Tipografía | Manrope en titulares y DM Sans en contenido, conservando las fuentes existentes con alternativas del sistema |
| Espaciado | Escala central de 4, 8, 12, 16, 20, 24, 32, 40 y 48 px |
| Radios | 6, 10 y 14 px |
| Interacción | Foco visible, selección mediante marca y estado accesible, controles principales de 44 px |
| Movimiento | Transiciones de 150 y 220 ms, desactivadas con prefers-reduced-motion |

Los breakpoints se documentan como tokens y se expresan como media queries, porque las variables CSS no se sustituyen en las condiciones de medios. Las superficies son neutras y los efectos se reservan para interacción.

## Pantallas y componentes

- Navegación lateral en escritorio y barra inferior en pantallas de hasta 900 px. Explorar, Mis rutinas, Asistente, Favoritos y Mi espacio llevan a funciones existentes.
- Portada editorial con ilustración original, acceso al ejercicio destacado y entrada a exploración y asistente.
- Buscador destacado, filtros adicionales plegables, categorías musculares visuales y selección de varios grupos. La selección combina los grupos como alternativas y mantiene los filtros de equipo y dificultad.
- Cuadrícula y lista compacta con cambio accesible de presentación.
- Tarjetas con imagen completa, nombre, contexto breve, favorito y dos acciones diferenciadas.
- Detalle con imagen protagonista, metadatos e instrucciones reales, favorito secundario y acción de añadir en la cabecera persistente.
- Constructor con biblioteca lateral, miniaturas, controles de prescripción agrupados, edición de nombre secundaria y sección sin grupo plegable cuando está vacía.
- Asistente con destino propio, consultas rápidas funcionales, pasos de selección y organización, tarjetas con miniatura y contador anunciado de selección.
- Mi espacio con jerarquía de seguimiento, cifras de actividad real, agenda y secciones con título y contexto.
- Respaldos, formularios de perfil, propuestas, registro y confirmaciones adoptan los mismos tokens y controles.

No se añadieron pantallas vacías, llamadas a proveedores de IA, pagos ni servicios de backend durante esta fase. Las funciones de IA ya presentes conservan sus contratos.

## Correcciones funcionales encontradas

1. El formulario de añadir a rutina seleccionaba por error el contenedor del grupo al intentar ocultar el nombre de una rutina nueva. Ahora utiliza un selector específico.
2. Las filas de ejercicios de un grupo se renderizaban sin pasar el grupo a sus handlers. La edición y el orden buscaban entonces el ejercicio en la sección sin grupo. El contexto se pasa explícitamente y el argumento es obligatorio en TypeScript.
3. El foco vuelve al botón Añadir original cuando ese fue el disparador del detalle.
4. El acceso al asistente abre su vista y su buscador, con estado activo en navegación.
5. El icono de cuadrícula usa un nombre registrado por Lucide.
6. El movimiento destacado tiene una acción real en lugar de una flecha decorativa con apariencia de enlace.

Los datos de rutinas, favoritos, perfil y sesiones se conservan bajo sus claves actuales. La vista de lista y los filtros de exploración son estado de presentación durante la visita.

## Validación

Pasaron 57 pruebas automatizadas. La nueva cobertura incluye la combinación de varios grupos con filtros de equipo y los pares de contraste de los tokens. La compilación TypeScript y Vite de producción pasó, al igual que git diff --check.

Los pares de texto principales superan 4,5 a 1. El texto secundario sobre superficie mide aproximadamente 7,73 a 1. Los bordes interactivos sobre campo y superficie superan 3 a 1. Estas comprobaciones de tokens no certifican por sí solas WCAG 2.2 AA en toda la aplicación.

Se comprobaron en el navegador integrado las siguientes anchuras.

| Anchura | Explorar | Rutinas | Asistente | Mi espacio |
| --- | --- | --- | --- | --- |
| 360 px | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |
| 390 px | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |
| 430 px | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |
| 768 px | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |
| 1024 px | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |
| 1440 px | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento | Sin desbordamiento |

Las mediciones están guardadas en responsive-results.json. Se inspeccionaron las capturas de escritorio y móvil, incluidas el detalle, asistente y constructor. La comprobación de anchura y de imágenes no sustituye una revisión manual de cada estado del formulario.

El recorrido funcional verificó selección de Piernas y Core simultáneos, lista y cuadrícula, favorito, añadir un ejercicio a un grupo desde la tarjeta, crear una rutina nueva desde el detalle, consulta rápida del asistente y previsualización de resultados. En el constructor se arrastró Zancadas a un grupo, se movió su posición, se guardaron diez repeticiones y se comprobó el valor tras recargar. En móvil se añadió otro ejercicio seleccionándolo y pulsando Añadir.

La navegación del detalle se comprobó con Shift+Tab y Escape, verificando el retorno de foco. No aparecieron errores de consola en los flujos inspeccionados. Las pruebas funcionales usaron datos de prueba en el origen local 127.0.0.1:5185, separado de los datos del usuario en otros puertos y del sitio publicado.

La compilación produce aproximadamente 82 KB de CSS, 15,5 KB gzip, y 115 KB de JavaScript inicial, 34,8 KB gzip. El PDF sigue en un bloque separado de carga bajo demanda. No se midieron Core Web Vitals ni se realizaron pruebas de rendimiento en dispositivos físicos.

## Capturas reales

Las capturas iniciales se tomaron antes de importar el nuevo sistema visual. Las capturas finales muestran datos de prueba introducidos durante el recorrido.

| Vista | Antes | Después |
| --- | --- | --- |
| Explorar | [Estado inicial](before-explore.jpg) | [Catálogo rediseñado](after-explore.jpg) |
| Móvil | [Estado inicial](before-mobile.jpg) | [Portada móvil](after-mobile.jpg) |
| Detalle | [Estado inicial](before-detail.jpg) | [Detalle de escritorio](after-detail.jpg) |
| Mi espacio | [Estado inicial](before-home.jpg) | [Seguimiento rediseñado](after-home.jpg) |
| Asistente | [Estado inicial](before-assistant.jpg) | [Asistente rediseñado](after-assistant.jpg) |
| Rutinas | [Estado inicial](before-routines.jpg) | [Constructor rediseñado](after-routines.jpg) |

También se incluyen [lista compacta](after-list.jpg), [detalle móvil](after-detail-mobile.jpg), [constructor móvil](after-routines-mobile.jpg), [asistente móvil](after-assistant-mobile.jpg) y las capturas de exploración de las seis anchuras.

![Portada final de escritorio](after-start.jpg)

![Portada final de móvil](after-mobile.jpg)

## Archivos principales

- src/main.ts compone navegación, portada y estados de presentación.
- src/styles/tokens.css y premium.css implementan tokens, componentes y responsive.
- src/components/filters.ts y src/filter-exercises.ts incorporan categorías visuales y selección múltiple.
- src/types/exercise.ts amplía el contrato de filtros sin modificar los campos anteriores.
- exercise-card.ts, exercise-detail.ts y add-to-routine.ts mejoran las acciones y el recorrido de añadido.
- routines-view.ts incorpora miniaturas, jerarquía y las correcciones de contexto de grupos.
- assistant-panel.ts y training-hub.ts adoptan la nueva presentación.
- tests/catalog.test.mjs y design-system.test.mjs añaden regresiones de selección y contraste.
- docs/redesign conserva benchmark, evidencia inicial, capturas finales y resultados.

## Limitaciones y prioridades

Quedan pendientes una auditoría completa WCAG 2.2 AA, pruebas con lector de pantalla real, dispositivos físicos y E2E reproducibles en CI. La inspección del árbol de accesibilidad no se presenta como prueba con lector de pantalla.

No existe en el proyecto un recurso anatómico frontal/posterior validado por región. Se utiliza una alternativa de categorías visuales etiquetadas, con las ilustraciones originales. No se generaron nuevos datos anatómicos ni se reutilizaron fotografías de las aplicaciones de referencia.

La colección actual es rasterizada y sigue siendo el mayor conjunto de recursos del proyecto. Las miniaturas tienen carga diferida y las imágenes conservan proporciones. Optimizar formatos y variantes responsive de toda la colección requiere una etapa específica de recursos.

El rediseño se validó localmente con Node 25.8.1. El proyecto declara Node 22 y mantiene esa versión en CI. La verificación remota y la publicación requieren su propio paso de validación.

El generador, las sesiones y la pasarela mantienen las limitaciones documentadas en la etapa anterior. El rediseño no incorpora nuevas capacidades de entrenamiento o adaptaciones médicas.


## Continuación del mapa y accesibilidad

La siguiente entrega incorpora el mapa esquemático interactivo frontal y posterior y corrige navegación de salto y encabezados nativos. La suite pasa a 58 pruebas. Consulta [el informe de esta continuación](MAPA-ACCESIBILIDAD.md). Las limitaciones anteriores sobre ausencia de mapa describen el estado al cerrar la primera entrega visual.
