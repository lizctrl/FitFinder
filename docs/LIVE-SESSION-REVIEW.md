# MR3.9 — Revisar el cierre de una sesión

11 de diciembre de 2026 · local, sin publicar · base `a803818`.

## Prioridad y hallazgo

El roadmap mantiene MR3: una primera sesión comprensible, con preparación, registro, revisión y confirmación. Tras completar equipamiento y modalidades de conteo, el cierre de Live mostraba solo el desglose de series completadas. Los ejercicios sin ninguna serie realizada desaparecían de ese resumen, sin un inventario explícito de lo que quedaría fuera. Además, el botón de confirmación parecía disponible aunque no hubiera una sola serie para guardar; el store rechazaba ese intento.

Esta etapa mejora el circuito existente, sin añadir otro registro ni otro proceso de entrenamiento.

## Experiencia

**Revisar y finalizar** conserva el resumen de cargas, repeticiones, segundos y modalidades, y añade **Qué pasará al guardar**:

- Cantidad de series que se incluirán frente al total configurado en esta sesión.
- Cantidad pendiente que no se incluirá, sin completar ni inferir actividad.
- Una tarjeta por ejercicio, incluidos los que tienen cero series completadas.
- Acceso a la primera serie pendiente de cada ejercicio, o a la primera serie si ya están todas completadas. Vuelve al ejercicio correcto y coloca el foco en su campo, sin escribir datos por navegar.
- Indicación de si el reloj continúa durante la revisión o está pausado. Revisar no cambia automáticamente su estado.

**Confirmar y guardar sesión** sigue siendo la misma confirmación. Está desactivada cuando no hay series completadas, con el alcance del guardado asociado mediante descripción accesible. No se añade un consentimiento, checkbox ni ventana extra. **Seguir entrenando** sigue disponible.

Se puede cerrar una sesión parcial: solo las series marcadas como completadas entran al historial. Las pendientes se identifican antes de confirmar; el plan original no se recorta. Después del cierre se muestra el desglose de inclusión sin botones que intenten modificar esa sesión finalizada.

La vista finalizada es una fotografía del cierre almacenada en Live, no un segundo historial ni una proyección de correcciones posteriores. El historial y Progress siguen siendo los lugares para consultar, corregir y deshacer registros realizados. Una futura sesión preparada conserva el comportamiento de reemplazo del borrador Live existente; esta etapa no promete guardar indefinidamente las series pendientes.

## Conservación de datos

No se modifica ningún store, schema, clave, formato de respaldo ni cálculo de entrenamiento. El componente proyecta las banderas `completed` y los IDs de las series de Live, sin convertir notas, repeticiones, lados o segundos. Navegar a una serie desde la revisión no cambia su estado, valor o revisión persistida.

La confirmación conserva el pipeline existente: escritor exclusivo, snapshot, validación, guardado idempotente, gestión de cuota y recuperación. Un cronómetro por serie pendiente sigue impidiendo finalizar hasta aplicarlo o descartarlo. Los perfiles, rutinas, agenda, historial anterior y formatos agregados permanecen intactos. Se mantienen corrección, cancelación y deshacer del historial.

No se pausa ni reanuda automáticamente por revisar. Si el entrenamiento sigue corriendo, la duración activa final puede incluir el tiempo de revisión hasta confirmar o pausar explícitamente. No se identifica ese tiempo como ejecución de una serie ni se completa una serie a partir del reloj.

## Aceptación y límites

1. Cero series realizadas: desglose visible, confirmación desactivada y sin nuevo registro.
2. Sesión parcial: aparecen todos los ejercicios, exclusiones claras y acceso a pendientes por ID; guardar incluye solo lo completado.
3. Modalidad por lado y duración permanecen iguales al recorrer la revisión y confirmar.
4. Sesión completa: sin falsas exclusiones, vuelta al ejercicio sin mutar el borrador.
5. Teclado/foco, 320 px, alto contraste, movimiento reducido y funcionamiento offline conservados.
6. Historial anterior y recarga preservados; sin publicación ni dependencias nuevas.

No certifica técnica, esfuerzo, anatomía o que una repetición se haya ejecutado físicamente. Revisión profesional y observación de usuarios continúan pendientes. La siguiente inversión es consolidar esa validación de MR3 y su guion de pruebas, no abrir funcionalidades sociales, pagos o integraciones. No se invitó a participantes ni se inventaron métricas de activación. Sin VoiceOver ni nuevas pruebas físicas omitidas por la usuaria.

[Evidencia y resultados](live-review/VALIDATION.md).
