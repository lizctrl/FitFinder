# MR-P1 — Asistente bajo demanda

Fecha: 2026-12-11. Implementación local, sin publicar.

## Problema y prioridad

El arranque del catálogo importaba e inicializaba el buscador guiado, incluyendo la lectura de su historial opcional, aunque no se abriera. El JavaScript inicial estaba a solo 38 bytes del presupuesto de 50.000 gzip. Esta etapa reduce trabajo innecesario de apertura y deja margen de mantenimiento, conservando la experiencia existente mientras la validación humana sigue pendiente.

## Comportamiento

El asistente se descarga e inicializa al abrir su pantalla. Muestra un estado de carga y, si falla, un aviso con «Reintentar carga del asistente». No necesita recargar la página para el reintento probado ante fallo de red. Una carga pendiente se comparte entre solicitudes para evitar formularios duplicados.

Después del primer uso se conserva la instancia: cambiar de vista mantiene el texto que todavía estás escribiendo. La navegación desde Body Intelligence espera la carga y aplica sus filtros a la solicitud vigente. Si se abandona la pantalla, una carga tardía no devuelve el foco ni aplica una navegación antigua. El foco de entrada se mueve al buscador solo si la solicitud sigue vigente y el usuario no lo movió del título.

La apertura directa y la navegación normal siguen disponibles. El foco automático de campos al recargar depende del navegador; se valida también la interacción explícita por teclado, sin prometer apertura del teclado virtual en iOS.

## Datos y límites del asistente

Antes del primer uso, entrar al catálogo no importa el módulo ni consulta su historial opcional. Al abrirlo se mantiene el consentimiento existente, sus últimas búsquedas y las guardas de edición. No se migran, borran o reinterpretan datos. El buscador conserva reglas, catálogo, selección y creación de grupos existentes; esta etapa no añade un modelo de IA, herramientas autónomas o un proveedor remoto.

Se corrigió una leyenda antigua: indicaba 12 repeticiones para todos los ejercicios, aunque el código ya creaba las planchas con 30 segundos. Ahora explica 3 series, 12 repeticiones o 30 s en planchas, como valores iniciales editables. No cambia las series almacenadas ni se presenta como prescripción individual.

## Offline y recursos

El módulo y sus dependencias entran explícitamente en la descarga offline opcional y verificada con integridad. La nueva apertura offline puede cargar el asistente sin haberlo abierto antes. Sin preparación previa o si faltan recursos, puede fallar; se muestra el aviso y se permite volver a intentarlo cuando se recupere la disponibilidad. No se cambia la política de actualización protegida del Service Worker.

JS inicial gzip: **49.962 → 47.812 bytes**, reducción de 2.150 bytes, sin ampliar el máximo de 50.000. El CSS mantiene 21.985/22.000 bytes y continúa próximo al límite. La descarga de todas las pantallas offline pasa a 118 recursos y 2.741.141 bytes; la separación mejora la entrada, no promete reducir el tamaño completo de la aplicación.

## Aceptación y límites

Verificar catálogo sin módulo/lectura de historial, instancia única, borrador conservado al navegar, fallo/reintento, navegación cancelada, entrada directa y búsqueda offline, filtros de Body y creación de grupos, datos persistidos intactos y recursos bajo presupuesto. Las pruebas de laboratorio no sustituyen validación física, revisión profesional o medición de retención.

Prueba guiada con la usuaria pendiente; sin VoiceOver, publicación, nuevas dependencias ni servicios externos. El kit profesional se actualiza con huellas de las fuentes del arranque y del asistente; sus aprobaciones humanas siguen pendientes.

[Resultados y capturas](assistant-demand/VALIDATION.md).
