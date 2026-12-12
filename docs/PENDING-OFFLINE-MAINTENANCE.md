# MR2.9 — Mantenimiento offline con cambios pendientes protegido

Fecha: 2026-12-11. Desarrollo local, sin publicación.

## Riesgo y solución

Las actualizaciones y la eliminación de la descarga offline ya comprobaban propiedad de edición, restauración pendiente y sesión Live persistida. Faltaba consultar cambios aceptados que, por un fallo de escritura, solo quedaban en memoria. Una actualización podía llegar a la recarga mientras todavía había cambios sin guardar.

Ahora el panel recibe el mismo estado vigente de favoritos, rutinas, perfil/historial y Live que utiliza el aviso de salida. Si cualquiera tiene un guardado pendiente, se desactivan «Actualizar y recargar FitFinder» y la eliminación de la descarga. El aviso explica que todavía puedes preparar archivos estáticos, buscar actualizaciones y respaldar. Guardar una colección no elimina el bloqueo de otra pendiente.

Después de resolver todos los pendientes se aplican las condiciones anteriores: una sesión Live activa, restauración pendiente, falta de propiedad o datos Live ilegibles siguen bloqueando mantenimiento. No se cambia la política existente de entrenamiento activo ni se toma edición automáticamente.

## Comprobaciones durante operaciones asíncronas

Se consulta el estado al abrir/actualizar el panel, al pulsar el control y antes de activar la versión tras recibir respuesta del servicio offline. También se comprueba después de esperar la activación y antes de recargar, y antes de cada eliminación de caché. Si aparecen pendientes durante una espera, se detiene el siguiente paso protegido.

No es una transacción que revierta mantenimiento ya iniciado. Si la activación ocurrió antes de detectar el pendiente, se conserva la página en memoria, no se recarga y se informa. Si una eliminación ya comenzó, puede quedar incompleta; no se borran entrenamientos y se conserva el mensaje de fallo. No se garantiza impedir cierres forzados o escrituras de código antiguo ajeno al protocolo.

## Uso y límites

Ante el aviso, conserva la visita y abre Datos y respaldo para reintentar cada colección o descargar una copia. Para Live, utiliza su reintento y respaldo propios. Descargar un archivo no marca el guardado local como resuelto: hay que conservarlo antes de cerrar y resolver el fallo para habilitar mantenimiento.

No incluye campos sin confirmar ni amplía la cuota del navegador. No cambia formatos, datos existentes, reglas de importación, relojes o series. No sustituye Cloud ni copias externas. Sin dependencias, servicios, publicación o VoiceOver. Prueba guiada, revisión profesional y validación física pendientes; no se accede al origen 5211 ni a datos personales.

[Pruebas y capturas](pending-offline-maintenance/VALIDATION.md).
