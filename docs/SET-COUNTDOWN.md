# Cuenta atrás y aviso de serie — MR3.4

11 de diciembre de 2026. Entrega local, sin publicación. Amplía el [cronómetro de planchas](SET-TIMER.md), conservando la entrada manual y los registros anteriores.

## Experiencia

En una serie pendiente de Plancha o Plancha lateral que ya use segundos, **Cuenta atrás con aviso** permite elegir un objetivo entero entre 1 y 3600 s. Se propone el valor actual de esa serie, sin cambiarlo. Son límites técnicos del formato; no una recomendación de entrenamiento. El cronómetro ascendente anterior sigue disponible.

Solo hay una medición pendiente por entrenamiento. Debe estar en curso para iniciarla. El objetivo se fija al iniciar y no cambia al editar la duración realizada. Pausar la cuenta o el entrenamiento conserva el restante; reanudar el entrenamiento no arranca la cuenta automáticamente. Reiniciar conserva el objetivo y crea una nueva ejecución, pausada, con nueva identidad de aviso.

El contador restante redondea hacia arriba mientras queda una fracción de segundo, evitando mostrar cero antes del final. Al llegar a cero se detiene, destaca el aviso visual y conserva separados **objetivo**, **transcurrido** y **duración realizada**. No completa una serie, añade historia ni inicia descanso automáticamente.

**Usar tiempo medido** aplica los segundos transcurridos, truncando fracciones como el cronómetro existente. Puede usarse antes de cero para registrar solo lo realizado y retirar ese aviso pendiente. Después hay que completar la serie y confirmar la sesión con el flujo habitual. Descartar conserva la duración manual. El objetivo inválido de un formulario de cuenta atrás abandonado no bloquea el registro manual.

## Aviso opcional

El aviso visual no requiere activar sonido. **Aviso de fin de serie → Activar sonido de series** habilita, para esa visita, un intento breve de sonido y vibración cuando las APIs y el dispositivo lo permitan. Es independiente del aviso de descanso. No se reproduce un sonido al activar el control; no solicita permisos de notificaciones ni registra un servicio de alarmas.

El sonido se habilita desde una acción del usuario y se intenta solo si el contexto de audio está en ejecución. Si está bloqueado, falta la API o falla la vibración, se conserva el aviso visual. Esto sigue las restricciones de [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) y el alcance condicional de [Navigator.vibrate](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate), consultados el 11 de diciembre de 2026. No se promete sonido audible ni vibración efectiva en todos los navegadores.

No se programan sonidos para reproducir después. Al volver de otra pantalla o pestaña cuyo objetivo ya venció, se muestra el final sin una alarma sonora atrasada. La preferencia no se guarda en entrenamiento ni respaldo y se desactiva al recargar. Los navegadores pueden detener o retrasar la actividad en segundo plano; la [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) permite detectar visibilidad, no garantizar alarmas del sistema. No sustituye una alarma de iPhone con pantalla bloqueada.

## Datos e integridad

Extensión opcional del `setTimer` de `fitfinder.live.v1`:

```json
{
  "exerciseId":"ex-18",
  "setId":"identificador-de-serie",
  "elapsedMs":5000,
  "runningSince":null,
  "targetSeconds":5,
  "alarmId":"identificador-de-ejecucion",
  "noticeHandled":true
}
```

`targetSeconds` ausente sigue significando cronómetro ascendente. Una cuenta atrás exige objetivo válido e identidad no vacía. Se rechazan metadatos parciales, duración acumulada superior al objetivo o una marca de aviso en un estado incompatible. No se convierten automáticamente cronómetros ni datos anteriores.

El contador deriva de marcas temporales, no de restar un segundo por intervalo. Se actualiza visualmente con el ciclo existente; no es un sistema de tiempo real estricto. El transcurrido de una cuenta atrás se limita al objetivo y nunca se vuelve negativo el restante.

Solo la editora actual puede procesar el final. El marcador `noticeHandled` se confirma mediante las guardas de propiedad e instantánea antes del intento de sonido; indica aviso procesado, **no sonido oído ni ejercicio realizado**. Evita repetirlo en instancias actualizadas después de una recarga o traspaso. Si el guardado falla por cuota, se mantiene el estado visual y borrador, con advertencia; no se intenta sonido sin confirmar el marcador en disco. No es una garantía universal de entrega o transacción con hardware.

Una copia activa conserva objetivo, milisegundos e identidad, detenidos. Restaurar no descuenta el intervalo entre exportar e importar ni emite una alarma automáticamente. Al recargar una medición en curso, puede incluirse el tiempo hasta reabrir, limitado al objetivo; queda pausada para revisión. Una cuenta ya vencida no se reanuda: hay que aplicar, descartar o reiniciar explícitamente.

Los respaldos anteriores se siguen leyendo. Los nuevos campos permanecen solo en el borrador de Live; historial, PDF, analítica y respaldo integral conservan los segundos realizados de MR3.2. El objetivo y la preferencia de sonido no se copian al repetir una sesión. No se modifica una rutina o registro previo al iniciar o llegar a cero. Antes de una futura publicación deben cerrarse clientes antiguos según [Write Access](WRITE-ACCESS.md); no se promete que versiones anteriores entiendan estas extensiones.

## Accesibilidad y alcance

Contador con `role="timer"` y `aria-live="off"`; el estado de finalización se anuncia una vez mediante el estado existente, sin anunciar cada segundo; el aviso no recibe foco automáticamente. Alto contraste, movimiento reducido, 320 px y operación sin red comprobados con navegadores aislados.

Al tabular a un control del panel, el desplazamiento evita que la barra inferior lo tape. El ajuste distingue teclado de puntero para no mover un botón durante el clic. En el WebKit del entorno se usa Option-Tab para incluir botones, coherente con las [opciones de navegación de Safari](https://support.apple.com/guide/safari/keyboard-shortcuts-and-gestures-cpsh003/mac); no se alteraron ajustes de la Mac.

Sin VoiceOver. WebKit móvil es emulación, no una prueba física de iPhone. No se reintroducen pruebas físicas de teclado, rotación o pinza previamente omitidas. No hay notificaciones de sistema, avisos garantizados en segundo plano, detección de postura ni prueba fisiológica de que se haya mantenido la plancha. La revisión profesional y la validación observada de usuarios siguen pendientes.

[Capturas, pruebas, comandos y archivos](countdown/VALIDATION.md). Sin dependencias nuevas, proveedores, costos externos ni publicación.
