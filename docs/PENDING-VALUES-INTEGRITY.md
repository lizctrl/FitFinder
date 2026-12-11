# MR3.14 · Últimos valores compatibles y copia íntegra

11 de diciembre de 2026 · base local `c0977da` · sin publicar.

## Problema comprobado en el código

La selección de referencias se limitaba a tres sesiones antes de filtrar segundos/repeticiones y modalidad por lado. Si las tres recientes eran incompatibles, podía decir que no había referencias aunque existiera una anterior válida. Esto afectaba tanto al registro manual como a Live.

Además, Live mostraba el número de series junto al valor de la última serie efectiva como un producto, lo que podía dar a entender que todas tuvieron esos valores. La acción de copia actualizaba cada pendiente por separado, incrementando revisiones y persistiendo varias veces. No se ha demostrado pérdida de datos personales: se corrige el riesgo y la ambigüedad detectados.

## Comportamiento resultante

- Buscar las tres referencias **compatibles más recientes**, conservando el orden por fecha civil y excluyendo el mismo día (sin inventar orden horario).
- Si la referencia tiene desglose, explicar que muestra los valores de la **última serie efectiva**, no los de todas sus series.
- Explicar antes de copiar que sus repeticiones o segundos y carga se aplican a todas las pendientes, sin convertirlo en recomendación de carga.
- Aplicar todos los valores mediante una mutación validada, una revisión y un guardado del documento Live. No se copian el número de series, esfuerzo, notas, tipo, flags de completado, descansos ni unidades de presentación.
- Conservar las completadas y los metadatos de las pendientes. Mantener segundos separados de repeticiones y cada modalidad lateral separada.
- Rechazar la copia sin pendientes, con valores inválidos, modalidad incompatible, conflicto o cronómetro del mismo ejercicio sin aplicar. El botón se desactiva si no quedan pendientes o hay ese cronómetro.
- En pantallas de hasta 600 px de ancho o de alto, el descanso deja de estar fijo para no tapar referencias y campos. En escritorio amplio conserva su comportamiento anterior.

## Conservación y límites

No cambia ningún esquema, ID de ejercicio, rutina, historial, respaldo o regla de cálculo. No hay migración ni asignación automática de modalidades a datos antiguos. La nueva búsqueda puede mostrar una referencia histórica que antes quedaba fuera del corte; consultarla no reescribe su registro.

Una operación local sobre el documento Live no equivale a transacción entre todos los stores ni a sincronización Cloud. Si falla la escritura por cuota, se mantiene la copia completa en memoria y el disco anterior sin copia parcial, con el aviso de respaldo existente; cerrar sin respaldar sigue siendo un riesgo conocido. Las guardas de edición y revisiones existentes siguen vigentes.

Si una sesión detallada combina modalidades en sus series efectivas, continúa excluida como referencia única ambigua. Se puede consultar o repetir desde el historial; no se infiere un patrón nuevo ni se altera esa sesión. La referencia manual conserva su acción explícita de deshacer copia; no se añade un deshacer nuevo a Live.

## Validación y siguientes gates

[Resultados y capturas reales](pending-values/VALIDATION.md). Las pruebas guiadas con la usuaria quedan **pendientes de continuar por su decisión**: no se retoman ni se contabilizan como recorrido sin ayuda o beta aprobada. Esta etapa utiliza otro origen local aislado y datos sintéticos creados para QA; no se accedió al origen de la prueba guiada ni al sitio publicado.

La revisión profesional del contenido, la observación consentida completa y los pendientes físicos de accesibilidad siguen abiertos. No se activan servicios de IA ni se agregan dependencias, cobros o publicaciones.
