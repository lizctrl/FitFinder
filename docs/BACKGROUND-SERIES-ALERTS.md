# MR3.5 — Avisos de planchas en segundo plano

11 de diciembre de 2026 · implementación local · sin publicar.

## Comportamiento y acceso

Live → Plancha o Plancha lateral → **Aviso de fin de serie → Activar avisos del sistema**. Opción independiente del sonido de primer plano, desactivada al abrir cada visita. Solicita permiso únicamente al pulsarla; una denegación no abre solicitudes automáticas. Puede desactivarse sin cambiar la cuenta atrás ni revocar por código la preferencia del navegador. El permiso del sistema puede permanecer concedido; se gestiona en sus ajustes.

El vencimiento de una cuenta atrás puede mostrar una notificación si Live está en otra vista o el documento está oculto y el navegador sigue ejecutando la página. El aviso dice únicamente «FitFinder · Cuenta atrás terminada» y pide revisar el tiempo realizado: no contiene nombre de ejercicio, sesión, cargas, identificadores ni historial. Al pulsarlo, enfoca una ventana de la app y abre Live; si no existe ventana, abre Live para revisión. No completa ni guarda actividad.

## Integridad y entrega

- No cambia claves ni formatos de almacenamiento, no migra ni convierte registros. Reutiliza `noticeHandled` y `alarmId` de MR3.4.
- Solo intenta notificar después de que la pestaña editora haya persistido el marcador del vencimiento. Cuota fallida, lectora, recuperación pausada y respaldo restaurado no generan avisos.
- Se admite un retraso máximo de **5 segundos** desde la fecha límite calculada. Tras una suspensión larga se conserva el estado visual terminado sin una alarma antigua. No se usa el tiempo ya limitado del contador para inferir frescura.
- La entrega asíncrona vuelve a comprobar vigencia, permiso, propiedad de edición e identidad de la ejecución. Las acciones de Live invalidan entregas pendientes y cierran el aviso previo. Una notificación solicitada al sistema puede tardar o no mostrarse; el marcador acredita un intento procesado, nunca recepción ni ejercicio realizado.
- La opción se desactiva al abandonar el documento. No se reintenta ni se programa en la recarga. El reloj sigue recuperándose pausado para revisión.
- Worker independiente `/series-alerts/worker.js`, limitado a `/series-alerts/`: no controla la página, no descarga el modo offline, no usa caché, temporizadores persistentes, push, servidor ni servicios externos. Permanece registrado, pero no recibe tareas de alarma tras cerrar la página.
- Sin permiso o soporte, sigue disponible el aviso visual y el registro manual. El modo offline existente conserva su activación explícita. Activar este worker por primera vez requiere red; haber descargado la app offline no garantiza su instalación.

## Límites de plataforma

Esto es una notificación **de mejor esfuerzo**, no una alarma local programada. Un service worker no constituye un reloj permanente. El navegador y el sistema pueden suspender la página, silenciar notificaciones o posponerlas. No hay garantía al cerrar la app, bloquear el teléfono, usar ahorro de batería o No molestar. Mantener FitFinder visible sigue siendo la forma más fiable de seguir la cuenta atrás.

En iPhone/iPad, WebKit documenta notificaciones web para apps añadidas a la pantalla de inicio, con permiso mediante interacción explícita. No se ha añadido infraestructura Web Push ni se garantiza notificación en Safari normal o en un dispositivo bloqueado. Implementar entrega independiente de la página requeriría evaluar Push/servidor o una app nativa, privacidad, cancelación de alarmas y costos; no forma parte de esta etapa.

Fuentes primarias consultadas: [Notifications API, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API), [Page Visibility y temporizadores en segundo plano, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API), [Web Push en apps de inicio de iOS/iPadOS, WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/), [envío de Web Push, Apple](https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers).

## Aceptación y evidencia

[Validación y capturas](background-alerts/VALIDATION.md). MR3 sigue abierto por revisión profesional y validación observada con usuarios. No se usó VoiceOver ni se reintrodujeron las pruebas físicas omitidas por la usuaria.
