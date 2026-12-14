# MR2.12 — Exportación independiente completa e importable

Fecha: 2026-12-14. Etapa local sin publicación.

## Problema y comportamiento

«Exportar perfil y sesiones» serializaba el estado disponible sin comprobar su legibilidad ni el límite de la importación correspondiente. Un original ilegible podía aparecer como una copia vacía; un historial válido grande podía producir un archivo que el importador independiente rechazara por tamaño.

Ahora la copia exige un historial legible y válido antes de descargar. Se genera el mismo TrainingData v1, conservando perfil, sesiones y detalle, y se comprueba el tamaño UTF-8 del JSON realmente descargado contra los 16 MiB del importador. Una copia vacía legítima sigue permitida; una copia ilegible o parcial se rechaza. No se truncan sesiones, series ni notas para hacerla caber.

La interfaz anuncia preparación, descarga iniciada o rechazo. Ante datos ilegibles dirige a Datos y respaldo para descargar originales; ante exceso de tamaño remite a la copia integral que admite partes. El exportador no modifica datos ni exige propiedad de edición. Sigue pudiendo conservar cambios aceptados que solo estén en memoria, y explica que no incluye campos sin confirmar ni novedades de otra pestaña.

## Integridad y compatibilidad

El formato, nombre de archivo y serialización con sangría se conservan. No se cambian importadores, almacenes, modelos o reglas de combinación. La copia corresponde a los datos de esta visita tomados al prepararla; no se afirma que sea la versión más reciente de todas las pestañas.

El serializador se carga bajo demanda y está incluido explícitamente en la descarga offline. El control evita solicitudes duplicadas mientras prepara una copia, retira su estado ocupado al terminar y limpia enlaces/URLs temporales si ocurre un error. El mensaje tiene estado accesible; el foco vuelve al resultado cuando el botón tenía foco, sin desplazar a quien haya pasado a otro control durante la espera. Cuando recibe foco se centra para evitar que la barra fija móvil tape el mensaje.

## Uso y límites

En Mi espacio → Privacidad y datos de entrenamiento, pulsa Exportar perfil y sesiones y comprueba el resultado. «Descarga iniciada» no garantiza que el usuario haya guardado el archivo: consérvalo en un lugar privado. Ante rechazo, mantén la visita abierta y sigue el enlace al respaldo integral o los originales.

Un archivo que no cabe en el formato independiente puede necesitar la copia integral por partes, dentro de sus límites existentes de conjunto y registro. Los originales son para revisión técnica, no una importación normal ni reparación garantizada. Exportar no resuelve una escritura pendiente ni amplía la cuota del navegador. El cálculo y la serialización se realizan en memoria; no se incorpora streaming para historiales extremos.

No se accedió a datos personales ni al origen 5211. Sin servicios, dependencias, VoiceOver o publicación. Prueba guiada y validación profesional/física pendientes.

[Resultados y capturas](training-export-safety/VALIDATION.md).
