# MR3.6 — Validación local

11 de diciembre de 2026 · sin publicar · base `7fc5255`.

| Comprobación | Resultado |
|---|---|
| `npm test` | 211/211; sin fallos, reintentos ni omisiones |
| `npm run build` | TypeScript, Vite y generación offline correctos |
| `npm run check:resources` | Presupuestos conservados, sin aumentar límites |
| `npx playwright test` | 248/248, sin reintentos ni omisiones; 2,1 min |
| Pruebas de rendimiento | 6/6; 7,4 s; laboratorio local |
| JS inicial gzip | 49.421 / 50.000 bytes |
| CSS inicial gzip | 21.435 / 22.000 bytes |
| Descarga offline explícita | 102 recursos; 2.561.818 bytes; versión `9ee918a4975d0042` |
| `git diff --check` | Correcto |

## Casos nuevos

Cuatro pruebas unitarias de inventario/taxonomía, inferencia de barra fija, filtros secundarios, propuestas y alternativas. Una prueba del gateway valida que no se envía ni acepta remo con banco para un perfil de solo mancuernas, conserva el perfil original y admite la selección explícita de las ocho opciones. Transporte controlado; sin credenciales reales ni llamadas externas.

Cinco escenarios nuevos × Chromium escritorio y WebKit iPhone 13 emulado:

1. Barra fija/pesas, banco y requisitos de press de banca; modal a 320 px, alto contraste, movimiento reducido y Escape con retorno de foco.
2. Perfil de solo mancuernas no recibe remo con banco. Perfil/historial/plan/favoritos iguales antes y después de consulta, propuesta vacía y recarga.
3. Añadir banco explícitamente habilita remo. Historial intacto, exportación y restauración en otro contexto conservan perfil/sesiones y sobreviven recarga.
4. Plan anterior con dominadas conserva sus repeticiones; Live muestra barra fija antes de comenzar sin cambiar datos principales.
5. Quitar banco después de generar impide guardar la propuesta pendiente incompatible y conserva el plan/historial anteriores.

La regresión existente conserva edición/deshacer, agenda, Progress/Body, perfiles, copia integral, escrituras entre pestañas, planchas, cuentas atrás/avisos y modo offline.

## Revisión visual real

Navegador integrado en origen local nuevo `http://127.0.0.1:5203/`. Filtro Banco → cuatro resultados → detalle de Press de banca. Se verificó material visible y legible, sin desbordamiento, sin escribir perfiles ni actividad en esta vista. No se tocó la instalación publicada ni los datos personales de otras vistas previas.

![Ficha real en el navegador integrado](preview-desktop.jpg)

Capturas de pruebas aisladas: [ficha Chromium a 320 px](detail-chromium-desktop.png), [ficha WebKit a 320 px](detail-webkit-mobile.png), [plan anterior preparado en Chromium](prepared-chromium-desktop.png), [preparación en WebKit](prepared-webkit-mobile.png). Estos datos son sintéticos. Se conservaron desde HEAD las capturas/PDF históricos que la regresión regenera.

## Alcance y límites

Sin migraciones ni dependencias nuevas, sin publicación, contratos ni costos. Las opciones nuevas no son compatibles por necesidad con clientes anteriores: un importador antiguo puede rechazarlas sin que esta etapa prometa compatibilidad inversa. Se conserva el valor legado `Barra`; no se añade banco/fija al perfil por inferencia.

La prueba móvil es emulada; no se repitieron teclado virtual, rotación o pinza físicos omitidos por la usuaria. Sin VoiceOver. No acredita revisión profesional de técnica/anatomía, validación de montaje físico, funcionamiento de un proveedor real o beta observada. Las instrucciones siguen siendo orientativas. Próximos pendientes en [alcance MR3.6](../EQUIPMENT-READINESS.md).

## Archivos de implementación

- `src/types/exercise.ts`, `src/data/exercises.ts`: opciones, etiquetas y requisitos por variante.
- `src/filter-exercises.ts`, `src/assistant/orchestrator.ts`, `src/assistant/workout-agents.ts`, `server/workout.mjs`: descubrimiento y elegibilidad.
- `src/components/filters.ts`, `assistant-panel.ts`, `body-intelligence.ts`, `exercise-card.ts`, `exercise-detail.ts`, `training-hub.ts`, `live-workout.ts`: presentación y confirmación.
- `src/styles/premium.css`: legibilidad de notas de material.
- `tests/equipment.test.mjs`, `tests/gateway.test.mjs`, `tests/catalog.test.mjs`, `e2e/equipment.spec.ts`: pruebas y carga de módulos relacionados.
- Documentos de alcance, roadmap, preparación comercial, revisión de contenido, Live y esta carpeta: seguimiento y evidencia.
