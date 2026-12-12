# Validación — mantenimiento offline y memoria pendiente

Fecha: 2026-12-11. Pruebas locales con contextos y orígenes aislados.

## Evidencias

- 273 pruebas unitarias correctas. Nueva comprobación: cambios en memoria bloquean mantenimiento aun sin Live en disco o con estado terminal; al resolverlos siguen vigentes las reglas de sesión activa y propiedad. No se consulta disco innecesariamente cuando ya existe un pendiente.
- Regresión completa: 399 casos correctos y uno heredado omitido expresamente (diálogo nativo WebKit), sin fallos.
- Ocho casos nuevos de navegador aprobados en Chromium y WebKit. Catorce casos iniciales, incluyendo los flujos offline anteriores, también correctos.
- Favorito con cuota bloqueada: actualización real preparada permanece sin activar y sin borrar; preparar y comprobar versiones siguen disponibles. Reintentar guarda y libera una actualización real con recarga conservando el favorito.
- Rutinas e historial pendientes: recuperar solo una colección mantiene el bloqueo. Después de guardar ambas se elimina únicamente la descarga y se comparan los datos persistidos completos, sin cambios.
- Live en memoria recuperado de cancelación: el disco sigue cancelado por fallo de escritura, pero el mantenimiento se bloquea. Sin red, alto contraste, movimiento reducido y 320 px sin desbordamiento.
- Carrera controlada: la respuesta STATUS del servicio offline se retiene; aparece un favorito pendiente durante la espera y, al responder, se rechaza la activación. El worker sigue esperando y el borrador conserva su reintento. No prueba todas las carreras posibles después de activar o durante una eliminación parcial.
- Navegador integrado: abrir panel normal y preparar los 119 recursos estáticos en origen nuevo 5229; revisión visual del estado disponible. Fallos de cuota revisados mediante capturas E2E. No se accedió a datos personales ni al origen 5211.
- Build, presupuestos y seis mediciones de carga correctos. JS inicial gzip 48.060/50.000 y CSS 21.985/22.000 bytes. Sin dependencias nuevas. No son medidas reales de usuarios.
- Kit profesional vigente; ninguna revisión humana se marca aprobada.

## Capturas reales

Panel con un favorito sintético pendiente y actualización esperando. Son recortes del componente: panel en escritorio y texto del aviso en móvil, para evitar superponer elementos fijos ajenos al aviso.

![Actualización bloqueada en escritorio](protected-chromium-desktop.jpg)

![Aviso en WebKit móvil](protected-webkit-mobile.jpg)

## Límites

No cubre campos sin confirmar, cierres forzados ni revierte pasos de mantenimiento ya ejecutados. El navegador puede liberar archivos offline. No hay garantía de persistencia física ni sincronización. Prueba guiada, lector de pantalla y dispositivos físicos no ejecutados. Sin publicación.
