# MR3.10 · Paquete de validación humana

11 de diciembre de 2026 · base local `24a3ca5` · sin publicar ni invitar participantes.

Abrir [las 30 fichas](index.html) en un navegador. Incluyen imágenes actuales, instrucciones, equipo, dificultad, músculos declarados y convenciones operativas. Es una captura de contenido pendiente de validación, no una prescripción ni una certificación anatómica. La ilustración de 480 px permite revisar el recorrido; para un dictamen anatómico detallado consultar también el PNG original en `public/images/anatomia/`.

## Preparar y comprobar

Desde la raíz: `npm run review:build` regenera las plantillas; `npm run review:check` comprueba fuentes y artefactos. No regenerar sobre resultados humanos: conservarlos en una copia separada con acceso restringido, fuera del repositorio público. El generador sobrescribe únicamente index.html, revision.csv, observacion.csv y manifest.json en esta carpeta. No consulta ni modifica datos de entrenamiento, respaldos o almacenamiento del navegador. No agrega código al bundle de la app.

El manifiesto contiene SHA-256 del catálogo, tipos, estados centrales, preparación de primera sesión, centro Mi espacio, explicación de cierre, convenciones documentadas, generador e imágenes WebP incluidas, PNG originales y protocolo de revisión/observación. Detecta cambios en esas fuentes y plantillas, no todos los posibles cambios de la aplicación. No constituye firma, identidad verificada ni aprobación. La huella de una revisión humana debe conservarse junto con la versión/commit probado; cambios posteriores requieren reevaluar las áreas afectadas. El control falla si alguien edita las plantillas: documentar resultados en copias, no cambiar “pendiente” para hacer pasar la comprobación.

## Revisión profesional pendiente

Responsable y credenciales: **sin asignar**. Copiar [revision.csv](revision.csv): 30 ejercicios × 7 áreas, todas pendientes. Revisar técnica, material, músculos, dificultad, ilustración, conteo y prescripción por separado; incluso si se acepta la ilustración, eso no aprueba la dosificación. En prescripción, revisar valores de preparación, límites del formato, propuestas locales y su comunicación en la app; la ficha no enumera todas sus combinaciones ni sustituye probar esos flujos. El material declarado tampoco es inventario exhaustivo de accesorios o montaje.

Registrar revisor, credencial verificable, fecha ISO, evidencia concreta, estado (pendiente / requiere corrección / aceptado para alcance indicado), corrección y verificación posterior. Los IDs permiten enlazar hallazgos sin renombrar ejercicios o tocar historia. Conservar la huella y alcance del dictamen. Un bloqueo de seguridad impide recomendar el contenido afectado; no se resuelve con una captura o una prueba automática. La revisión debe confirmar también la definición de una repetición alterna y el lado de las planchas.

## Observación del circuito pendiente

Aplicar [BETA-LAUNCH-PLAN](../BETA-LAUNCH-PLAN.md): todavía sin participantes reclutados, consentimiento obtenido ni responsables de soporte/privacidad asignados. No enviar invitaciones sin autorización. Antes de recoger datos definir responsable, acceso, plazo de conservación y eliminación. Usar un seudónimo, no nombre/correo, diagnóstico, notas médicas ni exportaciones personales completas. La plantilla CSV puede manejar datos personales aun con seudónimo: conservarla de forma privada. No grabar pantalla sin consentimiento específico.

Copiar [observacion.csv](observacion.csv). Una fila por participante y escenario observado; campos vacíos significan desconocido, no cero. Registrar fecha con offset y zona IANA, versión/commit y huella, resultado (completado / bloqueado / omitido), ayuda del moderador y duración real. No rellenar resultados de pruebas automatizadas en esta tabla.

1. **Preparar:** encontrar un ejercicio, explicar su imagen y medida, crear rutina y grupo. Tiempo desde la tarea hasta la preparación confirmada; anotar cada ayuda.
2. **Entrenar:** verificar material, editar una cifra, completar algunas series, pausar y reabrir. Explicar plan frente a realizado. En datos sintéticos, probar una plancha y una variante por lado sin exigir esfuerzo físico al participante.
3. **Cerrar y comprender:** explicar qué se guardará y qué queda pendiente, volver a una serie, confirmar una sesión parcial y localizarla después de recargar.
4. **Corregir y volver:** editar un registro, cancelar, editar/guardar/deshacer; comprobar Progress, comparar y repetir sin convertir flags de completado en un nuevo entrenamiento realizado.
5. **Portabilidad:** exportar datos sintéticos, cancelar una restauración y restaurar en un contexto limpio de prueba. Explicar alcance local y ausencia de sincronización. No borrar ni reemplazar datos reales para la demostración.
6. **Recuperación:** QA, en contextos sintéticos aislados, verifica conflicto entre pestañas, cuota/corrupción y preparación offline explícita. Separar estos resultados técnicos de la observación humana.

Sin VoiceOver. Teclado virtual de iPhone, rotación y pinza siguen omitidos por instrucción del usuario; una emulación no los acredita. No marcar accesibilidad física completa con esta etapa.

## Decisión y métricas

Sin observaciones: todos los resultados son **desconocidos**. Aplicar umbrales propuestos del plan, no declararlos obtenidos. Informar numerador/denominador: activación sin ayuda entre quienes intentaron el circuito; guardado durable entre guardados confirmados; restauración entre intentos autorizados; comprensión local entre quienes respondieron; retorno entre participantes con seguimiento disponible. Excluir omitidos de tareas intentadas y mostrar su cantidad; bloquear por cualquier pérdida silenciosa. Mediana de preparación solo con tiempos completos, reportando n. Retorno semanal requiere observación posterior, no puede inferirse de una sesión de prueba. Documentar bloqueos, correcciones, repetición de la tarea y decisión humana antes de abrir beta.

MR3 permanece abierto. La decisión posterior de la propietaria es no contratar revisor; la revisión profesional continúa pendiente. El soporte inicial lo atiende la propietaria; correo y suplencia pendientes. La prueba guiada R7 se mantiene al final. No avanzar a monetización, Cloud o expansión social por haber generado el paquete.

Actualización local MR3.11: se regeneró la referencia técnica para incluir la interfaz de preparación de Live y Mi espacio en la huella. Las 140 áreas profesionales permanecen pendientes; los formularios de observación siguen vacíos. Los resultados históricos de VALIDATION.md corresponden a MR3.10; la evidencia de la mejora posterior está en [primera sesión simplificada](../FIRST-SESSION-SIMPLIFIED.md).

Actualización local MR3.12: se inspeccionaron las 20 fichas e ilustraciones y se añadieron aclaraciones en 11. El paquete incluye las notas específicas de imagen y vigila también el componente de ficha y el [inventario con fuentes](../EXERCISE-CONTENT-REVIEW-MR3.12.md). No cambia ninguna de las 140 decisiones profesionales pendientes ni crea observaciones humanas. La semántica de registros previos se conserva.

Actualización Lote01 ilustrado:30 fichas y210 áreas pendientes. Las30 fichas tienen lámina femenina;2 incorporan también el piloto masculino. Las28 variantes masculinas restantes continúan pendientes. Las10 láminas nuevas se generaron con IA y no acreditan revisión profesional. Las fuentes de las nuevas fichas se enlazan explícitamente; la consulta no certifica su revisión profesional. El paquete no carga recursos remotos al abrirse. [Fuentes y límites](../exercise-library/BATCH-01-SOURCES.md).
