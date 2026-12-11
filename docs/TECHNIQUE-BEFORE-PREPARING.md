# MR3.13 · Consultar antes de preparar

11 de diciembre de 2026 · base `5f45a09` · entrega local, sin publicar.

## Problema y decisión

El selector manual de Live permitía elegir por nombre y grupo, pero para leer la ficha había que preparar la sesión o salir al catálogo. Tras revisar el contenido en MR3.12, el siguiente ajuste acotado es hacerlo accesible antes de elegir. No se abre otra área del producto ni se sustituye el pendiente profesional de MR3.

Cada ejercicio del selector ofrece **Ver técnica y material**. Abre la ficha existente con imagen, instrucciones, material completo y notas. Consultarla no marca el ejercicio ni prepara la sesión. Al cerrar vuelve al botón de origen; se conservan búsqueda, nombre y selección, incluidos los ejercicios ocultos por el filtro. La casilla de selección y el botón de consulta son controles separados, con nombres accesibles específicos. En escritorio las tarjetas usan dos columnas y en móvil una.

El filtrado sigue comparando únicamente nombre y grupo: no encuentra todos los ejercicios por las palabras genéricas del botón. Los planes y agenda siguen disponibles; una sesión ya preparada conserva su botón de técnica original. La ficha conserva sus acciones existentes de favoritos y rutinas; utilizarlas explícitamente sí modifica esos datos mediante las protecciones habituales.

## Conservación

Sin cambios de catálogo, IDs, unidades, clasificación, esquemas, stores ni migraciones. No se cambian series, repeticiones, tiempos, cargas o modalidades históricas. El borrador de selección sigue siendo temporal en memoria, con el mismo comportamiento anterior al recargar. Consultar no escribe el historial ni crea un Live guardado. El acceso reutiliza la descarga offline y el diálogo ya existentes.

## Criterios de aceptación

- Consultar desde el selector muestra material e instrucciones vigentes sin marcar casillas.
- Escape cierra y devuelve el foco al botón de consulta; no borra búsqueda ni selección.
- La sesión preparada contiene exactamente los ejercicios seleccionados, no los consultados.
- Historial antiguo sin reescritura, incluida plancha registrada en repeticiones.
- Operación offline y a 320 px sin desbordamiento, con alto contraste y movimiento reducido.
- Sin servicios, dependencias nuevas ni publicación.

Resultados y capturas reales en [VALIDATION](selection-preview/VALIDATION.md).

## Pendientes prioritarios

La revisión profesional del contenido y la observación consentida de una primera sesión siguen siendo el siguiente gate comercial. Las 140 áreas profesionales permanecen pendientes. No se inventan usuarios observados ni aprobación técnica. Esta mejora reduce un paso de navegación, pero no demuestra activación, retención o calidad clínica. Sin nuevas pruebas físicas ni VoiceOver.
