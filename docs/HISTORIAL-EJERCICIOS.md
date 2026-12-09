# Historial por ejercicio

Mi espacio muestra ahora los registros de cada ejercicio en una tabla con fecha, nombre de sesión, series, repeticiones y carga en kg. El selector incluye únicamente ejercicios con sesiones realizadas. La vista anterior de primer y último registro se sustituye por este detalle, para conservar el contexto de cada prescripción.

Los registros aparecen por fecha, del más reciente al más antiguo. Se muestran diez por página y los botones permiten consultar todos los anteriores. Si hay varias sesiones del mismo día, se ordenan de forma estable por nombre e identificador; no se conoce su hora ni se atribuye una secuencia temporal entre ellas.

La selección se conserva durante los refrescos de Mi espacio mientras exista ese ejercicio. Al cambiar de ejercicio se vuelve a la primera página. Al recargar el navegador, los registros siguen disponibles y el selector comienza por el primer ejercicio en orden alfabético.

## Datos y alcance

Se utilizan las sesiones existentes de `fitfinder.training.v1`, sin crear un almacenamiento adicional ni cambiar respaldos. Las importaciones válidas aparecen en el historial. Se conservan valores como cero kg y cargas decimales, junto con las series y repeticiones realmente registradas. La vista no modifica las sesiones.

El historial describe valores guardados. No estima fuerza, peso corporal, esfuerzo o cumplimiento de la agenda y no prescribe aumentos de carga. La progresión automática basada en múltiples sesiones sigue siendo una función futura.

## Accesibilidad y validación

Tabla con título, encabezados de columna y fecha como encabezado de fila. En móvil, el desplazamiento horizontal queda contenido en una región con nombre y foco de teclado. La página no adquiere desbordamiento horizontal. El resumen anuncia el ejercicio y el número de registros. Si un botón de paginación queda desactivado al llegar al límite, el foco pasa al título de la tabla.

Se comprobaron orden, aislamiento de los datos originales, filtrado, registros vacíos, cero kg y decimales. El recorrido E2E importa doce sesiones sintéticas, filtra ejercicios, navega las dos páginas, comprueba foco y valores y recarga, en Chromium y WebKit. Se revisaron capturas de escritorio y móvil emulado. No se usó VoiceOver ni se reabrieron las pruebas físicas omitidas.

Validación final: 68 pruebas de lógica y recursos, 22 recorridos E2E, seis cargas de laboratorio, compilación y presupuestos de recursos aprobados.

Estado: publicado en el commit `4f4c4e8`. La [validación remota #16](https://github.com/lizctrl/FitFinder/actions/runs/48402579060) pasó en 1 minuto y 41 segundos; Vercel confirmó la versión lista y se comprobó el estado vacío del historial en producción sin crear sesiones de prueba allí. La corrección de registros se añade en una etapa local posterior.
