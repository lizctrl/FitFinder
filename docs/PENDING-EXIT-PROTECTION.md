# MR2.6 — Aviso antes de perder cambios pendientes

Fecha: 2026-12-11. Desarrollo local sin publicación.

## Prioridad y comportamiento

Después de permitir reintentar cada colección, faltaba una advertencia al intentar recargar o salir con cambios aceptados que no llegaron al almacenamiento. Se añade el aviso nativo del navegador cuando favoritos, rutinas, perfil/historial o Live tienen una escritura pendiente. Consulta los indicadores vigentes en cada intento, incluso fuera de la pantalla donde ocurrió el fallo.

Guardar correctamente elimina la condición pendiente. Navegar entre secciones de FitFinder no dispara el aviso ni descarta el borrador. Un entrenamiento activo correctamente persistido no lo dispara por el simple hecho de estar en curso. Tampoco detecta formularios sin confirmar: el alcance son escrituras fallidas aceptadas en memoria, no cualquier campo modificado.

Al aparecer el aviso, elige permanecer en la página y abre Datos y respaldo para reintentar o descargar. Para Live, utiliza su guardado y copia de sesión propios. El navegador decide el texto y los botones; FitFinder no puede personalizarlos. Salir voluntariamente puede perder los cambios solo en memoria.

## Integridad y límites

El manejador no escribe, borra, archiva, descarga ni reintenta durante la salida. No modifica esquemas, relojes, respaldos, historial ni datos existentes. No fuerza ninguna elección del usuario.

Es una protección de mejor esfuerzo: requiere interacción previa, puede omitirse en móvil, cierres del proceso, suspensión o cierre forzado. No es autoguardado ni garantía de recuperación. Algunos navegadores pueden limitar su caché de navegación al registrar este evento. La sincronización Cloud sigue pendiente.

No se accede al origen de la prueba guiada 5211 ni a datos personales. Prueba guiada y revisión profesional siguen pendientes. Sin VoiceOver, servicios ni publicación.

[Validación y capturas](pending-exit/VALIDATION.md).
