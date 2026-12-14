# MR3.21 — Cancelar preparación de un entrenamiento

14 de diciembre de 2026. Implementación local, sin publicar.

## Problema y recorrido

Diseña un entrenamiento podía dejar el botón de preparación bloqueado mientras cargaba el módulo o esperaba al proveedor opcional. El usuario no disponía de una salida explícita. Después de MR3.20, se mantiene la coherencia del contexto y se añade control de esa espera.

1. En Mi espacio, abre **Diseña un entrenamiento** y pulsa **Preparar entrenamiento**.
2. Mientras está pendiente, aparece **Cancelar preparación**. En el motor local suele terminar tan rápido que no es necesario cancelarlo.
3. Cancelar retira ese intento, oculta su propuesta pendiente y habilita inmediatamente otra preparación. Mantiene la búsqueda y el modo elegidos. El aviso explica que los planes no cambiaron; foco y desplazamiento vuelven al botón, con aviso visible.
4. Puedes cambiar criterios y preparar de nuevo. Una respuesta o error del intento cancelado no reemplaza la propuesta nueva ni altera sus controles.
5. Una propuesta ya preparada se revisa y guarda como antes. El control de cancelación de espera deja de mostrarse al finalizar, fallar o cancelar.

No es Cancelar entrenamiento de Live. No pausa relojes, cancela una sesión activa, registra actividad o elimina planes. Al iniciar una nueva preparación se reemplaza explícitamente la referencia del borrador anterior, como en MR3.20; cancelar esa espera no restaura una propuesta anterior de forma implícita.

## Contrato y conservación

Cada intento tiene su propio AbortController. La interfaz ignora cualquier continuación que no corresponda al intento vigente, tanto antes de ejecutar el módulo cargado como después del resultado/error/finalización. Así, un intento antiguo no habilita el botón ni oculta Cancelar mientras hay otro pendiente.

El adaptador híbrido acepta una señal opcional compatible con sus llamadas anteriores. Una cancelación explícita aborta el transporte y rechaza el resultado, sin crear una alternativa local. Comprueba también cancelación tras recibir respuesta y leer JSON. El plazo de 20 segundos del cliente conserva su alternativa local ante vencimiento/fallo ordinario; limpia temporizador y enlace de señal al terminar. Las validaciones de profesional/IDs/material/tiempo y el contexto MR3.20 se mantienen.

No se añade almacenamiento, esquema, dependencia, CSS, endpoint o llamada automática al proveedor. Cancelar no escribe en ninguna colección; los datos existentes y el origen personal 5211 no se usan en las pruebas. Proveedor y cuenta siguen sin activar por esta etapa. Offline mantiene su motor local y módulos ya incluidos; no se ofrece IA remota sin red.

## Límites

Abortar es un intento de detener la comunicación del navegador. No revoca un envío ya realizado, ni garantiza la interrupción del servidor/proveedor, ni evita cómputo o cargos ya incurridos. Si el transporte ignora el aborto, la interfaz igualmente descarta su resultado, pero no representa un mecanismo de control de gasto. Navegar dentro de la app no cancela automáticamente; el control es explícito. No se interrumpe el cálculo local síncrono una vez ejecutándose; es una selección breve de catálogo.

No se ha realizado evaluación con un proveedor real, teléfono físico o VoiceOver. La prueba guiada y revisión profesional permanecen pendientes. No constituye aprobación comercial ni habilita servicios externos.

## Evidencia y archivos

[Validación y capturas reales](preparation-cancellation/VALIDATION.md).

Código: `src/components/training-hub.ts`, `src/assistant/hybrid.ts`. Pruebas: cinco casos nuevos en `tests/training.test.mjs`, `e2e/preparation-cancellation.spec.ts`. La huella del review kit añade explícitamente `hybrid.ts` mediante `scripts/build-review-kit.mjs`; kit regenerado sin aprobaciones humanas. Seguimiento actualizado en roadmap, preparación comercial y arquitectura de IA.
