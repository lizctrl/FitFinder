# FitFinder Live Workout

Publicada el 10 de diciembre de 2026 junto con Live Workout, Offline Ready y Corrección por serie en `08e8bdf`. [GitHub Actions #23 aprobado](https://github.com/lizctrl/FitFinder/actions/runs/48630247493) (4 min 45 s), Vercel Production Ready; 44/44 pruebas de producción aprobadas en Chromium y WebKit móvil emulado, sin reintentos. [Evidencia de publicación](releases/2026-12-10-production.json).

## Publicación previa comprobada

Respaldo integral `442b9bd` publicado primero. [GitHub Actions #22](https://github.com/lizctrl/FitFinder/actions/runs/48614079835) Success (validate 2 min 56 s; total 3 min 1 s), Vercel Production Ready con la misma fuente y dominio principal actualizado. Doce pruebas de respaldo/restauración en producción aprobadas, sin reintentos, en Chromium y WebKit (10,9 s). Se utilizaron contextos nuevos y datos sintéticos aislados: descarga real, restauración a otro contexto, cancelación, conflictos, corrección/deshacer, persistencia, datos dañados, límites y fallo parcial de escritura. No se modificaron datos personales.

## Continuidad y decisiones

La auditoría encontró registro posterior de sesiones, contexto de valores anteriores, grupos y descansos planificados, pero ningún motor de sesión activa, temporizador persistente o serie individual. El formato previo representaba series iguales por ejercicio: usarlo para cargas variables habría inventado volumen. Se amplía de forma aditiva con `setDetails`, duración en segundos, notas y referencia del grupo de origen.

[Benchmark de ocho aplicaciones y fuentes oficiales](LIVE-WORKOUT-BENCHMARK.md). Se adaptan confirmación explícita de cada serie, valores anteriores a demanda, descanso automático, ajustes rápidos, pausa/recuperación y resumen verificable. La pantalla conserva los tokens Signature, ilustraciones originales y un ejercicio principal por vez. Las opciones secundarias se pliegan.

## Arquitectura

- `src/state/live-workout.ts` y `src/types/live-workout.ts`: máquina de estados, validación, reloj inyectable, copia independiente y persistencia `fitfinder.live.v1`.
- Estados: preparado → en curso ↔ pausado; recarga en curso → interrumpido → reanudado. Finalizar → completado; cancelación explícita → cancelado. Solo un borrador activo por navegador/origen.
- El cronómetro conserva milisegundos acumulados y el instante de reanudación. El descanso conserva tiempo restante e instante de inicio. Los intervalos actualizan la pantalla, no son la fuente del tiempo. Pausar congela ambos.
- Al volver a abrir una sesión que estaba en curso se conserva el tiempo transcurrido hasta la reapertura y se pide reanudar. No se conoce el momento físico exacto en que el usuario dejó de entrenar.
- Cada serie guarda repeticiones, carga canónica en kg, tipo, completado, RPE/RIR y nota opcionales. La selección kg/lb cambia la presentación; conversión exacta mediante 1 lb = 0,45359237 kg, sin reconvertir el valor guardado al cambiar de unidad.
- El ID de sesión permanece estable hasta finalizar. Se archivan solo las series completadas; finalizar repetidamente no crea otra sesión. La validación y capacidad del historial siguen vigentes.
- Escrituras con revisión verifican cambios secuenciales de otra pestaña; finalizar comprueba también que el historial no haya cambiado desde su carga. No se promete una transacción atómica entre pestañas.
- Fallos de lectura protegen el dato original. Fallos de escritura conservan el estado en memoria y avisan. Si falla el historial al finalizar, la sesión sigue activa y puede reintentarse. Si el historial se guardó y falló el borrador, el mismo ID evita duplicarlo al recuperar.

## Experiencia implementada

Desde Mi espacio se abre «Entrenar en vivo». Se puede preparar una selección manual o elegir una rutina/grupo guardado, incluidos los fechados. El constructor y los grupos que abre la agenda ofrecen iniciar directamente su prescripción. Preparar copia los ejercicios y descansos; no modifica el plan.

Durante la sesión se permite cambiar unidades, cargas y repeticiones, completar series, distinguir calentamientos/efectivas, añadir esfuerzo y notas, agregar/quitar series, agregar/eliminar/reordenar ejercicios y sustituir por movimientos reales del mismo grupo muscular antes de completar sus series. Eliminar un ejercicio y cancelar requieren confirmación. Las instrucciones mantienen el diálogo existente; historial y mapa abren el ejercicio/grupo correspondiente. La sesión permanece disponible al navegar.

Los valores anteriores proceden del servicio de contexto existente, que excluye registros del mismo día porque los archivos históricos no guardaban un orden horario. En sesiones con desglose se usa una serie efectiva real; no una combinación ficticia de repeticiones y carga máxima. Copiar requiere acción explícita y afecta solo series pendientes.

Completar una serie inicia su descanso configurable. Hay pausa/reanudación, ±30 segundos y aviso visual de fin. Sonido/vibración se activan solo mediante el botón del usuario y dependen del navegador; el consentimiento dura esta visita.

Antes de guardar se revisan fecha real de inicio, duración activa, ejercicios, series, repeticiones, volumen calculable, notas, comparación con registros anteriores, mejores cargas verificables y distribución por siete grupos principales. No se calculan calorías ni recuperación fisiológica.

## Integraciones y exactitud

Progress, Body Intelligence y resumen suman repeticiones × carga de cada serie completada. Calentamientos cuentan en actividad y volumen; récords y evolución de máxima carga utilizan solo series efectivas. Carga cero no significa ausencia de esfuerzo.

El historial muestra el desglose individual. Corregir un registro mediante los controles agregados avisa que reemplazará sus series por valores uniformes; cancelar no cambia datos y deshacer restaura el desglose original. Notas de sesión y ejercicio permanecen. La agenda identifica sesiones finalizadas del grupo por referencia de origen y fecha civil, sin marcar automáticamente un plan como realizado por mera coincidencia de día.

Los campos agregados siguen disponibles para registros antiguos. En sesiones variables son representativos; el desglose es la fuente exacta. Versiones antiguas de FitFinder no conservan estos detalles y no deben usarse para editar/reexportar estas sesiones.

## Respaldo y offline

El respaldo integral conserva los entrenamientos completados con todos sus detalles nuevos. «Datos y respaldo» enlaza a la protección de la sesión activa. El borrador usa un archivo independiente `fitfinder-live` v1 de hasta 16 MiB (texto corregido en MR2.2): vista previa, cancelación y confirmación, sin reemplazar otra sesión activa ni tocar el historial. Los relojes quedan detenidos en la copia; el tiempo que pasa dentro del archivo no se suma al restaurarlo. Incluye notas personales, por lo que debe guardarse en un lugar privado.

Se mantuvo localStorage porque el borrador es pequeño y la arquitectura ya usa validación/copia/persistencia explícita. IndexedDB añadiría transacciones dentro de una base, pero no solucionaría por sí mismo el archivo inicial offline ni sincronización remota. Se evaluaron Service Worker/PWA: no se incorporan en esta etapa. Una sesión ya cargada funciona sin red y guarda localmente; una recarga o apertura nueva sin conexión no está garantizada. No hay cuenta ni sincronización entre dispositivos.

## Validación y evidencias

| Comprobación final | Resultado |
| --- | --- |
| Lógica, datos y recursos | 117/117 aprobadas |
| Interfaz completa, Chromium escritorio + WebKit móvil emulado | 86/86, sin reintentos, 45,5 s |
| Cargas de laboratorio Chromium | 6/6 aprobadas |
| TypeScript, build y presupuestos | Aprobados |
| JS inicial gzip | 47 742 / 50 000 bytes |
| CSS inicial gzip | 21 106 / 22 000 bytes |
| JS Live Workout bajo demanda | 11 770 bytes gzip |
| LCP local, mediana de tres muestras | 116 ms escritorio; 96 ms móvil emulado |
| CLS en las seis muestras | 0 |

Las cifras de carga son de laboratorio local, con fuentes externas bloqueadas y sin reproducir una red móvil física: no son percentiles de usuarios reales. La pantalla de entrenamiento y su CSS se cargan al abrirla, manteniendo el presupuesto inicial. [Resultados estructurados y muestras](live/validation-summary.json).

Ocho flujos nuevos de interfaz por motor cubren: sesión manual con series variables/unidades/esfuerzo/resumen/Progress/Body/corrección/deshacer; pausas/relojes/recarga/recuperación/uso cargado sin red; ejercicios/series/sustitución/cancelación; inicio desde grupo fechado y relación con agenda; archivo activo entre contextos con cancelación y protección de sesión existente; teclado/alto contraste/movimiento reducido en 320/768/1440 px; foco tras completar/cambiar tipo y revisión renovada tras editar; y fallo de escritura final con reintento sin duplicar. Los recorridos anteriores siguen aprobados, incluida la matriz Signature de ocho anchos en dos motores.

Quince pruebas nuevas del motor cubren estados, reloj inyectable, carga/unidades, fechas, recarga, recuperación, corrupción, capacidad, cuotas, escrituras parciales, finalización repetida y cambios secuenciales desde otra pestaña. Las pruebas adicionales de analítica comprueban volumen exacto, detalles inválidos, calentamientos excluidos de récords y ausencia de puntos ficticios cuando solo hubo calentamientos. Respaldo e historial conservan y recuperan las series individuales.

Se completó además una sesión real de prueba mediante el navegador integrado con datos sintéticos: 12×20 + 12×25 + 12×30 = 900 kg de volumen, pausa/recarga, recuperación, resumen y confirmación. Se revisaron 320 y 390 px, foco entre series y cancelación adicional sin registrar. No se realizaron pruebas en dispositivos físicos ni lectores de pantalla; no se utilizó VoiceOver.

## Capturas reales

Doce capturas de viewport, datos sintéticos y ambos motores. [Galería de las seis etapas](LIVE-WORKOUT-GALLERY.md).

![Resumen real de escritorio](live/summary-chromium-desktop.png)

## Archivos modificados

Motor y tipos: `src/state/live-workout.ts`, `src/types/live-workout.ts`, `src/state/training.ts`, `src/types/training.ts`.

Interfaz: `src/components/live-workout.ts`, `live-workout.css`, `live-backup.ts`, `backup-panel.ts`, `routines-view.ts`, `routine-calendar.ts`, `training-hub.ts`, `exercise-history.ts`, `record-reference.ts`, `progress-center.ts` y `src/main.ts`.

Analítica/contexto: `src/assistant/progress-analytics.ts`, `exercise-history.ts`, `record-context.ts` y `workout-agents.ts`.

Pruebas: `e2e/live-workout.spec.ts`, `tests/live-workout.test.mjs` y ampliaciones en `backup`, `training`, `exercise-history` y `progress-analytics`. Documentación, roadmap, benchmark y evidencias en `docs/live/`.

Se utilizaron agentes reales para motor/temporizadores/persistencia, esquema/analítica, investigación y revisión de accesibilidad; la integración, publicación y validación final se coordinaron en el agente principal.

## Límites reales

- Navegadores móviles suspenden callbacks y pueden silenciar avisos al bloquear o cambiar de aplicación. Al volver se recalcula el tiempo; no hay alarma garantizada ni notificación de fondo.
- El reloj depende del reloj del sistema. Retrocesos se limitan a cero; cambios grandes del reloj pueden requerir revisar los datos. No hay reloj monotónico persistente entre cierres.
- Límites actuales: 20 ejercicios, hasta 50 series por ejercicio, repeticiones 1–100, carga 0–1000 kg, descanso 0–3600 s, historial de 1000 sesiones y hasta cinco horas por sesión archivada. Si se supera el tiempo, el borrador se conserva y el guardado avisa.
- localStorage no ofrece atomicidad entre el historial y el borrador ni bloqueo distribuido entre pestañas. Se verifican versiones y se recuperan escrituras parciales; para uso simultáneo debe mantenerse una sola pestaña de entrenamiento.
- El respaldo activo es un segundo archivo, separado del integral. Los borradores no se mezclan automáticamente.
- La clasificación muscular sigue siendo la del catálogo y requiere revisión anatómica profesional; no se prescriben aumentos de carga.

## Extensión local: segundos por serie

[MR3.2 — duración de planchas](DURATION-PER-SET.md) añade tiempo explícito por serie, conservación de historia anterior, corrección/deshacer y respaldos. Entrada manual; no cronómetro por serie. Sin publicar.

## Cronómetro local por serie

[MR3.3 — cronómetro de planchas](SET-TIMER.md) permite medir y aplicar explícitamente segundos a una serie. Conserva la entrada manual y los registros anteriores. Recupera la medición pausada para revisión; no completa series ni agrega historia automáticamente. Sin publicar.

## Cuenta atrás local y aviso de serie

[MR3.4](SET-COUNTDOWN.md) añade objetivo de cuenta atrás, aviso visual y sonido/vibración opcionales para planchas. Conserva la entrada manual, el cronómetro, la confirmación de actividad y los datos anteriores. Sin publicación ni alarmas garantizadas fuera de la aplicación.

## Avisos de mejor esfuerzo en segundo plano

[MR3.5](BACKGROUND-SERIES-ALERTS.md) añade activación explícita de notificaciones del sistema por visita. Solo para vencimientos recientes y persistidos por la editora, sin completar actividad. El sistema puede suspender o silenciar la app: no hay alarma garantizada con el teléfono bloqueado o la página cerrada. Datos y modo offline conservados; sin publicar.

## Material antes de comenzar

[MR3.6](EQUIPMENT-READINESS.md) enumera el equipo de la sesión preparada y de cada ejercicio/alternativa, incluyendo banco y soportes cuando corresponden a la variante. Los planes e historiales anteriores conservan sus prescripciones e IDs. No se infiere inventario ni se eliminan ejercicios del plan por el perfil. Sin publicar.

## Repeticiones por lado

[MR3.7](REPETITIONS-BY-SIDE.md) permite declarar ambos lados iguales, solo izquierdo o solo derecho en las cuatro variantes incluidas. Ausencia de modalidad conserva el conteo anterior. Series y cargas no se duplican; solo las repeticiones de `each` suman ambos lados. Completar/confirmar, recuperación y repetición conservan esa declaración. Récords convencionales no mezclan modalidades. Sin publicar.

## Consulta de marcas por modalidad

[MR3.8](LOAD-MODE-ANALYTICS.md) incorpora gráfica y récords independientes en Progress. El resumen lateral de Live remite a ese centro; no mezcla modalidades ni calcula otra versión de las marcas. Los registros realizados se conservan. Sin publicar.

## Revisión explícita del cierre

[MR3.9](LIVE-SESSION-REVIEW.md) muestra todas las series configuradas y cuáles se incluirán, con acceso a la primera pendiente por ejercicio. La confirmación se desactiva si no hay ninguna completada. Conserva cierre parcial, reloj y guardado existentes; no marca actividad automáticamente. La vista finalizada resume ese cierre, mientras las correcciones posteriores se consultan en historial. Sin publicar.


### Portabilidad de canceladas — MR2.2 (local)

El respaldo Live permite conservar y restaurar la sesión cancelada sin convertirla en entrenamiento completado ni arrancar el reloj. Etiquetas «Descargar sesión» y «Restaurar sesión», resumen de estado y destino revisado. [Uso y límites](CANCELLED-SESSION-PORTABILITY.md). Sin publicar.


### MR2.4 — Guardado pendiente de Live (local)

[Reintento explícito](LIVE-SAVE-RETRY.md) permite persistir cambios que siguen en memoria, sin volver a editar o archivar. Verifica revisión/propiedad; no promete resolver cuotas ni conservar memoria al recargar. Sin publicar.
