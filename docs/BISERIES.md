# Biseries — rutina, Live y PDF

15 de diciembre de 2026. Implementación local solicitada por la propietaria; sin publicar ni usar datos personales. La prueba guiada R7 continúa como último paso.

## Cómo se utiliza

1. Abre Mis rutinas y añade los dos ejercicios al mismo grupo/día o a los ejercicios generales de una rutina.
2. Abre **Crear biserie**. Selecciona primer y segundo ejercicio, rondas y descanso después de ambos. **Guardar biserie** los coloca juntos como A1 y A2.
3. Ajusta repeticiones, segundos y modalidad por lado individualmente. Las rondas y el descanso se comparten; editar cualquiera actualiza ambos.
4. Entrena ese grupo/rutina. En Live, completa A1; aparece A2 sin descanso. Completa A2 y empieza el descanso. Repite hasta terminar las rondas. La confirmación final conserva solo series realizadas.
5. **Separar biserie** conserva los ejercicios y sus valores como independientes. Mover arriba/abajo desplaza la pareja completa; para llevar un miembro a otro grupo, sepárala primero.

Una ronda contiene una serie de cada ejercicio. Tres rondas son seis series realizadas para la analítica; no se suman como tres series ni se inventa la segunda si queda pendiente. No se prescribe qué ejercicios combinar ni cuántas rondas son adecuadas para una persona.

## Integridad y compatibilidad

Marcadores opcionales `superset: first|second` en elementos adyacentes de la rutina y el borrador Live. Sin migración automática ni escritura al leer planes anteriores. Se exige pareja válida, mismas rondas/descanso y orden de realización A1→A2 por ronda. Repeticiones, segundos, carga y lados conservan la semántica previa. Rechazar metadatos inválidos no reescribe el original. Los bloqueos entre pestañas y revisiones existentes siguen protegiendo las escrituras.

Respaldos integrales conservan la pareja en rutinas; respaldo activo independiente conserva el estado Live. Duplicar planes mantiene el enlace. Quitar un miembro lo separa del otro; el deshacer de Live recupera la estructura completa. No se añaden/quitan series individuales en una pareja activa: cambia las rondas del plan antes de preparar otra sesión.

El historial conserva series reales por ejercicio, sin nueva agrupación histórica. **Repetir desde historial prepara ejercicios independientes**; para repetir la biserie usa la rutina. No hay triseries, circuitos de tres o más ejercicios, ni conteo automático de movimientos físicos. Versiones anteriores pueden ignorar o descartar los nuevos enlaces al editar; cierra pestañas antiguas y conserva respaldo privado antes de actualizar. Una reversión del hosting no restaura esos datos.

## PDF

Etiqueta A1/A2, rondas, conexión visual y texto «Sin descanso» / «Tras ambos». La pareja no se divide entre páginas, incluso si antes solo queda un espacio. Se conservan ilustraciones anatómicas, unidades y compresión WebP con fallback PNG. La portada fotográfica de la app no reemplaza las imágenes instructivas ni la presentación de papel solicitada para PDF. No se amplía la promesa de exportación PDF offline.

## Evidencia y alcance

- Seis pruebas nuevas de lógica: enlace/edición/movimiento/respaldo, entradas inválidas y bloqueo, orden/descanso, parcial/recarga/cancelación, quitar/deshacer y pareja con segundos/cronómetro.
- Diez casos de navegador (cinco escenarios en Chromium y WebKit emulado): persistencia, PDF, restauración aislada, Live/Progress, offline con teclado/320 px/colores forzados, sesión parcial y límite de página.
- [Capturas y PDF sintéticos](technical-release/biseries/) y [suite](../e2e/supersets.spec.ts). Evidencia técnica local; no prueba personal ni revisión profesional.
- La puerta completa identifica candidato y resultados exactos en `validation-results/release/report.json`; las ejecuciones dirigidas guardadas aquí no la sustituyen.

Correo/suplencia pendientes; sin contratación o revisión profesional acreditada. No publicación ni activación de servicios externos.

### PDF verde y negro — actualización local

Por solicitud posterior de la propietaria, el PDF ahora comparte fondo negro, acentos lima, texto claro y tipografía sans con la app. Se mantienen las ilustraciones originales sobre blanco, sus recursos WebP/fallback y las biseries inseparables entre páginas. Texto, valores, unidades, descansos y orden no cambian; se verificó el texto extraído ignorando saltos de línea/espacios debidos al cambio de fuente. [Muestra sintética](../output/pdf/fitfinder-biserie-verde-negro.pdf) · [vista renderizada](technical-release/pdf-green/preview.png) · [evidencia](technical-release/pdf-green/report.json).

18 pruebas dirigidas aprobadas con Node 22 (PDF/imágenes y biseries en Chromium y WebKit emulado), TypeScript/build, presupuestos y paquete de revisión vigentes. Se inspeccionaron visualmente la muestra y ambas páginas del caso límite: A1/A2 permanecen juntas. No se repitió la puerta completa ni se probó impresión física. Sin cambios de dependencias o datos; sin publicar. Correo/suplencia pendientes y R7 al final.
