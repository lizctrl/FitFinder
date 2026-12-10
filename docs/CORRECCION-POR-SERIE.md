# FitFinder — Corrección por serie

Publicada el 10 de diciembre de 2026 junto con Live Workout, Offline Ready y Corrección por serie en `08e8bdf`. [GitHub Actions #23 aprobado](https://github.com/lizctrl/FitFinder/actions/runs/48630247493) (4 min 45 s), Vercel Production Ready; 44/44 pruebas de producción aprobadas en Chromium y WebKit móvil emulado, sin reintentos. [Evidencia de publicación](releases/2026-12-10-production.json).

## Resultado

Los registros con desglose individual muestran **Corregir series** como acción principal. Se pueden modificar repeticiones, carga en kg/lb, tipo efectivo/calentamiento, RPE, RIR y nota de cada serie. El formulario permite añadir series realizadas y quitar una serie con confirmación; siempre conserva al menos una y admite hasta cincuenta.

El borrador permanece separado del historial hasta Guardar cambios de series. Cancelar conserva el registro y devuelve el foco al botón de origen. Deshacer recupera el desglose anterior completo, incluidos sus valores representativos originales. Las notas del ejercicio y la sesión, fecha, duración, origen y otros ejercicios se conservan.

Ejemplo verificado: 10×5 + 8×20,25 + 10×15,5 suma **367 kg·rep**. Corregir solo la segunda serie a 6×30 produce **385 kg·rep**. Deshacer devuelve 367. No se uniforman las otras series ni se inventan datos.

Los registros antiguos sin desglose conservan su editor existente. En los registros detallados, la operación que convierte las series en valores uniformes sigue disponible bajo **Editar con valores iguales**, con el aviso previo existente. El recorrido anterior de Live Workout comprueba explícitamente esta opción y su deshacer.

## Integridad

`updateDetailedRecord` valida el conjunto completo y deriva los campos representativos: número de series, repeticiones de la primera y máxima carga registrada. El desglose continúa siendo la fuente exacta para cálculos. No hay claves nuevas ni cambio de versión del almacenamiento.

Antes de corregir o deshacer se comprueba que el ejercicio coincida con la instantánea del editor y que el historial guardado coincida con la última versión que este store conoció. Los cambios consecutivos desde otra pestaña se rechazan sin sobrescribirlos; el aviso pide recargar. Los cambios válidos que este mismo store guarda actualizan su referencia. Esta protección no constituye una transacción atómica entre pestañas.

Los errores de validación no modifican datos. Si el campo inválido está dentro de opciones plegadas, estas se abren y el foco llega al campo. RPE acepta valores entre 1 y 10; RIR, enteros entre 0 y 10; las notas admiten hasta 300 caracteres. Los valores opcionales se pueden retirar.

La conversión reutiliza las funciones de Live Workout. La carga se guarda en kg; un cambio de unidad conserva la carga canónica cuando el texto no se ha editado. Se verificó que **45,359237 kg → 100 lb → kg**, presentado con cuatro decimales, conserve exactamente 45,359237 al guardar.

Si falla la escritura, los valores se conservan en memoria y el aviso ofrece **Respaldar los cambios de esta visita**, visible también en móvil. Esa copia incluye los valores corregidos aunque el almacenamiento anterior no haya cambiado. Deshacer también funciona en memoria. Al cerrar o recargar sin guardar ni descargar, un fallo de persistencia puede perder esos cambios; no se promete durabilidad ante cuotas bloqueadas.

## Integraciones

Progress, marcas, historial y Body Intelligence se actualizan al guardar y deshacer. Los calentamientos cuentan en actividad y volumen, mientras las cargas efectivas determinan las marcas. Cambiar el tipo de una serie modifica ese cálculo sin alterar las demás series.

El respaldo integral conserva el desglose corregido. El editor y su CSS se cargan a demanda y están incluidos en la preparación offline, por lo que pueden abrirse por primera vez sin red después de descargar la app. La descarga estática de esta compilación contiene 96 recursos, aproximadamente 2,5 MB. No se incorporaron dependencias ni servicios externos.

La corrección actúa sobre el historial guardado; las prescripciones de las rutinas y la copia independiente de Live Workout conservan su propio estado.

## Validación local

| Comprobación | Resultado |
| --- | --- |
| Lógica, validación, almacenamiento y recursos | 128/128 aprobadas |
| Interfaz completa en Chromium y WebKit móvil emulado | 106/106, sin reintentos (48,6 s) |
| Cargas iniciales de laboratorio | 6/6 aprobadas |
| TypeScript, compilación, presupuestos y diff | Aprobados |
| JS inicial gzip | 48 991 / 50 000 bytes |
| CSS inicial gzip | 21 132 / 22 000 bytes |

El editor diferido ocupa 2,356 bytes gzip. LCP local mediano de tres muestras: 148 ms en escritorio y 72 ms en móvil emulado; CLS 0 en las seis muestras. Son mediciones locales con fuentes externas bloqueadas, no métricas de usuarios ni pruebas físicas.

Cinco pruebas nuevas del store cubren derivación y persistencia de agregados/desglose, metadatos y referencias independientes; rechazo completo de datos inválidos; instantánea obsoleta y deshacer; otra pestaña que modifica el historial; y correcciones sucesivas con cuota bloqueada.

Seis recorridos nuevos en cada motor cubren:

1. Editar una serie, cancelar, guardar, recalcular Progress/Body y deshacer sin perder otros datos.
2. Añadir/quitar con confirmación, validar la serie nueva, convertir unidades y conservar precisión/persistencia.
3. Cambiar clasificación, rechazar un RPE inválido con opciones plegadas, retirar esfuerzo/notas y exportar el desglose corregido.
4. Una segunda pestaña guarda una corrección y se rechaza el borrador obsoleto de la primera.
5. Apertura inicial del editor sin red, teclado, foco, alto contraste/movimiento reducido a 320 px y deshacer tras guardar.
6. Escritura bloqueada: aviso, acceso móvil al respaldo de cambios en memoria, descarga real y deshacer.

Revisión adicional mediante el navegador integrado: actualización de la copia local preparada, apertura del registro sintético de una sesión anterior, borrador de 900 a 930 kg·rep, cambio kg/lb/kg y cancelación. Se revisó 320 px sin desbordamiento. No se usó VoiceOver ni se hicieron pruebas físicas o con lectores de pantalla.

[Resultados estructurados y muestras de carga](series/validation-summary.json).

## Capturas reales

Los registros de las capturas son datos sintéticos de prueba. Las capturas de alto contraste usan 320 px en ambos motores.

| Vista | Chromium | WebKit móvil emulado |
| --- | --- | --- |
| Editor por serie | [Ver](series/editor-chromium-desktop.png) | [Ver](series/editor-webkit-mobile.png) |
| Alto contraste y teclado a 320 px | [Ver](series/contrast-chromium-desktop.png) | [Ver](series/contrast-webkit-mobile.png) |

![Editor por serie](series/editor-chromium-desktop.png)

## Archivos

- `src/components/series-record-editor.ts` y `.css`: formulario, unidades, validación, añadir/quitar y borrador.
- `src/components/exercise-history.ts`: acción detallada, carga diferida, cancelar/deshacer y enlace de recuperación ante fallos de escritura.
- `src/state/training.ts`: validación del desglose, agregados derivados y guardas de escritura.
- `src/components/training-hub.ts`: conexión con el store y refresco de las vistas existentes.
- `src/styles/premium.css`: objetivo táctil de la alternativa de edición uniforme.
- `scripts/build-offline.mjs`: inclusión del editor en la descarga.
- `tests/training.test.mjs`, `tests/offline.test.mjs`, `e2e/series-correction.spec.ts` y adaptación explícita de la opción uniforme en `e2e/live-workout.spec.ts`.
- README, roadmap, documentación y cuatro capturas.

## Límites

Deshacer conserva solo la última corrección durante la visita. No hay historial remoto de revisiones ni sincronización entre dispositivos. El store detecta cambios consecutivos en otras pestañas antes de escribir, pero localStorage no permite una transacción de comparación/escritura entre procesos. Las copias y las versiones antiguas mantienen los límites documentados de su formato.

La edición individual requiere un registro que ya contenga series detalladas; no se infiere el tipo de serie ni el esfuerzo de registros antiguos agregados. Los límites de sesiones, fechas y ejercicios del catálogo se conservan.
