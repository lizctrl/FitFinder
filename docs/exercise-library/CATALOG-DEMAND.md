# Catálogo bajo demanda — preparación del siguiente lote

15 de diciembre de 2026. Base publicada: `7a6c1a5`. Esta optimización es local y no añade ejercicios: se conservan las 30 fichas, instrucciones, descripciones, fuentes, imágenes y todos los IDs. No cambia esquemas, localStorage ni datos personales. R7 permanece como último paso personal; correo/suplencia y revisión profesional pendientes.

## Qué cambia

El arranque utiliza `src/data/catalog-index.ts`: identidad, filtros, músculos, equipo y recursos visuales. Las descripciones e instrucciones pasan a tres módulos de diez fichas cada uno, descargados al abrir un detalle. Búsqueda en español/inglés/alias/patrón permanece disponible inmediatamente. Rutinas, Live, Progress/Body y PDF utilizan el índice; al consultar instrucciones desde cualquiera de esas pantallas se solicita el mismo detalle completo.

`src/data/exercises.ts` sigue siendo la fuente editorial única, íntegra y compatible con la API y el paquete de revisión. `node scripts/build-catalog-runtime.mjs` genera el índice y los lotes; `--check` detecta contenido desactualizado, archivos inesperados e IDs duplicados. Build y `review:check` lo exigen sin regenerar silenciosamente. Los tipos distinguen resumen y ficha completa: ninguna pantalla recibe instrucciones vacías simuladas.

El cargador comparte solicitudes, conserva módulos descargados en la sesión, rechaza IDs ausentes y permite reintentar fallos. El estado accesible comunica la carga. Escape o una selección posterior invalidan respuestas antiguas; cancelar no modifica datos. Un fallo informa junto a los avisos existentes y devuelve el foco. Un reintento exitoso retira únicamente el aviso de ese fallo.

La preparación offline explícita incorpora **todos** los módulos de contenido generados, aunque nunca se hayan abierto sus fichas. No se convierte el uso normal en una descarga de todos los lotes. PDF sigue bajo demanda y conserva su política offline anterior; no se promete exportación PDF offline si su módulo no se ha cargado.

## Medición comparable

Build de producción, Node22.24.0/npm10.9.9, gzip estimado por `check:resources`; no es tráfico real ni una medición de velocidad en un dispositivo físico.

| Recurso | Base publicada | Candidato local | Límite conservado |
| --- | ---: | ---: | ---: |
| JS inicial gzip, incluyendo imports estáticos | 48,428 B | 45,789 B | 50,000 B |
| CSS inicial gzip | 21,139 B | 21,139 B | 22,000 B |
| Margen JS | 1,572 B | 4,211 B | — |
| Preparación offline | 137 recursos / 2,947,848 B | 140 recursos / 2,950,800 B | 4,000,000 B |

Ahorro inicial: **2,639 B / 5.45 %**; margen JS aproximadamente2.68veces mayor. Cada módulo de diez instrucciones cuesta1,210/1,268/1,224 B gzip y solo se solicita al necesitarlo, salvo la descarga offline voluntaria. No se elevaron presupuestos, cambiaron dependencias ni comprimieron imágenes. El total offline sube2,952 B por la infraestructura y los módulos separados: la mejora corresponde al arranque, no a una reducción de todos los recursos.

## Validación y evidencias

- 315 pruebas de lógica aprobadas con Node22, incluyendo reconstrucción exacta de las30 fichas desde índice+lotes, deduplicación, fallo/reintento, ID inexistente y ausencia de mutaciones en resúmenes.
- 14 casos dirigidos de navegador en Chromium y WebKit móvil emulado, seguidos de8 casos finales de carga diferida y capturas estables con movimiento reducido. Ningún lote se solicita al abrir el catálogo; abrir dos fichas del mismo lote reutiliza el módulo. Fallo y reintento, cancelación con respuesta lenta y todas las fichas offline se comprueban en contextos nuevos.
- Circuito sintético existente: biserie con nuevos IDs, PDF, Live, historial anterior intacto, Progress y exportación/restauración. No es la prueba guiada con la propietaria.
- TypeScript/build, recursos, generación reproducible y paquete profesional vigentes. [Logs dirigidos y capturas reales](catalog-demand/). Inspección adicional en navegador integrado local5199: ficha Peso muerto rumano, ilustración, texto, instrucciones y controles conservados. Sin pruebas físicas ni VoiceOver.
- La puerta completa **posterior al commit** deja su SHA, resultado, comandos, hashes y versiones en `validation-results/release/report.json`. Los resultados dirigidos anteriores no sustituyen ese recibo. El recibo previo de7a6c1a5 es histórico respecto de esta optimización.

## Archivos principales

- `scripts/build-catalog-runtime.mjs`, `src/data/catalog-index.ts`, `src/data/catalog-content.ts` y `src/data/catalog-content/batch-*.ts`: generación y división del contenido.
- `src/services/exercise-content.ts`, `src/main.ts`: carga, solicitudes vigentes, errores y reintentos.
- `src/types/exercise.ts` y consumidores: contrato de resumen separado de ficha completa; sin cambios de lógica en las pantallas que solo precisan identidad/métricas.
- `scripts/build-offline.mjs`, `scripts/build-review-kit.mjs`, `package.json`: conservación offline, integridad y vigencia.
- `tests/catalog-runtime.test.mjs`, `e2e/catalog-demand.spec.ts`: compatibilidad y comportamiento real de carga.
- `.gitignore`: videos y recibos locales de publicación conservados como artefactos, sin incorporarlos a la app.

## Próximo paso y límites

La base permite seguir añadiendo contenido editorial en lotes de diez sin incluir sus instrucciones en el arranque. **No demuestra que150 fichas completas quepan en los presupuestos actuales**: nombres, alias, metadatos, texto alternativo y filtros siguen en el índice inicial. Medir cada lote; antes de agotar el margen, evaluar división del índice y metadatos por pantalla, manteniendo registro compacto de IDs/medición. No crear120 fichas ficticias para simular catálogo real ni subir límites. Mantener pendientes las10 ilustraciones femeninas/28masculinas y las210 áreas profesionales; no se adquirieron licencias ni nuevas fuentes en esta etapa.

Publicación nueva no autorizada. No push ni cambios remotos. La etapa anterior sí se publicó/verificó como7a6c1a5 por autorización separada; eso no publica esta optimización.
