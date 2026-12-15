# Primer lote de ampliación — 20 a 30 ejercicios

15 de diciembre de2026. Diez variantes nuevas `ex-21`–`ex-30`, conservando íntegramente los20 IDs anteriores. Fuentes individuales consultadas: [tabla de referencias, síntesis y observaciones](BATCH-01-SOURCES.md). La verificación documental de una fuente no acredita revisión profesional de FitFinder.

| ID | Ejercicio | Grupo funcional | Equipo principal |
| --- | --- | --- | --- |
| ex-21 | Sentadilla goblet con mancuerna | Piernas | Mancuernas |
| ex-22 | Prensa de piernas | Piernas | Máquina |
| ex-23 | Extensión de rodillas en máquina | Piernas | Máquina |
| ex-24 | Curl femoral tumbado | Piernas | Máquina |
| ex-25 | Curl femoral sentado | Piernas | Máquina |
| ex-26 | Remo sentado en polea con agarre estrecho | Espalda | Máquina |
| ex-27 | Press de pecho en máquina | Pecho | Máquina |
| ex-28 | Elevación lateral en máquina | Hombros | Máquina |
| ex-29 | Curl martillo con mancuernas | Brazos | Mancuernas |
| ex-30 | Extensión de tríceps en polea con barra | Brazos | Máquina |

No son alias nuevos de fichas anteriores: se distingue implemento, agarre, apoyo o posición. Sentadilla corporal mantiene `ex-01`; curl sentado y tumbado tienen registros diferentes. Polea se clasifica bajo el equipo legado Máquina, con accesorio y postura explícitos en el nombre/pasos; el asiento integral de una máquina no implica un banco independiente. No se cambia el inventario de equipo de ningún perfil.

## Contenido y conteo

Cada ficha nueva incluye español/inglés/alias, descripción e instrucciones breves propias, grupo, músculos declarados, patrón, fuente, fecha y revisión pendiente. Metadatos adicionales contienen secundarios cuando la fuente los identifica. Nuevos patrones: extensión/flexión de rodilla y empuje de piernas. Dificultad Intermedio es una clasificación editorial orientativa, señalada en tarjeta y ficha; no se atribuye a la fuente ni acredita idoneidad individual.

La variante de cada ficha es bilateral simultánea y se registra en repeticiones. Curl martillo `ex-29` especifica una flexión simultánea como una repetición y **carga externa total de las dos mancuernas**. Esta convención solo corresponde al nuevo ID; no reinterpreta los valores de curl de bíceps o de otros registros existentes. No se infieren kg a partir de niveles o escalas de máquina, ni equivalencia mecánica entre aparatos. No se crea una versión unilateral bajo el mismo ID.

Los enlaces de referencia son visibles en la ficha y requieren conexión para abrir el sitio externo. Fuentes/instrucciones propias quedan disponibles localmente; la app no descarga ni incrusta vídeos o imágenes de StrengthLog. El directorio limita reutilización de sus materiales a proyectos no comerciales; esta entrega no presume licencia comercial ni incorpora una copia de sus medios o descripciones completas. Se conservó la observación de una errata de Leg Extension sin replicarla en la ficha.

## Recursos y revisión

Las diez fichas tienen **ilustraciones pendientes para ambos modelos**. El recurso SVG original común es un aviso textual, no una demostración. Tarjeta, detalle, Live y PDF expresan la ausencia; no se usa una ilustración de otro movimiento. Las22 láminas existentes permanecen. El PDF permite exportar estos ejercicios sin intentar decodificar el aviso SVG como una ilustración; conserva biseries, repeticiones, series y descansos.

[Inventario actualizado](inventory.json):30 ejercicios,20 láminas femeninas y2 masculinas;10 femeninas y28 masculinas pendientes. El placeholder tiene origen/hashes y propósito registrados aparte, sin contarlo como lámina. Paquete de revisión reproducible:30 fichas,210 áreas pendientes, cero aprobaciones. La decisión de no contratar revisor permanece vigente; no se presenta el lote como acreditado.

## Integración, datos y rendimiento

Buscador y asistente usan el mismo catálogo/IDs/metadatos; la pasarela valida únicamente los IDs reales del catálogo, sin activar proveedor. Rutinas, grupos, agenda, favoritos, Mi espacio, Live, historial, diario, Progress, Body, PDF y respaldos reciben el catálogo ampliado por las integraciones existentes. No hay una migración de localStorage o una conversión de sesiones. Los planes previos y sus IDs permanecen. El respaldo con nuevos IDs requiere esta versión o posterior; una versión anterior no conoce esos ejercicios. Revertir hosting no restaura datos.

La preparación offline explícita incluye el pequeño aviso SVG y el catálogo, sin nuevos medios pesados. No se amplían presupuestos ni dependencias. El contenido nuevo usa carga diferida de tarjetas ya existente; la arquitectura sigue siendo un catálogo pequeño. Para continuar hacia150, antes de que el JS inicial alcance50KB, separar registro liviano de IDs/medición y fichas/índices por lotes; decidir descarga offline selectiva antes de añadir decenas de láminas. Este lote añade10, deja120 ejercicios hasta el objetivo150 y no simula vídeos, animaciones o revisión profesional.

## Evidencia técnica local

- 14 pruebas dirigidas de catálogo/metadatos/legado/ilustraciones/paquete de revisión aprobadas con Node22. El contrato exacto de los20 anteriores se conserva y se comprueba aparte de las expectativas nuevas30/210.
- 34 casos dirigidos de navegador (lote, modelos, contenido, diseño y PDF), en Chromium y WebKit emulado; repetición final del lote tras ajustes visuales. [Capturas/PDF reales](batch-01/).
- Nuevo escenario sintético de biserie: `ex-21`8rep×10kg y `ex-29`10rep×10kg, una serie cada uno;180kg·rep nuevos. Sumado al legado de160, Progress muestra340 y4series; respaldo/restauración conserva ambas sesiones y la anterior íntegra. No es una prescripción.
- Offline con catálogo30, marcador decodificado, modelo visual, teclado/320px/colores forzados. Pruebas previas de PNG/WebP conservadas para las20 fichas ilustradas; nuevas fichas verifican que no se inventan variantes de imagen.
- TypeScript/build, recursos, inventario y paquete de revisión verificados. El recibo completo posterior al commit identifica el candidato exacto en `validation-results/release/report.json`; las ejecuciones dirigidas no sustituyen esa puerta. Las evidencias anteriores de30a855a son históricas.

Se inspeccionó una ficha nueva en el navegador integrado sobre el origen local5198 de pruebas, y el PDF sintético se renderizó con Poppler para revisar nombres largos, biserie y ausencia de ilustración. No hubo impresión física, VoiceOver, pruebas personales o profesionales. Sin publicar ni modificar datos personales. Correo/suplencia pendientes; R7 sigue al final. R3 no tiene nueva consulta/promoción remota; R4/5/6/7/8 conservan las limitaciones documentadas.
