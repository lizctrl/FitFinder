# Exercise Library Pro & Anatomy 2.0 — primera entrega local

> **Diez ilustraciones nuevas — local:** [láminas, integración y evidencias](exercise-library/ILLUSTRATIONS-BATCH-01.md).30 fichas ya ilustradas con modelo femenino,2 pilotos masculinos;28 variantes masculinas y210 áreas profesionales pendientes. JS inicial46,448 B y WebP2,484,950 B dentro de límites existentes. Se conserva la carga diferida de22e9b81. Sin publicar ni datos personales; R7 al final.


> **Catálogo bajo demanda — etapa local:** [carga por lotes, compatibilidad, mediciones y evidencias](exercise-library/CATALOG-DEMAND.md). Base publicada y verificada `7a6c1a5`; la optimización posterior permanece sin publicar.30 fichas intactas, instrucciones en3 lotes diferidos; JS inicial48,428→45,789 B gzip, límites conservados. Sin datos personales; R7 al final. Las notas locales anteriores se conservan como historia y no describen el estado de publicación actual.


> **Lote01 local — catálogo20→30:** [diez variantes, fuentes consultadas, integración y límites](exercise-library/BATCH-01.md). IDs anteriores conservados,210 áreas pendientes y nuevas ilustraciones ausentes explícitas; no aprobación profesional. Sin publicación/datos personales; R7 al final. La revisión de la etapa de20 ejercicios permanece como evidencia histórica.

15 de diciembre de 2026. Alcance progresivo A/B/C/E/F/G sobre el catálogo existente. **20 ejercicios iniciales y 20 finales**, sin renumeración, eliminación o migración automática. Sin publicar, datos personales, proveedores de IA de pago, servicios contratados o prueba guiada. R7 sigue al final.

## Qué está operativo

- Modelo visual **Sin preferencia / Masculino / Femenino**, modificable en Biblioteca, mapa de biblioteca, Body Intelligence, Perfil y Configuración. No solicita sexo/género ni condiciona ejercicios, niveles, cargas o propuestas.
- Tres SVG originales: esquema neutro previo y variantes masculina/femenina, frente/espalda, con contornos y detalles propios. Comparten los mismos siete grupos funcionales, controles, analítica y teclas. No son modelos 3D, atlas clínicos ni anatomía profesionalmente acreditada; el detalle de las referencias no se declara alcanzado.
- Preferencia opcional `visualModel` dentro de `fitfinder.training.v1`, protegida por las guardas existentes. Se lee sin escribir. Elegir modelo no cambia las sesiones ni crea un perfil. Un fallo de persistencia conserva la elección aceptada en memoria y muestra advertencia; sin edición no escribe. Exportar/importar perfil y respaldo integral, incluidas partes, conservan el campo; al fusionar prevalece la elección existente. Versiones anteriores pueden descartarlo al editar/reexportar.
- Piloto con ambas demostraciones en **Sentadilla corporal `ex-01`** y **Plancha sobre antebrazos `ex-18`**: dos imágenes masculinas originales IA y las dos femeninas existentes. Las otras 18 variantes masculinas permanecen pendientes. La alternativa visible es la femenina **del mismo ejercicio**, identificada; no hay sustitución por otro movimiento.
- Selección aplicada a tarjetas, categorías, ficha, asistente, miniaturas de rutinas, Live y PDF mediante un único resolver. Las miniaturas decorativas mantienen el nombre en el control; ficha/Live/PDF y tarjetas identifican modelo/fallback. El PDF conserva negro/lima y biseries.
- Metadatos por ID: nombres ingleses, alias, patrón, tipo, medición, lateralidad, fecha y estado editorial. Biblioteca/asistente buscan también por alias/inglés; filtro por patrón combinable y limpiable. Las vistas compacta/cuadrícula y filtros/favoritos previos siguen disponibles.
- Esquema extensible para posiciones, errores, consideraciones, secundarios, alternativas, variantes, vídeos/animaciones, fuentes y recursos por modelo. Los campos no verificados permanecen ausentes o `null`, con fuentes profesionales vacías; no son fichas profesionales completas. Medición/lateralidad centralizadas conservan exactamente la semántica previa de los20 IDs.

## Inventario y derechos

[Inventario reproducible](exercise-library/inventory.json), generado por `node scripts/build-exercise-library-inventory.mjs` y comprobado por `--check`, registra IDs, clasificación, equipo principal y adicional, metadatos,22 conjuntos de ilustraciones con PNG/WebP/hashes/tamaños, tres SVG, versiones, origen y revisión. Hay **cero aprobaciones profesionales**. [Auditoría exacta](EXERCISE-LIBRARY-AUDIT.md) · [benchmark de nueve referencias](EXERCISE-LIBRARY-BENCHMARK.md).

Nuevos recursos producidos con la herramienta de imágenes de OpenAI: Sentadilla corporal y plancha estática masculina, encuadre3:2, fondo blanco, escala de grises y músculos resaltados en rojo. Son prototipos originales IA, sin licencia de terceros incorporada, sin garantía de exclusividad o acreditación. Las referencias adjuntas se usaron como orientación; no se copiaron, descargaron o trazaron sus imágenes. Origen anterior en [ilustraciones anatómicas](ILUSTRACIONES-ANATOMICAS.md). No se declara adquirida una licencia comercial de terceros ni un dictamen jurídico.

Todos los recursos IA y SVG requieren revisión anatómica/técnica posterior. La propietaria decidió no contratar profesional; esta entrega no revoca esa decisión ni la convierte en aprobación. El paquete existente conserva20 fichas/140 áreas pendientes e incluye ahora ambos pilotos para revisar en el área de ilustración. La plantilla del inventario permite anotar modelo, revisor y evidencia por variante. Sin invitaciones o contratación.

## Rendimiento e integraciones

Recursos responsive160/480/960/1536 WebP; originales PNG como fallback. Nuevas imágenes no se descargan masivamente al arrancar: `loading=lazy` y `srcset`; solo los movimientos visibles y el modelo elegido. El catálogo de20 sigue siendo pequeño, sin virtualización artificial. La descarga offline explícita añade los ocho WebP del piloto; no incluye PNG originales, vídeos, API o motor PDF. Selección/atlas/búsqueda funcionan offline después de preparar la app. La exportación PDF mantiene su alcance previo, sin garantía de nueva descarga sin conexión.

No se elevan límites JS/CSS/ilustraciones/offline. Inventario y guía de revisión son artefactos de desarrollo, fuera del arranque. La puerta existente añade `inventory --check` a `review:check`; no crea otro sistema de aprobación. Los cambios de modelo actualizan dibujos sin reconstruir los formularios ni escribir registros de entrenamiento. En Live el contenedor de imagen vuelve a320px para evitar ampliar la miniatura sobre toda la tarjeta.

## Pruebas y evidencia

- Pruebas nuevas de geometría: igualdad de IDs/grupos/simetría, coordenadas finitas y límites de viewBox; neutral idéntico y ambos modelos distintos.
- Metadatos: cobertura de20 IDs, medición/lados compatibles, alias/inglés/patrón sin duplicados de resultados.
- Navegador: persistencia sin perfil, historia previa intacta, respaldo/restauración aislada, filtro/reset, frente/espalda de ambos modelos, Live y PDF con recursos correctos, pestaña lectora y ausencia de Web Locks; offline/teclado/320px/colores forzados.
- [Capturas reales y PDF del piloto](exercise-library/pilot/), Chromium y WebKit móvil emulado. Imágenes de componente largo pueden incluir controles fijos superpuestos; no se oculta la UI para fingir reflujo. Navegador integrado inspeccionó selección y orientación en origen local5198 separado.
- Resultados dirigidos en `exercise-library/validation/`; puerta completa posterior al commit en `validation-results/release/report.json` con SHA exacto. Evidencia histórica de etapas anteriores no acredita este candidato.

No hay pruebas físicas ni VoiceOver. No se ejecutó la prueba guiada personal. Los tests no validan corrección anatómica, técnica deportiva, prescripción ni utilidad humana.

## Fases siguientes y aceptación

| Fase | Estado de esta entrega | Criterio para avanzar |
| --- | --- | --- |
| A Auditoría/arquitectura | Implementada para20; fuentes externas de fichas pendientes | IDs y recursos trazables; completar fuentes por variante |
| B Anatomy2.0 | Selector y dos esquemas funcionales; precisión/detalle profesional pendientes | Misma actividad en ambos; revisión de geometría y accesibilidad humana |
| C Ilustraciones | Piloto2 ejercicios con ambas variantes;18 masculinas pendientes | Revisar cada pose/implemento/músculo antes de ampliar; sin producción ciega masiva |
| D Library150 | Pendiente; sin cifra artificial | Incorporar lotes de10–20 variantes reales con fuente individual, metadatos, media correcto o ausencia explícita y siete áreas pendientes visibles |
| E Integración | Operativa sobre20 y piloto; sin ampliar la pasarela externa | IDs reales y preferencias independientes en todas las superficies; regresión sin pérdida |
| F Validación | Automatizada local y revisión visual en alcance documentado | Mantener presupuesto y cerrar limitaciones humanas sin simularlas |
| G Paquete profesional | Preparado, sin revisión realizada | Dictamen humano solo si existe evidencia; contratación actualmente descartada |

Para150: separar registro liviano de IDs/medición/grupos de fichas e índices por lotes; paginar la presentación y cargar metadatos/medios bajo demanda; descarga offline selectiva por lote con tamaño antes de confirmar. Diseñar antes de introducir medios para cientos de movimientos. No retirar un ID usado por historia; corregir metadatos de manera versionada y mantener recursos de la variante previa cuando corresponda.

300/500/1000 son hitos futuros condicionados a demanda, fuentes, recursos, rendimiento y revisión, sin fecha o compromiso de gasto. Priorizar cobertura hoy ausente (aductores, antebrazos, trabajo completo, movilidad y material nuevo) tras definir fuentes y semántica de conteo; no llenar listas de sinónimos como ejercicios nuevos. No hay animación, vídeo, validación profesional o biblioteca150 implementados por esta entrega.

R1/R2: volver a validar candidato exacto con Node22 y puerta existente. R3: sin nueva consulta remota ni promoción, no publicado. R4: contratación descartada,140 áreas siguen pendientes. R5: propietaria atiende; correo/suplencia pendientes. R6: automatización y límites anteriores conservados. R7: último paso aplazado. R8: lanzamiento no autorizado. Ninguna de estas puertas se sustituye por imágenes o tests.

### Corrección de regresión accesible

La puerta completa detectó que un tooltip en imágenes decorativas se incorporaba al nombre de botones/checkboxes de rutinas y asistente. Se retira ese atributo de las miniaturas con alt vacío, manteniendo badges/notas en fichas y recursos informativos.34 casos dirigidos de flujos previos y nuevos modelos pasaron en Chromium/WebKit, sin debilitar los nombres esperados. Se conserva además la nueva prueba de resolución/dimensiones de recursos masculinos. Las primeras ejecuciones fallidas o interrumpidas no constituyen aprobación; el resultado exacto corresponde al recibo completo posterior a la corrección.
