# Validación — revisión de borrado de entrenamiento

Fecha: 2026-12-14. Etapa local y contextos sintéticos aislados.

## Resultados

- 276 pruebas unitarias existentes correctas. No se modifica el servicio de borrado ni su contrato de almacenamiento; el nuevo flujo se verifica en navegadores reales de laboratorio.
- Regresión completa: 437 casos aprobados y uno heredado omitido expresamente (diálogo nativo WebKit), sin fallos.
- 26 casos específicos de revisión y seguridad aprobados en Chromium y WebKit. Diez nuevos: abrir/conservar/Escape no escriben; confirmación explícita retira solo entrenamiento y persiste tras recarga; se conserva una copia Live cancelada válida junto a rutinas/favoritos; Progress pasa a cero; una corrección posterior obliga a revisar de nuevo sin borrar; fallo de removeItem conserva estado y permite reintento; memoria pendiente advertida y enlace de respaldo sin borrado; original ilegible sin falso vacío, módulo diferido cargado sin red, teclado/alto contraste/movimiento reducido y reflujo a 320 px.
- Casos previos adaptados: otra pestaña cambia el historial y el borrado es rechazado; JSON corrupto original inalterado se puede retirar deliberadamente, pero uno cambiado después de abrir la app se conserva. Estado dedicado evita reutilizar un mensaje anterior de otra acción.
- Navegador integrado, origen vacío 5233: abrir privacidad, desplegar y revisar alcance con cero sesiones legítimas, pulsar conservar y comprobar cancelación/foco. No se ejecutó confirmación final allí. Los borrados E2E afectan solo fixtures de QA; ningún dato personal ni origen 5211 fue utilizado.
- Build, presupuestos y seis muestras locales de rendimiento aprobados. JS inicial gzip 48.929/50.000 bytes; CSS 21.985/22.000. Módulo diferido incluido explícitamente en descarga offline; sin CSS o dependencias nuevas. No son medidas de usuarios reales.
- Kit profesional regenerado y vigente; ninguna aprobación humana inventada.

## Capturas reales

Revisión con perfil y una sesión sintéticos antes de confirmar. Recortes reales del componente; no son mockups ni pruebas en iPhone físico.

![Revisión en Chromium](review-chromium-desktop.jpg)

![Revisión en WebKit móvil](review-webkit-mobile.jpg)

## Cambios y límites

Nuevo `src/components/training-delete-review.ts`; integración en training-hub, manifiesto offline/fixture y kit; prueba nueva y adaptación de data-safety; roadmap, portabilidad, privacidad y guía de usuario actualizados. No se modifica forget ni el esquema TrainingData.

No hay papelera o deshacer; solo se elimina la colección local indicada. No es borrado forense, remoto ni de archivos externos. No cubre campos sin confirmar ni identifica automáticamente cuál pestaña contiene la versión más reciente. Prueba guiada, revisión profesional, lector de pantalla y dispositivos físicos pendientes. Sin publicación o servicios nuevos.
