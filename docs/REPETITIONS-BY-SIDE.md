# MR3.7 — Conteo explícito por lado

11 de diciembre de 2026 · local, sin publicar · base `0b75ea8`.

## Modalidades y alcance

Zancadas (`ex-03`), Abducción de cadera (`ex-07`), Remo con mancuerna (`ex-11`) y Dead bug (`ex-19`) permiten elegir el conteo por serie:

| Modalidad | Ejemplo introducido | Repeticiones que suma | Series que suma |
|---|---|---|---|
| Sin lado especificado | 8 | 8, como antes | 1 |
| Por cada lado, ambos iguales | 8 por lado | 16 | 1 |
| Solo izquierdo | 8 izquierdo | 8 | 1 |
| Solo derecho | 6 derecho | 6 | 1 |

«Por cada lado» declara que se realizaron ambos lados con esa misma cantidad. Si difieren, registrar dos series separadas, por ejemplo 8 izquierda y 6 derecha. Una entrada completada sigue contando como una serie; no se duplican las series o la actividad muscular por una supuesta equivalencia de esfuerzo. Elegir un lado distinto mantiene la cifra introducida: debe revisarse antes de confirmar. De 1 a 100 repeticiones por la modalidad seleccionada; el total explícito de ambos lados puede llegar a 200.

No determina si un ciclo alterno equivale a una o dos repeticiones, ni detecta movimientos. La persona declara la modalidad. No asigna automáticamente «por lado» a propuestas ni interpreta notas anteriores. El gateway y el adaptador remoto conservan el contrato anterior: una respuesta remota que intente fijar `repSide` se rechaza; el modo se elige explícitamente en la interfaz. Plancha lateral conserva el registro temporal de MR3.2; los segundos no se combinan con esta modalidad. No se amplía a variantes bilaterales sin contenido revisado.

## Recorrido de la interfaz

- Ficha → Añadir a una rutina: selección explícita de conteo en los cuatro ejercicios.
- Rutina → **Conteo … Cambiar lado**: abre el selector; **Guardar** confirma cifras, descanso y modalidad. Guardar únicamente cifras mediante el store conserva una modalidad existente; el selector vacío la retira explícitamente.
- Propuesta local → selector por ejercicio: un cambio explícito afecta la propuesta pendiente, no el historial. La estimación de minutos considera las repeticiones de ambos lados cuando se declaran.
- Live → selector por serie: elegir ambos iguales o uno solo, editar cifras, completar y confirmar como antes. Añadir serie copia la modalidad explícita de la anterior; repetir historial conserva la modalidad de cada serie y deja todas pendientes. Sustituir un ejercicio retira la modalidad del ejercicio anterior y requiere revisar la prescripción.
- Mi espacio → registro manual: toma el conteo del plan y permite corregir la modalidad realizada. Solo registra los ejercicios marcados; utiliza desglose por serie para conservar el dato.
- Historial → **Corregir series**: permite declarar una modalidad también en un registro agregado anterior, pero únicamente al guardar esa corrección. Cancelar no cambia nada; deshacer recupera el formato anterior, incluso la ausencia de desglose.
- PDF: etiquetas compactas `12 rep/lado`, `12 rep izq.` o `12 rep der.`. Diario, repetición y detalle de series conservan las etiquetas.

La revisión con teclado mantiene el foco del selector y su visibilidad a 320 px. La disposición deja el botón Completar serie en su espacio original; el conteo ocupa una fila independiente. Sin VoiceOver.

## Contrato y conservación

Campo aditivo opcional `repSide: 'each' | 'left' | 'right'` en `RoutineItem`, `LiveSet` y `CompletedSet`. En historial se conserva dentro de `setDetails`, que es la fuente autoritativa. El agregado de ejercicio no añade otro significado ambiguo; no acepta un `repSide` aislado fuera del desglose.

```json
{"reps":8,"repSide":"each","loadKg":10,"kind":"work"}
```

Sin campo significa **lado no especificado**, nunca «ambos lados», «por lado» ni «solo izquierdo» inferidos. Un registro anterior de 3 × 12 sigue sumando 36 repeticiones y conserva su volumen anterior. No se modifican claves, versiones, IDs, fechas, perfiles, planes ni registros al cargar. No se migran ni se adivinan cantidades a partir del ejercicio o notas.

Validadores rechazan valores desconocidos/nulos, modalidad lateral con segundos y modalidades en ejercicios no incluidos. Copias, comparación de snapshots, firmas de rutinas, respaldos integrales/por partes y recuperación activa preservan el campo. Las guardas de escritor exclusivo, conflicto y cuota siguen vigentes; un fallo de persistencia conserva el borrador sin sustituir el disco por datos incompletos.

Las versiones anteriores pueden ignorar o perder esta modalidad al reescribir datos: **no se promete compatibilidad inversa**. No utilizar una versión antigua sobre estos datos sin respaldo; cerrar pestañas/PWA anteriores y validar transición antes de una futura publicación. Esta etapa no publica.

## Cálculos y comparaciones

Repeticiones registradas = `reps × 2` únicamente para `each`; las demás modalidades y los registros anteriores suman `reps`. Volumen = repeticiones registradas × la carga en kg de cada serie completada. La cifra de carga no se duplica, no se estima peso corporal ni se infiere el peso de dos mancuernas.

Ejemplo: 8 por cada lado con 10 kg, 5 izquierda con 12 kg y 7 derecha con 12 kg → **3 series, 28 repeticiones, 304 kg·rep**. Los calentamientos siguen incluidos en totales.

La comparación del ejercicio no calcula diferencia si cambian segundos o las modalidades presentes en el desglose. Comparar izquierda/derecha con un registro sin lado no implica un aumento de rendimiento. Los totales de períodos son sumas descriptivas de lo registrado y pueden variar al cambiar la convención; no estiman fuerza.

Valores anteriores se ofrecen solo con modalidad compatible. Un registro con varias modalidades entre sus series efectivas no se usa como una referencia uniforme de «últimos valores».

**Límite de esta etapa:** registros con lado especificado participan en series, repeticiones, volumen, actividad y distribución, y su carga se muestra en historial. No participan en la gráfica ni en récords convencionales de carga. Separar récords y evolución por modalidad queda pendiente; no mezclar series desconocidas, izquierda, derecha y ambos. Progress explica este alcance. Corregir/deshacer recalcula los datos fuente sin una caché de métricas persistente.

## Rendimiento y pendientes

Los controles de modalidad y las referencias de registros se cargan cuando se usan. El manifiesto offline los incluye expresamente; el registro manual sigue disponible si no pueden cargarse referencias. No se eleva el presupuesto inicial ni se añaden dependencias.

Continúan pendientes revisión profesional identificada de contenido/imágenes, semántica profesional de ciclos alternos, análisis de cargas por modalidad y observación de usuarios. No equivale a aprobación fitness, detección de técnica ni beta validada. No se repiten teclado virtual, rotación o pinza físicos omitidos por la usuaria. WebKit iPhone es emulación.

[Validación y capturas](rep-sides/VALIDATION.md).

## Extensión posterior — MR3.8

[Cargas y récords por modalidad](LOAD-MODE-ANALYTICS.md) resuelve el pendiente de gráfica y marcas en Progress. Esta página conserva el alcance histórico de MR3.7; la nueva vista consulta cada modalidad por separado sin cambiar los registros ni calcular equivalencias entre lados.
