# Validación — exportación independiente protegida

Fecha: 2026-12-14. Etapa local con datos sintéticos y contextos aislados.

## Resultados

- 276 pruebas unitarias correctas. Tres nuevas: rechazo de ilegibilidad/datos inválidos y distinción de vacío legítimo; preservación exacta de perfil, detalles, esfuerzo y notas sin mutación y con validación de reimportación; archivo válido con 500 sesiones y notas Unicode que supera el límite UTF-8, rechazado sin truncar ni devolver texto descargable.
- Regresión completa: 427 casos de navegador aprobados y uno heredado omitido expresamente (diálogo nativo WebKit), sin fallos.
- Tras la regresión completa se centró el resultado enfocado para evitar la barra fija móvil. Los diez casos de exportación y las seis mediciones se repitieron sobre esa compilación: correctos; se comprueba que el aviso queda visible por encima de la barra.
- Diez casos nuevos en Chromium y WebKit: exportar en consulta sin escritura, restaurar con revisión explícita en otro contexto, conservar series y modalidad por lado, rechazar JSON corrupto y colección parcialmente inválida sin eventos de descarga, conservar texto original, llegar al control de originales, exportar cambios en memoria tras cuota, vacío legítimo offline y teclado/alto contraste/movimiento reducido a 320 px.
- Los escenarios sintéticos respetan la validación existente: conteo por lado solo en ejercicios unilaterales. El foco se comprueba usando teclado; un clic en WebKit puede conservar el foco previo y se respeta esa conducta.
- Navegador integrado, origen vacío 5232: abrir privacidad, exportar una copia legítima sin sesiones y comprobar mensaje de descarga iniciada y explicación de alcance. Casos de datos dañados revisados mediante las capturas E2E; no se accedió al origen 5211 ni a datos personales.
- Build, presupuestos y seis muestras locales de rendimiento correctos: JS inicial gzip 48.744/50.000 bytes; CSS 21.985/22.000. Serializador diferido incluido en descarga offline, sin CSS o dependencias nuevas. Las mediciones no equivalen a rendimiento real de usuarios.
- Kit profesional regenerado y vigente; ninguna aprobación humana inventada.

## Capturas reales

Mensaje de rechazo tras intentar exportar un original sintético ilegible. Se captura el estado, no una maqueta ni una pantalla física de iPhone.

![Exportación bloqueada en Chromium](blocked-chromium-desktop.jpg)

![Exportación bloqueada en WebKit móvil](blocked-webkit-mobile.jpg)

## Archivos y límites

Nuevo serializador `src/services/training-export.ts`; integración y mensajes en `training-hub.ts`; manifiesto offline, fixture, pruebas y documentación actualizados. El límite de crecimiento se ejercita en unidad con datos válidos grandes; no se afirma haber llenado un dispositivo físico.

No se reparan originales ni se aumenta cuota. Un archivo de recuperación no se importa normalmente. La descarga iniciada requiere que el usuario conserve el archivo. Serialización en memoria, sin streaming de historiales extremos. No cubre campos sin confirmar, pérdida física ni sincronización. Prueba guiada, VoiceOver, dictamen profesional y dispositivos físicos pendientes. Sin publicación o servicios nuevos.
