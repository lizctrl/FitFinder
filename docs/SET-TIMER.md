# Cronómetro por serie de plancha — MR3.3

Ampliación posterior: [MR3.4](SET-COUNTDOWN.md) añade cuenta atrás y aviso opcional. Este documento conserva el alcance del cronómetro ascendente.

11 de diciembre de 2026. Entrega local, sin publicar. Amplía [segundos por serie](DURATION-PER-SET.md); no cambia su significado ni interpreta datos anteriores como tiempo.

## Recorrido

1. Preparar una plancha en segundos e iniciar el entrenamiento. Las planchas antiguas en repeticiones conservan su formato; requieren la preparación explícita en segundos ya existente para usar el cronómetro.
2. En una serie pendiente, elegir **Iniciar cronómetro**. Hay un único cronómetro por entrenamiento. Iniciarlo termina el descanso anterior, sin cambiar la duración manual ni completar una serie.
3. Pausar/continuar el cronómetro según lo realizado. Pausar el entrenamiento también lo pausa; reanudar el entrenamiento **no** vuelve a arrancarlo automáticamente.
4. Elegir **Usar tiempo medido**: aplica segundos enteros a esa serie y retira el cronómetro pendiente. Trunca fracciones únicamente en este paso: 14,25 s se registran como 14 s. Menos de un segundo no reemplaza el valor existente. El formato admite hasta 3600 s; no es una recomendación de entrenamiento.
5. Revisar el valor, completar la serie y, al finalizar el entrenamiento, confirmar el registro con el flujo existente. Aplicar tiempo por sí solo no completa la serie, inicia descanso ni añade historia.

Reiniciar a cero o descartar requiere abrir sus controles explícitos; no modifica la duración manual guardada ni la historia. Con una medición pendiente se bloquea completar/finalizar y quitar o sustituir su serie. Cambiar de ejercicio ofrece volver a la serie cronometrada; Revisar y finalizar vuelve a sus controles, sin perder tiempo pendiente. Las notas, cargas y segundos manuales siguen disponibles.

## Persistencia y recuperación

Campo **opcional** `setTimer` en `fitfinder.live.v1`, sin cambiar claves ni migrar datos anteriores:

```json
{"exerciseId":"ex-18","setId":"identificador-de-serie","elapsedMs":5250,"runningSince":null}
```

Se valida identidad de ejercicio/serie, duración temporal, serie pendiente, estado compatible, milisegundos finitos enteros acotados y fecha de inicio válida. Una referencia huérfana, estado imposible o cronómetro ilegible protege el original en vez de reiniciarlo silenciosamente. Sin el campo, las sesiones anteriores se leen igual.

El contador se calcula con marcas de tiempo y tramos pausados; el intervalo visual solo repinta. No escribe localStorage cada medio segundo. Todas las acciones usan las guardas de escritor, revisión e instantánea existentes. Una lectora puede consultar/exportar; no interrumpe ni aplica un cronómetro ajeno. Una pestaña obsoleta no reemplaza una medición más reciente tras traspasar edición.

Mientras la sesión y el cronómetro estén en curso, el tiempo transcurre aunque se cambie de vista o el navegador deje de repintar. **Al recargar, se conserva el tiempo hasta reabrir y el cronómetro queda pausado.** Ese intervalo puede incluir tiempo sin entrenar: la recuperación pide revisar el valor antes de aplicarlo. No se registra ni se completa automáticamente. Sigue sujeto a cambios del reloj del dispositivo y al límite técnico de una hora.

El respaldo de Live toma una copia detenida de ambos relojes y del descanso, sin pausar la visita de origen. Restaurar conserva esos milisegundos, sin sumar el tiempo entre exportar e importar. El respaldo integral sigue incluyendo únicamente sesiones confirmadas; no sustituye la copia de Live. Una cuota bloqueada conserva el borrador y advierte que hay que descargarlo antes de cerrar.

El historial recibe únicamente `durationSeconds` cuando se confirma una serie realizada. El cronómetro no se añade al historial, a rutinas, al PDF ni se repite desde una sesión anterior. PDF, corrección/deshacer, métricas y respaldos integrales siguen usando los segundos explícitos de MR3.2. La repetición copia la duración realizada y deja todas las series pendientes, sin cronómetro iniciado.

## Diseño, accesibilidad y límites

Contador con rol `timer`, `aria-live="off"` y foco disponible: no anuncia cada segundo. Las acciones informan su resultado mediante el estado existente. Al iniciar/pausar se mantiene el foco en la medición; al aplicar vuelve al campo de esa misma serie. Controles de al menos 48 px; contraste forzado, movimiento reducido y reflujo a 320 px comprobados por navegador. Mientras existe medición pendiente, el descanso deja de ser fijo para dar espacio al cronómetro; los controles se conservan.

No hay cuenta atrás, objetivo automático, alarma de fin de serie, detección de postura ni prueba de que el ejercicio se haya realizado. No garantiza ejecución o avisos en segundo plano. No se ha probado bloqueo físico de iPhone, rotación o pinza, ni se usó VoiceOver. WebKit móvil es emulación. La revisión profesional de contenido y la validación observada de usuarios siguen pendientes.

Formato aditivo: esta versión lee las sesiones anteriores; no se promete que clientes anteriores comprendan el cronómetro. Antes de una futura publicación deben cerrarse instancias antiguas según [Write Access](WRITE-ACCESS.md). Sin publicación, dependencias nuevas, servicios contratados ni costos externos.

[Capturas, pruebas y archivos](set-timer/VALIDATION.md).
