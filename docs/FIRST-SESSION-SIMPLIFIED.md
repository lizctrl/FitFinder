# MR3.11 · Una entrada más clara al primer entrenamiento

11 de diciembre de 2026 · cambios locales sobre producción `817cd52` · sin publicar.

## Problema observado y cambio

El [recorrido de usuario](FITFINDER-USER-GUIDE.md) mostró que la acción destacada de Mi espacio era **Registrar sesión**, un formulario pensado para anotar un entrenamiento ya realizado. Una persona nueva podía creer que primero necesitaba crear una rutina o completar el perfil. La selección manual de Live mostraba veinte movimientos sin búsqueda ni una lista independiente de los elegidos.

Ahora, sin sesiones registradas y con datos legibles, Mi espacio destaca **Preparar mi primera sesión**. No exige perfil ni rutina. El acceso **Registrar sesión** permanece entre los accesos secundarios; después de guardar la primera sesión vuelve a su posición habitual. **Entrenar en vivo** sigue disponible, con el mismo destino. Si ya hay una sesión activa, abrir Live conserva ese entrenamiento: este enlace no prepara ni reemplaza por sí mismo otra sesión.

En Live:

1. Busca por nombre o grupo, con o sin acentos.
2. Marca movimientos conocidos; el resumen muestra cuántos has elegido y permite quitar cada uno, aunque otro filtro lo oculte.
3. Pulsa **Preparar sesión**, revisa cifras y material y luego **Comenzar entrenamiento**. Preparar no cuenta como actividad.
4. Registra únicamente lo realizado; el cierre y su confirmación conservan el comportamiento anterior.

No se muestra un selector de planes guardados si no hay planes utilizables. Cuando sí existen, ese camino sigue disponible y oculta el selector manual mientras se usa el plan. Volver a selección manual conserva las casillas elegidas en ese formulario. Buscar con Enter no prepara accidentalmente una sesión. Un filtro sin coincidencias no borra los ejercicios seleccionados.

## Datos y alcance

No cambia el catálogo, la dosificación inicial, los formatos, las claves, los stores, los mecanismos de respaldo ni los cálculos. No hay migración ni nueva preferencia de onboarding almacenada. Buscar, marcar y quitar antes de preparar solo modifica el formulario; al preparar se utiliza el mismo store de Live. El historial anterior, incluidos registros antiguos de planchas en repeticiones, no se convierte a segundos.

El perfil, el registro posterior, las rutinas/grupos, la agenda, el asistente y las correcciones siguen disponibles. Las ilustraciones y propuestas no adquieren aprobación profesional por este cambio. El paquete de revisión amplía su huella para incluir la preparación de Live y Mi espacio; regenerarlo mantiene todas las áreas humanas pendientes.

## Capturas locales

Las capturas de esta carpeta corresponden a un origen local nuevo y datos de QA, separado del navegador de producción. Las 41 capturas de la guía anterior siguen describiendo producción `817cd52`; no se han sustituido por pantallas locales.

![Entrada de primera sesión en Mi espacio](first-session-simple/home-desktop.jpg)

![Búsqueda y selección conservada al filtrar](first-session-simple/selection-desktop.jpg)

![Selección en pantalla móvil](first-session-simple/selection-mobile.jpg)

![Preparación antes de comenzar](first-session-simple/prepared.jpg)

## Validación y límites

Resultados finales en [validación](first-session-simple/VALIDATION.md). Casos nuevos: recorrido completo sin perfil/rutina, filtro/selección sin escrituras, Enter sin preparación accidental, conservación exacta de datos anteriores, selector de plan/manual y uso de teclado a 320 px con alto contraste y red cortada después de preparar offline. Se ejecutan en Chromium y WebKit.

Esto es una mejora operativa validada con datos sintéticos, no una prueba de activación o satisfacción con usuarios reales. MR3 sigue abierto: revisión profesional y primera sesión observada con personas, responsables y consentimiento pendientes. No se usó VoiceOver ni se repitieron pruebas físicas omitidas. No añade una alarma garantizada, Cloud ni una IA nueva. Selecciones sin preparar no tienen persistencia nueva al recargar: el guardado recuperable empieza al preparar Live, como antes.
