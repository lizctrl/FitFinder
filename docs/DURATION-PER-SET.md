# Segundos por serie — MR3.2

11 de diciembre de 2026. Implementación local, sin publicar. Continúa [contenido y primera sesión](EXERCISE-CONTENT-REVIEW.md). No constituye aprobación profesional del ejercicio ni de una prescripción.

## Experiencia operativa

Plancha (`ex-18`) y Plancha lateral (`ex-20`) permiten registrar una duración distinta por serie, en segundos enteros de 1 a 3600. Son límites del formato de datos, no una recomendación de entrenamiento. Los valores de preparación de 30 s son editables, no objetivos personalizados. Registro manual: no hay cronómetro automático por serie. El reloj de la sesión y el descanso conservan sus funciones y no determinan la duración realizada.

- Selección manual de Live, paleta de rutinas, ficha del ejercicio, grupos del asistente y propuestas **locales** nuevas preparan planchas en segundos.
- Rutinas: segundos por serie y descanso independientes; PDF por día conserva el diseño y escribe, por ejemplo, «45 s» frente a «12 rep».
- Live: editar, añadir, completar, sustituir y repetir conserva la medida. Solo las series completadas pasan al registro final. En plancha lateral una serie corresponde a un lado; se indica izquierda/derecha en la nota. No se duplican tiempos automáticamente.
- Mi espacio: registro de series iguales admite segundos desde un plan temporal. El historial muestra los segundos individuales y permite corregirlos, cancelar y deshacer. Los registros temporales utilizan el editor por serie, sin degradarlos al formulario agregado de repeticiones.
- Respaldo activo, integral y por partes conserva tiempos individuales, notas y cargas. Las guardas de cuota, instantánea y escritor único permanecen vigentes.
- Diario, repetición, comparación y Progress muestran tiempo explícito. El total de isometría incluye calentamientos, como los totales de series. Series/actividad muscular/constancia siguen contando series realizadas.

## Conservación y contrato

Cambio aditivo; no se ejecuta migración destructiva ni se reescribe una colección al leerla. Las claves existentes `fitfinder.training.v1`, `fitfinder.routines.v1` y `fitfinder.live.v1` se conservan. Una serie nueva temporal tiene `durationSeconds` entero positivo y `reps: 0`; una serie sin `durationSeconds` sigue siendo de repeticiones. El cero es una convención interna del formato, no un campo de repeticiones mostrado al registrar tiempo.

Ejemplo de detalle realizado:

```json
{"reps":0,"durationSeconds":45,"loadKg":0,"kind":"work","note":"Lado izquierdo"}
```

El agregado de un ejercicio temporal tiene `reps: 0` y siempre incluye `setDetails`. Sus tiempos se obtienen exclusivamente del desglose. Una misma entrada de ejercicio no mezcla series temporales y de repeticiones. Solo las dos planchas admiten duración; se rechazan segundos inválidos, doble unidad o duración en ejercicios dinámicos. Las copias, validadores, snapshots, firma de rutinas e importadores conservan el campo, sin descartarlo silenciosamente.

**No se infiere duración de los registros anteriores**, aunque sean planchas o tengan notas con «30 s». Un registro anterior de 3 × 12 sigue siendo de repeticiones y su cálculo previo se mantiene. Repetirlo conserva ese formato. Para series aún no realizadas hay una acción explícita que prepara nuevos valores de 30 s editables; no cambia la sesión histórica ni interpreta «12» como segundos. No permite esa preparación si ya hay una serie completada. Una rutina anterior también ofrece una acción explícita para preparar segundos, conservando su historia realizada.

Los valores anteriores se copian solo entre medidas compatibles. Al comparar dos entradas del mismo ejercicio con medidas distintas no se calcula una diferencia. Los totales describen datos registrados, no un juicio de rendimiento.

### Cálculos

- Repeticiones: suma de repeticiones registradas; las series temporales aportan cero.
- Volumen kg·rep: solo series de repeticiones; no se calcula kg·seg ni se estima el peso corporal.
- Récords/carga por ejercicio: las series temporales no generan récords de carga ni se mezclan con series efectivas de repeticiones.
- Isometría: suma de `durationSeconds` de series completadas, independiente del tiempo activo de sesión. El tiempo antiguo desconocido no se inventa.
- Edición/deshacer recalcula los mismos datos fuente, sin caché de métricas persistente.

## Compatibilidad y alcance pendiente

Los archivos anteriores v1/v2 continúan siendo legibles en esta versión. Los nuevos respaldos mantienen el envoltorio v2 y contienen el campo aditivo; **no se promete importación en versiones antiguas** que no admiten series temporales. No volver al código anterior sobre estos datos sin conservar respaldo y originales. Antes de una futura publicación deben cerrarse pestañas/PWA antiguas según [Write Access](WRITE-ACCESS.md). Esta etapa no publica ni actualiza producción.

El gateway remoto opcional conserva su contrato de propuestas anterior; una propuesta suya en repeticiones se conserva y requiere preparación explícita en segundos para las planchas. No se llamó a proveedores, se amplió IA, contrató un servicio ni generó gasto externo.

No incluye detección automática de postura, cronómetro/alarmas por serie, récord de duración, segundos inferidos por lado ni cambios retroactivos de notas. No cambia el requisito pendiente de revisión profesional de contenido e imágenes ni la observación de usuarios de MR3. Sin VoiceOver; teclado/rotación/pinza físicos siguen omitidos por petición de la usuaria.

## Rendimiento y pruebas

Para respetar el presupuesto inicial, el detalle de ejercicio se carga al abrirlo; el manifiesto offline incluye expresamente su módulo. Conserva diálogo nativo, foco y acciones. Si falla la descarga, muestra aviso visible y devuelve el foco sin tocar datos; una navegación invalida aperturas pendientes.

Evidencias y resultados en [validación](timed-sets/VALIDATION.md). Las pruebas usan datos sintéticos aislados, sin escritura en producción.

## Extensión posterior de MR3.2

[MR3.3 — cronómetro de planchas](SET-TIMER.md) permite medir y aplicar explícitamente segundos a una serie. Conserva la entrada manual y los registros anteriores. Recupera la medición pausada para revisión; no completa series ni agrega historia automáticamente. Sin publicar.
