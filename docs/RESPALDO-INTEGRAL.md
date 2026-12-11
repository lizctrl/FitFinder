# FitFinder — Respaldo integral

Publicado y verificado el 10 de diciembre de 2026 como `442b9bd`. Producción contiene esta etapa.

## Publicación de Respaldo integral

[GitHub Actions #22](https://github.com/lizctrl/FitFinder/actions/runs/48614079835) aprobado: trabajo validate 2 min 56 s, ejecución total 3 min 1 s. Vercel Production Ready con fuente `442b9bd`, dominio principal actualizado. Doce pruebas de respaldo y restauración aprobadas en producción en Chromium y WebKit, sin reintentos (10,9 s), en contextos aislados con datos sintéticos. Incluyen exportación real/restauración entre contextos, cancelación, conflictos, corrección/deshacer, persistencia, datos dañados, capacidades y fallos parciales de escritura. La advertencia del runtime Node de las acciones no impidió la validación.

## Publicación anterior

[GitHub Actions #21](https://github.com/lizctrl/FitFinder/actions/runs/48573418331) aprobado (2 min 50 s). Vercel Production Ready con fuente `f5b0451`. Dominio principal y veinte pruebas de producción correctos en Chromium y WebKit, con contextos aislados y datos sintéticos. No se alteraron datos personales.

## Resultado

El panel existente «Datos y respaldo» descarga un archivo JSON v2 con favoritos, rutinas, grupos, fechas de agenda, prescripciones, descansos, perfil opcional y sesiones guardadas. Se mantienen la exportación independiente del entrenamiento y los archivos v1. No se añaden dependencias, rutas ni claves de almacenamiento.

Antes de confirmar se muestran las sesiones nuevas, idénticas y con diferencias. Un identificador existente siempre conserva su registro actual, incluidas sus correcciones; el perfil actual también tiene prioridad. Si no hay perfil, se incorpora el del archivo, incluida su marca de precaución. Las rutinas se comparan por contenido y los favoritos se combinan sin duplicados. Reimportar el mismo archivo no duplica sesiones.

La validación completa del archivo y la capacidad acumulada se comprueban antes de escribir: 1 MB, 100 rutinas y 1000 sesiones como máximo. Las reglas de sesiones se comparten con el store existente, incluidas fechas civiles y datos válidos del catálogo. Un archivo inválido o un entrenamiento local ilegible bloquean la restauración; los datos originales permanecen. No se permite exportar un historial falsamente vacío cuando el almacenamiento original está dañado.

Cancelar no modifica datos. Confirmar actualiza inmediatamente perfil, agenda y analítica; recargar conserva lo guardado. La corrección y deshacer siguen recalculando Progress. El enlace directo `#backups` abre ahora correctamente el panel desde la primera carga.

## Validación

| Comprobación | Resultado |
| --- | --- |
| Lógica, datos y recursos (`npm test`) | 95/95 aprobadas |
| E2E Chromium escritorio y WebKit móvil emulado | 70/70 aprobadas, sin reintentos |
| Carga de laboratorio Chromium | 6/6 aprobadas, sin fallos ni inestabilidad |
| TypeScript y compilación de producción | Aprobados |
| Presupuestos de recursos | Aprobados |
| JS inicial gzip | 45 817 / 50 000 bytes |
| CSS gzip | 21 106 / 22 000 bytes |
| Imágenes WebP responsive | 2 113 872 / 2 500 000 bytes |

Las seis pruebas nuevas de interfaz por motor cubren descarga y restauración entre contextos independientes, cancelación, perfil/precaución, fechas y descansos, persistencia, conflictos, reimportación, corrección/deshacer, archivos inválidos, almacenamiento dañado, capacidad combinada y fallo parcial de escritura. Este último simula que falla la persistencia de sesiones mientras favoritos y rutinas sí se guardan; se comprueba que una descarga recupera el estado en memoria.

También se revisó manualmente el panel en el navegador integrado, con selección real de archivo, vista previa, cancelación por teclado, retorno del foco y ancho de 320 px sin desbordamiento. No se utilizó VoiceOver. La emulación y las mediciones locales no sustituyen las pruebas físicas omitidas ni métricas de usuarios reales.

## Capturas reales

Datos sintéticos de prueba, no estadísticas del usuario.

![Vista previa de escritorio](backup/preview-chromium-desktop.png)

![Vista previa móvil WebKit](backup/preview-webkit-mobile.png)

## Archivos

- `src/services/backup.ts`: formato v2, compatibilidad y comparación previa.
- `src/state/training.ts`: validación compartida, copia profunda y prevalidación de importación.
- `src/components/backup-panel.ts`: exportación integral, vista previa, confirmación y errores.
- `src/components/training-hub.ts`: perfil importado visible sin sobrescribir borradores cuando no cambia el perfil persistido.
- `src/main.ts`: conexión del store y apertura inicial del panel.
- `tests/backup.test.mjs` y `e2e/backup-integral.spec.ts`: lógica y restauración real entre contextos.
- Documentación, roadmap y capturas en `docs/backup/`.

## Límites

El archivo contiene información personal y no está cifrado: debe conservarse en un lugar privado. Incluye valores guardados, no borradores, historial de búsquedas del asistente ni configuración de servicios externos. Las versiones antiguas de la app no pueden importar v2.

No hay sincronización, reemplazo automático de correcciones ni fusión campo por campo. Si una copia trae una corrección diferente con el mismo identificador, prevalece el registro actual y la vista previa avisa de la diferencia.

localStorage no ofrece una transacción entre las tres colecciones. Ante un fallo de escritura, puede quedar persistencia parcial; la app avisa, conserva el estado en memoria y permite descargarlo antes de cerrar. La prevalidación evita cambios ante archivos o capacidades inválidos, pero no garantiza atomicidad frente a cuotas o bloqueos posteriores del navegador.


## Evolución local MR2 (sin publicar)

[Data Portability](DATA-PORTABILITY.md) sustituye el contrato antiguo de persistencia parcial y límite de 1 MB para la etapa local actual: journal duradero y recuperación del conjunto completo; 16 MiB por archivo, conjuntos de hasta 128 partes/64 MiB; originales protegidos. Este documento conserva la entrega v2 histórica y sus capturas. Los datos y archivos v1/v2 continúan compatibles.
