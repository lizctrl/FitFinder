# Validación — sesiones con diferencias en respaldos

Fecha: 2026-12-11. Etapa local, archivos y contextos sintéticos aislados.

## Resultados

- 272 pruebas unitarias correctas. Dos nuevas comprueban identificación de conflictos, exclusión de sesiones nuevas/idénticas, copias independientes, orden de propiedades JSON y diferencias de segundos, modalidad por lado, esfuerzo, notas y procedencia.
- 391 pruebas de navegador aprobadas y un caso heredado omitido expresamente (diálogo nativo WebKit). Después se corrigió únicamente el singular de textos visibles y se repitieron los seis casos del panel: todos correctos.
- 28 casos específicos de diferencias, respaldo integral y revisión vigente aprobados antes de la regresión completa.
- Consulta sin escrituras; cancelación; confirmación conserva exactamente las sesiones actuales; recarga sin duplicados. Paginación de 21 conflictos con máximo diez tarjetas por página. Archivos idénticos/v1 limpian el listado.
- Sin red preparada, teclado, foco, alto contraste, movimiento reducido y reflujo a 320 px. Nombres con texto HTML se muestran literalmente, sin crear elementos ejecutables.
- Navegador integrado, origen 5228: importar un archivo sintético inicial; revisar otro con mismo ID y nombre/minutos/carga distintos; abrir detalle y cancelar. Se conservaron los datos sintéticos originales. No se accedió al origen 5211 de la prueba guiada.
- Build, presupuestos y seis mediciones locales correctos. Build final tras ajuste textual y presupuesto: JS inicial 48.047/50.000 bytes gzip, CSS 21.985/22.000. El componente sigue en el módulo diferido de respaldo; sin CSS ni dependencias nuevas. Las mediciones son de laboratorio, no datos de usuarios reales.
- Kit profesional regenerado y vigente; no se aprobaron sus áreas de revisión humana.

## Capturas reales

Capturas del componente expandido durante las pruebas de navegador. Contienen datos sintéticos; no son mockups ni teléfono físico. El recorte de componente puede incluir controles fijos de navegación móvil.

![Diferencias en escritorio](review-chromium-desktop.jpg)

![Diferencias en WebKit móvil](review-webkit-mobile.jpg)

## Límites

Resumen por versión y categorías, sin inspección completa de cada serie ni recuperación selectiva de conflictos. No determina la versión más reciente y no ofrece reemplazos. Los formatos, la transacción y las reglas de combinación se mantienen. Prueba guiada y validación profesional/física pendientes. Sin VoiceOver, servicios o publicación.
