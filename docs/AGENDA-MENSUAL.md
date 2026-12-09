# Agenda mensual de rutinas

En Rutinas, cada grupo puede tener una fecha opcional. Por ejemplo, dentro de «Noviembre» puedes crear «Glúteos» con fecha 2 de noviembre de 2026: el día se selecciona automáticamente como lunes. La agenda reúne los grupos fechados de todas las rutinas para el mes elegido. Pulsar una entrada lleva el foco al grupo original para editar sus ejercicios.

Para cambiar la fecha, abre Editar grupo, elige otra y guarda. Para dejarlo sin fecha, pulsa Quitar fecha y después Guardar grupo. Los grupos sin fecha conservan su día y todos sus ejercicios. Las flechas de la agenda permiten recorrer meses, y el selector nativo permite saltar a un mes concreto. Al recargar, la agenda abre el mes actual; las fechas de los grupos permanecen guardadas.

Cada grupo tiene una sola fecha. Puedes crear varios grupos para organizar las distintas sesiones del mes. No hay repetición automática, avisos ni conexión con calendarios externos.

## Datos y compatibilidad

`scheduledDate` es un campo opcional de RoutineGroup en formato YYYY-MM-DD. No cambia las claves de almacenamiento ni la versión del respaldo. Las rutinas y los respaldos anteriores siguen siendo válidos. La validación rechaza fechas inexistentes o que no coincidan con el día del grupo; elegir una fecha en la interfaz actualiza ese día automáticamente.

Las fechas se tratan como fechas civiles y se formatean en UTC, para evitar que un cambio de zona horaria las mueva al día anterior. Al recuperar almacenamiento dañado, se omite una fecha inválida y se conservan el grupo y sus ejercicios, con aviso. Un respaldo inválido se rechaza completo. La deduplicación incluye la fecha: dos planes iguales programados en fechas distintas se conservan como planes diferentes.

Duplicar una rutina conserva sus fechas y crea datos independientes. Guardar una plantilla retira las fechas de la copia, y usar una plantilla crea una rutina sin citas heredadas. Las plantillas no aparecen en la agenda.

## PDF y accesibilidad

El PDF muestra el día y la fecha en cada sección programada. Las secciones fechadas se ordenan cronológicamente, seguidas de los grupos sin fecha. Se revisó visualmente el PDF con fecha 04/11/2026, ilustración y prescripción de Sentadilla mediante renderizado de Poppler.

La agenda usa una región con nombre, títulos por fecha, etiquetas visibles y botones que pueden activarse con teclado. Abrir una entrada enfoca el título del grupo; los errores del formulario aparecen junto a sus controles y reciben el foco. Quitar fecha es un botón explícito. La fecha opcional se valida en el modelo; el formulario comprueba explícitamente los campos obligatorios para evitar un fallo observado en la validación automática de una fecha vacía en WebKit. No se usa VoiceOver ni se reabren las pruebas físicas omitidas.

## Validación y estado

Pruebas de persistencia, años bisiestos, fechas inexistentes, coincidencia del día, reparación de datos, copias, plantillas y respaldos. El recorrido de navegador cubre creación, nombre obligatorio, recarga, apertura con foco, reprogramación, navegación mensual, error recuperable, retirada de fecha, PDF y ausencia de desbordamiento en móvil emulado. Se revisaron capturas de la agenda en escritorio y móvil.

Validación final: 64 pruebas de lógica y recursos, 18 recorridos E2E en Chromium y WebKit, seis cargas de laboratorio, compilación y presupuestos de recursos aprobados. Publicado en el commit `588a056`. La [validación remota #14](https://github.com/lizctrl/FitFinder/actions/runs/48400036649) pasó en 1 minuto y 30 segundos. Vercel confirmó ese commit listo en producción; se verificó la agenda visible en el sitio público sin crear datos de prueba allí. La conexión de Mi espacio con las fechas reales se implementa en una etapa local posterior, todavía sin publicar.
