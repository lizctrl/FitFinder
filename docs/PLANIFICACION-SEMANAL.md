# Agenda conectada con Mi espacio

«Tu siguiente paso» consulta ahora la fecha local del navegador. Los grupos con fecha solo aparecen en ese día. La distribución semanal muestra las fechas reales de lunes a domingo de la semana actual: un entrenamiento del miércoles pasado o del siguiente ya no se presenta como si correspondiera al miércoles de esta semana.

Los grupos sin fecha mantienen el comportamiento semanal previo, con la indicación «sin fecha, plan semanal». Las plantillas y los grupos vacíos no aparecen en esa planificación. Las rutinas sin grupos siguen disponibles para registrar un entrenamiento realizado, aunque no tienen una fecha planificada.

En Registrar entrenamiento realizado, las opciones de grupos fechados incluyen su fecha. Al elegir uno, se muestra una indicación para revisar la fecha real. Elegir un plan no cambia automáticamente la fecha del registro ni crea una sesión realizada. La fecha máxima del registro se actualiza al refrescar Mi espacio.

## Implementación y validación

`weeklySchedule` calcula la semana con fechas civiles UTC a partir del día local recibido. No modifica las rutinas ni crea otra copia persistida de la agenda. Conserva los cambios de mes y año y el 29 de febrero en años bisiestos.

Las pruebas comprueban la semana de referencia, la exclusión de citas pasadas y futuras, grupos semanales, plantillas, grupos vacíos, cambio de año y año bisiesto. El nuevo recorrido de navegador fija un día de prueba y crea grupos desde la interfaz; verifica el panel de hoy, la semana, fechas en el selector, aviso de planificación, conservación de la fecha real y recarga. Se revisaron capturas en escritorio y móvil emulado.

No se vincula automáticamente una sesión realizada con un grupo de la agenda, ni se infiere progreso o cumplimiento. Esta etapa no cambia el almacenamiento ni el formato de respaldos. VoiceOver y las pruebas físicas omitidas permanecen fuera del alcance acordado.

Validación final: 66 pruebas de lógica y recursos, 20 recorridos E2E, seis cargas de laboratorio, compilación y presupuestos de recursos aprobados. Estado: publicado en el commit `b94493f`. La [validación remota #15](https://github.com/lizctrl/FitFinder/actions/runs/48401428028) pasó en 2 minutos y 12 segundos. Vercel confirmó la versión lista en producción, y se verificaron las fechas de la semana en el sitio público sin introducir datos de prueba allí.
