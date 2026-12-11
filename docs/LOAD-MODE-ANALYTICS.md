# MR3.8 — Cargas y récords por modalidad

11 de diciembre de 2026 · local, sin publicar · base `5ba33fe`.

## Experiencia

Mi espacio → Progress → **Modalidad de carga y récords** ofrece cuatro vistas: sin lado especificado, por cada lado (ambos iguales), solo izquierdo y solo derecho. Se aplica a la evolución diaria de carga, máximas del ejercicio, curva de marcas y últimas seis marcas de todos los ejercicios. El ejercicio y los períodos 7/30/90 días/todo siguen disponibles.

Los totales de sesiones, frecuencia, series, repeticiones, volumen y distribución siguen describiendo toda la actividad del período. La interfaz distingue ese alcance del filtro de cargas. Cambiar modalidad no altera un registro ni asigna lado a datos anteriores. Al cambiar modalidad se reinician las páginas de carga/marcas y la selección de punto; al cambiar período se conserva la modalidad elegida. El selector dura en esta visita: recargar vuelve a «sin lado especificado», sin guardar una nueva preferencia.

Las etiquetas de cada panel y de las marcas identifican el modo. Hay tabla de datos, gráfico interactivo, control de puntos y estados vacíos reales. El selector conserva foco por teclado también con historial vacío. Live remite los registros por lado a Progress para consultar sus marcas; no duplica el cálculo de PR en el resumen de sesión.

## Contrato de cálculo

Solo series efectivas de repeticiones, con la modalidad exactamente seleccionada. Los calentamientos y las series temporales no crean puntos ni récords de carga. Un ejercicio con varias modalidades en una sesión aporta a cada vista únicamente sus series compatibles.

- Sin lado especificado: series sin `repSide` y agregados anteriores, con el comportamiento previo.
- Cada lado: únicamente `repSide: 'each'`. Una carga de 10 kg sigue siendo 10 kg, no 20 kg; las repeticiones del contexto se expresan por lado.
- Izquierdo/derecho: únicamente el valor declarado para ese lado. Ningún dato de otro modo se usa como sustituto.
- Punto diario: máxima carga efectiva de los registros compatibles de esa fecha. No se inventa orden horario entre sesiones de un mismo día.
- Marca: nueva máxima positiva por ejercicio y modalidad, estrictamente superior a su máximo histórico anterior. Una bajada, empate o 0 kg no crea una nueva marca; 0 kg sí puede verse como punto registrado.
- Base anterior al período: usa todo el historial previo de esa misma modalidad. Cambiar a 7/30/90 días no convierte una máxima antigua en una marca nueva.
- Corrección, cambio explícito de modalidad y deshacer recalculan desde las sesiones actuales, sin caché de métricas guardada.

Ejemplo de prueba: un mismo ejercicio tiene máximas de 45 kg sin lado, 10 kg por cada lado, 8 kg izquierda y 6 kg derecha. Cada vista mantiene sus puntos, marcas y base propios. Un calentamiento derecho de 200 kg queda excluido de esas marcas. Los valores de prueba no se incluyen en la aplicación ni en datos personales; se usan solo en contextos QA aislados.

## Conservación y compatibilidad

No añade campos persistidos, claves, versiones, migraciones ni cambios en archivos de respaldo. Reutiliza `repSide` de MR3.7. `itemBestWorkSet` mantiene su comportamiento anterior si no se le pide una modalidad; otros consumidores no pasan a mezclar lados por esta ampliación. El análisis recibe una modalidad opcional, validada, y la devuelve en su resultado para identificar el alcance.

Los registros agregados anteriores participan solo en «sin lado especificado». No se infiere lado del ejercicio, notas, peso o repetición. Ver un estado vacío en «izquierdo» con historia antigua no significa que esa actividad se haya borrado. Seleccionar modalidades no escribe en almacenamiento; corrección/deshacer sigue bajo el escritor exclusivo y sus snapshots.

## Alcance y pendientes

Son máximas de carga registrada, no récords de fuerza estimada, 1RM, volumen o duración. No se compara automáticamente izquierda contra derecha ni se diagnostica asimetría. Entre distintas cantidades de repeticiones, la máxima carga sigue siendo una descripción de carga, no una medida equivalente de rendimiento. Los totales de actividad conservan las reglas de MR3.7.

MR3 sigue abierto por revisión profesional del contenido/convenciones y validación observada con usuarios. Sin VoiceOver ni repetición de pruebas físicas omitidas. Sin cuentas, servicios, costos, proveedor de IA real o publicación.

[Validación y capturas](load-modes/VALIDATION.md).
