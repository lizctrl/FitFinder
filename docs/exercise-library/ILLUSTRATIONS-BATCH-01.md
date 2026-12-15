# Diez ilustraciones nuevas — lote01

15 de diciembre de 2026 · entrega local posterior a `22e9b81` (carga diferida). No se publica, no cambia ningún registro personal ni IDs; R7 personal queda al final. La base pública permanece7a6c1a5.

Se crearon con el **generador integrado image_gen**, sin API propia ni credenciales: diez originales distintos, fondo blanco, modelo femenino adulto en escala de grises, dos fases del mismo ejercicio y zonas musculares en rojo. No se copian imágenes de las fuentes consultadas. [Prompts finales, archivos generados y destinos](illustrations-batch-01/prompts.json). Cada PNG está dentro del proyecto; no se depende de la carpeta temporal o del almacén del generador para mostrarlo.

| ID | Lámina original en `public/images/anatomia/` |
| --- | --- |
| ex-21 | sentadilla-goblet-v1.png |
| ex-22 | prensa-piernas-v1.png |
| ex-23 | extension-rodillas-maquina-v1.png |
| ex-24 | curl-femoral-tumbado-v1.png |
| ex-25 | curl-femoral-sentado-v1.png |
| ex-26 | remo-polea-estrecho-v1.png |
| ex-27 | press-pecho-maquina-v1.png |
| ex-28 | elevacion-lateral-maquina-v1.png |
| ex-29 | curl-martillo-v1.png |
| ex-30 | triceps-polea-barra-v1.png |

## Integración y revisión visual

Las fichas dejan de mostrar «Ilustración pendiente» para estas diez variantes. Catálogo, favoritos, paleta de rutinas, Live, Body y PDF usan sus propios recursos mediante las integraciones existentes. Se conserva el nivel orientativo editorial incluso al incorporar la lámina. Texto alternativo específico describe posición, máquina/implemento y músculos resaltados; los avisos de IA/revisión pendiente permanecen.

Se inspeccionaron los diez resultados generados, las variantes comprimidas, la ficha en navegador integrado local5199 y las dos páginas del PDF sintético. Se distinguió curl sentado/tumbado y extensión de rodilla; remo de agarre estrecho, press hacia delante, elevación lateral con almohadillas, curl martillo simultáneo y tríceps con barra recta. Es una revisión visual de implementación, **no validación anatómica ni técnica profesional**. Las máquinas dibujadas son representaciones orientativas y no instrucciones de ajuste de todos los aparatos comerciales.

Hay30 láminas femeninas y2 pilotos masculinos,32 conjuntos en total. Quedan28 variantes masculinas; elegir modelo masculino utiliza la lámina femenina del mismo ejercicio con aviso explícito donde falta una masculina. Las210 áreas profesionales continúan pendientes, cero aprobaciones. Generar imágenes no las acredita ni elimina esa limitación.

## Peso y compatibilidad

Los veinte originales anteriores y sus derivados se conservan sin modificar. Los diez PNG nuevos quedan como originales/fallback. Cada nuevo original tiene tres derivados reales WebP de160/480/960px, calidad30/método6 de cwebp. No se inventa variante1536: `illustrationWidths` se genera de los metadatos y `srcset` declara únicamente archivos existentes.960px cubre el lienzo640px del PDF y el tamaño de ficha; los PNG originales no se añaden a la descarga offline.

| Recurso | Resultado | Límite sin ampliar |
| --- | ---: | ---: |
| JS inicial gzip | 46,448 B | 50,000 B |
| CSS inicial gzip | 21,139 B | 22,000 B |
| Colección WebP completa | 2,484,950 B | 2,500,000 B |
| WebP más pesado | 96,728 B | 120,000 B |
| Descarga offline | 170 recursos / 3,193,900 B | 4,000,000 B |

Las nuevas30 variantes pesan239,934 B. El JS inicial sigue1,980 B por debajo de la base pública48,428 B gracias a la [carga diferida](CATALOG-DEMAND.md). Solo quedan15,050 B en el presupuesto de imágenes: **antes de añadir el siguiente lote audiovisual habrá que optimizar la política de recursos**; esta etapa no garantiza espacio para150 láminas ni aumenta límites para aprobar. La preparación offline sigue incluyendo todas las variantes disponibles y los módulos de instrucciones.

## Validación y evidencia

- Node22:315 pruebas lógicas aprobadas, incluidas identidad previa, reconstrucción de contenido, dimensiones/formatos/pesos reales de los derivados y fallback del modelo visual.
- 28 casos dirigidos Chromium/WebKit móvil de contenido, carga diferida, Live/Progress/restauración, PDF y offline;4 adicionales verifican las10 imágenes y exportan un PDF real con todas ellas y biserie. Pruebas sintéticas aisladas; no sustituyen R7.
- [Capturas reales, previsualizaciones de las dos páginas y logs](illustrations-batch-01/). PDF descargable: `output/pdf/fitfinder-lote-ilustrado.pdf`; una biserie de1ronda y otros ejercicios de ejemplo, sin prescripción personalizada.
- Build/TypeScript, recursos, inventario y paquete profesional vigentes. El recibo completo posterior al commit identifica el candidato exacto en `validation-results/release/report.json`.
- La puerta de `22e9b81` aprobó antes de incorporar estas láminas (315 lógica,543 E2E correctas+1 omitida,24 rendimiento); recibo histórico conservado en `validation-results/catalog-demand-22e9b81/`. No se atribuye ese resultado al candidato con imágenes.

No VoiceOver ni pruebas físicas. Sin publicación, cambios remotos, activación de IA en la aplicación, nuevas dependencias, cuentas o modificación de datos personales. Correo/suplencia pendientes. R7 se mantiene para el final.
