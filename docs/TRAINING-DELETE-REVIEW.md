# MR2.13 — Revisar el borrado de perfil e historial

Fecha: 2026-12-14. Etapa local, sin publicación.

## Problema y comportamiento

La retirada de perfil e historial solo tenía una advertencia general. Ahora «Borrar perfil y sesiones → Revisar borrado de perfil y sesiones» abre una revisión antes de ejecutar la acción. No escribe ni elimina al abrirla.

Cuando los datos son legibles muestra presencia de perfil, número de sesiones, series registradas y fechas incluidas. Si hay cambios aceptados solo en memoria se advierte que también se perderían. Un original ilegible se presenta como tal, sin inventar un historial vacío ni un recuento fiable, y se recomienda descargar sus originales.

Se explica que no hay papelera ni deshacer; rutinas, favoritos, archivos descargados y copia Live se conservan. Una sesión Live que luego finalice puede volver a añadir actividad al historial. El enlace de respaldo abandona la revisión sin borrar. Conservar o Escape cierran y devuelven foco al control inicial.

Solo «Borrar definitivamente perfil y sesiones» llama al borrado existente. Si cambia el contenido de esta visita después de revisar, el primer intento actualiza el resumen y no borra; hay que revisar otra vez. Cambios externos, falta de propiedad o fallos del almacenamiento continúan rechazándose mediante las guardas existentes del almacén. Un fallo no cierra la revisión ni presenta éxito; permite reintento explícito o conservar.

## Integridad y privacidad

No se modifica forget ni el formato de datos. El borrado confirmado sigue retirando únicamente la clave de entrenamiento; la operación no se convierte en borrado global del navegador o de una cuenta remota. La prueba compara también las claves de rutinas/favoritos y una sesión Live cancelada válida antes y después.

No se crea una copia de recuperación automática oculta. El texto del snapshot utilizado para comprobar la revisión y su resumen se limpian al cerrar esa revisión con sus controles. Esto no es una garantía de borrado forense de RAM, cachés internos del navegador o archivos que el usuario descargó; la acción mantiene el alcance local anterior.

La revisión carga bajo demanda y está incluida explícitamente en la descarga offline. No añade CSS, dependencias, proveedores, migraciones o escrituras adicionales al abrir/cancelar. Las pruebas existentes de borrado usan ahora la confirmación final y su estado dedicado.

## Límites y pendientes

No permite borrar sesiones individuales ni seleccionar subconjuntos. No comprueba formularios sin confirmar ni sustituye los respaldos externos. Cancelar no recupera un borrado ya completado. Los datos de otra pestaña pueden ser distintos a los de esta visita; las guardas existentes deben rechazarlos, no fusionarlos.

Los borrados de QA se realizaron solo en contextos sintéticos aislados. En el navegador integrado únicamente se abrió la revisión y se pulsó conservar. Sin acceso a datos personales ni origen 5211. Prueba guiada, revisión profesional, lector de pantalla y dispositivo físico pendientes. Sin publicación o servicios nuevos.

[Resultados y capturas](training-delete-review/VALIDATION.md).
