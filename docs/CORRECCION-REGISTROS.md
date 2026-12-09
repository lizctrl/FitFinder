# Corrección de registros del historial

En Mi espacio, cada fila del historial tiene una acción Corregir. Abre un formulario con el ejercicio, la fecha y la sesión, y permite cambiar series, repeticiones y carga. Guardar corrige ese ejercicio dentro de la sesión existente: conserva su identificador, fecha, duración, nombre y los demás ejercicios, sin crear otra sesión.

Cancelar descarta los valores editados y devuelve el foco al botón de la fila. Los campos aceptan de 1 a 50 series, de 1 a 100 repeticiones y una carga de 0 a 1000 kg, incluidos decimales. El modelo vuelve a validar toda la sesión antes de guardar. Una entrada inválida no cambia el registro.

Después de guardar aparece Deshacer última corrección, identificada con el ejercicio y la fecha para tecnologías de asistencia. Permite restaurar los valores anteriores de la última corrección durante esta visita. Una corrección nueva sustituye ese punto de recuperación. Recargar la página conserva los valores guardados, pero termina la posibilidad de deshacer. No se eliminan sesiones.

## Persistencia y accesibilidad

Se mantiene `fitfinder.training.v1` y el formato de exportación existente. La exportación toma los valores corregidos. La importación conserva su criterio anterior: añade sesiones nuevas y no sobrescribe sesiones con identificadores que ya existen. No es una sincronización entre dispositivos.

Si el navegador bloquea el almacenamiento, los valores se actualizan en memoria y se muestra el aviso de que podrían perderse al recargar. Los datos ilegibles continúan protegidos frente a modificaciones.

El formulario tiene nombre accesible, etiquetas visibles y contexto de ejercicio, fecha y sesión. Abrirlo enfoca Series registradas. Guardar, deshacer y comunicar un error enfoca el mensaje local; cancelar devuelve el foco a la fila. Cambiar de ejercicio o página cierra la edición sin guardar. No se usó VoiceOver ni se reabrieron las pruebas físicas omitidas.

## Validación y estado

Pruebas de valores válidos e inválidos, identificadores inexistentes, conservación de otros ejercicios y metadatos, recarga y fallo de persistencia. El nuevo recorrido en Chromium y WebKit cubre cancelación con retorno de foco, validación, guardado decimal, deshacer, segundo guardado, recarga y ausencia de desbordamiento de página en móvil emulado. Se revisaron también los recorridos previos del historial y capturas del editor en escritorio y móvil emulado.

Validación final: 70 pruebas de lógica y recursos, 24 recorridos E2E, seis cargas de laboratorio, compilación y presupuestos de recursos aprobados. Estado: publicado en el commit `0b2bf72`. La [validación remota #17](https://github.com/lizctrl/FitFinder/actions/runs/48404283443) pasó, con job validate en 2 minutos y 2 segundos. Vercel confirmó el mismo commit listo en producción; se revisó Mi espacio público sin crear sesiones de prueba allí. FitFinder Progress se desarrolla en una etapa local posterior.
