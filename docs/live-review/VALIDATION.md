# MR3.9 — Validación local del cierre de sesión

11 de diciembre de 2026 · base `a803818` · sin publicar.

| Comprobación | Resultado final |
|---|---|
| `npm test` | 226/226, sin fallos ni omisiones |
| `npm run build` | TypeScript, Vite y generación offline correctos |
| `npm run check:resources` | Límites conservados |
| `npx playwright test` | 276/276; Chromium escritorio y WebKit iPhone 13 emulado; sin reintentos ni omisiones; 2,3 min |
| Rendimiento | 6/6; 6,9 s; laboratorio local |
| JS inicial gzip | 49.741 / 50.000 bytes |
| CSS inicial gzip | 21.467 / 22.000 bytes |
| Descarga offline explícita | 105 recursos, 2.572.828 bytes; versión `7f9c9461991e9387` |
| `git diff --check` | Correcto |

## Pruebas nuevas

Cinco recorridos × dos motores:

1. Revisión vacía de nueve series: exclusiones visibles, guardar desactivado, reloj explicado y retorno al ejercicio temporal con foco correcto. Borrador igual y sin historia nueva.
2. Cierre parcial de tres ejercicios: tarjetas de todos, incluidos cero realizados; navegación sin escritura; confirmación guarda únicamente tres series completadas con sus repeticiones, modalidad por lado y segundos. El registro anterior permanece igual y la recarga conserva el resultado.
3. Primera serie pendiente identificada correctamente después de completar la primera; editar/completar otra serie actualiza el siguiente resumen y su exclusión singular.
4. Sesión completa: no anuncia pendientes, permite revisar el ejercicio sin cambiar el borrador.
5. Revisión y retorno con Enter a 320 px, alto contraste, movimiento reducido y sin red. No se crea actividad por navegar.

No se añadieron unitarias que reproduzcan un simple conteo de banderas: no hay un nuevo cálculo de entrenamiento ni un store distinto. La suite existente sigue validando modelos, volúmenes, modalidades, tiempo, cuotas, conflictos, respaldos y correcciones. La comprobación nueva se hace en el recorrido real que utiliza esos modelos.

## Revisión visual real

Navegador integrado en origen independiente `http://127.0.0.1:5206/#live-workout`. Sesión sintética «QA · revisión antes de guardar»: Sentadilla, Remo y Plancha, nueve series configuradas, una marcada como completada y ocho pendientes. Se pausó explícitamente antes de revisar; no se confirmó un registro de historial. Se verificó la persistencia de ese borrador al recargar y el desglose de exclusiones en la copia final.

![Revisión real del cierre parcial](preview-desktop.jpg)

Capturas de pruebas aisladas: [parcial Chromium](partial-chromium-desktop.png), [parcial WebKit](partial-webkit-mobile.png), [offline Chromium a 320 px](offline-chromium-desktop.png), [offline WebKit a 320 px](offline-webkit-mobile.png). Datos exclusivamente QA, sin escrituras en producción o en otras vistas locales de la usuaria.

## Incidencia de la ejecución y resultado final

Durante la primera regresión general se regeneró el build antes de terminar dos pruebas de pestañas. El diálogo diferido de edición ya no pudo cargar sus módulos de aquella compilación y esas pruebas fallaron; el guardado permaneció protegido. No se relajaron aserciones ni se añadieron reintentos. Se repitió toda la suite con el build final fijo y se obtuvo 276/276. La tabla anterior corresponde a esa ejecución final, posterior al ajuste del texto de inclusión. No presentar la ejecución invalidada como aprobada.

## Archivos modificados

- `src/components/live-review-coverage.ts`: proyección de inclusión/exclusión y accesos por identidad de serie.
- `src/components/live-workout.ts`: integración en resumen, retorno con foco y confirmación desactivada sin series realizadas.
- `src/components/live-workout.css`: tarjetas responsive y estado desactivado en alto contraste.
- `e2e/live-review.spec.ts`: nuevos recorridos de cierre y conservación.
- `docs/LIVE-SESSION-REVIEW.md`, `MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `LIVE-WORKOUT.md` y esta carpeta: alcance, evidencia y límites.

Se conservaron desde HEAD las capturas/PDF históricos regenerados por los tests. No se cambiaron stores, formatos, datos de catálogo, dependencias, claves de almacenamiento, servicios o presupuestos.

## Límites pendientes

La vista finalizada resume el cierre de Live; las correcciones posteriores se consultan en el historial. El reloj conserva su comportamiento: continúa al revisar si no se pausa explícitamente. No se ejecuta actividad ni se estima esfuerzo por una bandera de completado.

No se usó VoiceOver ni se repitieron teclado virtual, rotación o pinza físicos omitidos por la usuaria. WebKit es emulación, no prueba de iPhone físico. Revisión profesional de contenido/convenciones, observación con usuarios y validación de mercado pendientes. No se publicó ni se invitó a participantes.
