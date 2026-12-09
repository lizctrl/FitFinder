# Mapa muscular y revisión de accesibilidad

Entrega local de continuación del rediseño.

## Mapa integrado

Explorar y Favoritos incorporan la sección desplegable Explora desde el mapa muscular. Sus vistas frontal y posterior permiten seleccionar los grupos que ya existen en el catálogo. Las regiones, las casillas equivalentes, las categorías visuales y el filtro de resultados comparten la selección.

El SVG es original y está dibujado en código, sin imágenes externas ni nuevas dependencias. Representa regiones amplias de hombros, pecho, brazos, core, espalda, glúteos y piernas. No detalla fibras, músculos profundos ni diagnóstico de lesiones.

Para contrastar la orientación general se consultó la explicación de las vistas anterior y posterior de la figura 11.5 de OpenStax. No se copiaron sus recursos gráficos. Esa consulta no constituye una validación profesional del dibujo original. [Referencia de anatomía de OpenStax](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-2-naming-skeletal-muscles).

### Interacción

- El puntero o la pantalla táctil pueden seleccionar las regiones visibles.
- Tab recorre las cinco regiones disponibles de cada vista. Enter y Espacio alternan su selección.
- Cada región tiene nombre accesible, rol de botón y aria-pressed.
- Las casillas nativas ofrecen los siete grupos con superficies cómodas de al menos 48 px de altura.
- Cambiar la orientación conserva los grupos seleccionados y retira del recorrido de foco la vista oculta.
- La selección actualiza los ejercicios del catálogo. Se mantienen equipo, dificultad y búsqueda.
- Limpiar filtros desmarca el mapa, las casillas y las categorías.
- El mensaje de selección y el número de resultados se anuncian mediante regiones de estado. El foco permanece en el control utilizado.
- Las instrucciones se asocian al conjunto del mapa para evitar repetirlas en cada región.
- Las regiones pequeñas cuentan con controles equivalentes por texto. No se exige precisión de puntero para usar el filtro.

## Revisión y correcciones

| Área | Resultado local |
| --- | --- |
| Navegación de salto | El enlace Saltar al contenido principal conserva la sección activa, enfoca main y evita repetir la navegación. |
| Encabezados | Se usan encabezados HTML nativos para el título principal de cada vista y sus secciones. En Favoritos, el catálogo adapta sus niveles para mantener la jerarquía. |
| Nombres y relaciones | La inspección de controles en Explorar, Favoritos, Asistente, Rutinas y Mi espacio no encontró controles sin nombre ni referencias ARIA a IDs inexistentes. |
| Mapa con teclado | Se verificaron Enter, Espacio, avance con Tab y persistencia del foco tras filtrar. |
| Estados | Región seleccionada, casilla marcada, categoría activa y contador de resultados se sincronizan. |
| Detalle del ejercicio | Escape cerró el diálogo y el foco volvió al botón Ver detalle de Sentadilla. |
| Contraste | Las pruebas del sistema de diseño mantienen texto AA y bordes interactivos perceptibles. El mapa añade trazos de foco y casillas además del color. |
| Navegación móvil | Se añadió margen de desplazamiento a los controles para facilitar que el foco quede separado de la barra inferior. |
| Movimiento y colores forzados | Se mantienen las reglas de movimiento reducido y se añaden colores de sistema para las regiones del mapa. Su ejecución con tecnologías de asistencia sigue pendiente de validación específica. |

La primera implementación de la jerarquía se revisó en el árbol accesible. Se sustituyeron los ajustes de nivel mediante ARIA por elementos nativos h1, h2 y h3 para que el marcado y el árbol coincidan.

## Pruebas ejecutadas

Pasaron 58 pruebas automatizadas y la compilación TypeScript/Vite. La cobertura nueva comprueba que ambas vistas contienen regiones únicas y cubren exactamente los siete grupos. Esa prueba verifica el contrato de datos y no la precisión anatómica.

El recorrido manual de navegador comprobó lo siguiente.

1. Seleccionar Pecho con Enter mostró tres ejercicios y mantuvo el foco y el estado pulsado.
2. Seleccionar Espalda con Espacio añadió sus ejercicios a la selección.
3. La casilla Glúteos se sincronizó con las categorías y con el mapa posterior.
4. Se comprobó la selección por puntero sobre una región frontal.
5. Cambiar de orientación conservó la selección y ocultó la vista inactiva en el árbol accesible.
6. Limpiar filtros devolvió los veinte ejercicios y desmarcó los controles.
7. El enlace de salto desde Mi espacio conservó el hash home y enfocó main-content.
8. El diálogo de ejercicio se cerró con Escape y recuperó su disparador.
9. Favoritos mostró un título nativo de nivel uno y encabezados de contenido de nivel dos.
10. No se observaron errores de consola en el recorrido inspeccionado.

El mapa abierto no produjo desbordamiento horizontal en 360, 390, 430, 768, 1024 y 1440 px. El archivo accessibility-checks.json conserva los resultados de inspección y las medidas por anchura.

## Capturas

![Mapa frontal](muscle-map-front.jpg)

![Mapa posterior](muscle-map-back.jpg)

[Vista móvil con mapa abierto](muscle-map-mobile.jpg).

Las comprobaciones se realizaron en el origen de prueba 127.0.0.1:5186. Los filtros son estado de presentación durante la visita y no modifican rutinas, perfiles o sesiones.

## Zoom ampliado

El 9 de diciembre de 2026 se comprobó el zoom nativo de Chrome mediante sus controles de interfaz, al 200 % y 400 %. Al 200 % el viewport fue de 498 × 361 px CSS, con ancho de documento de 490 px y scrollWidth de 490 px. Al 400 % fue de 249 × 180 px CSS, con ancho de documento y scrollWidth de 245 px. No hubo desbordamiento horizontal de página en el catálogo inspeccionado. La tira de categorías conserva su desplazamiento horizontal propio.

Se abrió el mapa al 400 %: sus controles no excedieron el viewport y el documento mantuvo los mismos 245 px de ancho. Al terminar se restauró el zoom al 100 %. Estas mediciones no equivalen a verificar todas las pantallas o todos sus estados al ampliar.

## Auditoría automatizada

Lighthouse en modo snapshot sobre el catálogo local, con el mapa abierto, obtuvo 100 en accesibilidad. La primera ejecución detectó que el botón visible «Ver ejercicio» tenía un nombre accesible que no contenía ese texto. Se corrigió a «Ver ejercicio destacado: Sentadilla» y una segunda ejecución ya no señaló esa discrepancia ni otros fallos de accesibilidad. La puntuación automática no acredita conformidad global.

## Lector de pantalla

Las pruebas auditivas con lector de pantalla no se completaron. VoiceOver se excluyó por indicación expresa de la usuaria. Las inspecciones del árbol accesible y las pruebas de teclado descritas arriba no sustituyen una prueba auditiva real.

## Espaciado de texto

Se aplicó temporalmente una hoja de prueba con interlineado 1.5, espaciado entre letras .12em, entre palabras .16em y margen inferior de párrafos 2em, todos con prioridad sobre los estilos originales. Se retiró completamente al terminar; no añade una preferencia ni cambia el espaciado habitual de la aplicación.

Con esos valores se inspeccionaron el catálogo y el mapa abierto a 320 px, una rutina local vacía y los estados iniciales del asistente y favoritos. También se combinaron con zoom nativo al 400 % (249 px CSS) en Rutinas, Asistente, Favoritos y Mi espacio con el perfil desplegado. El documento mantuvo scrollWidth de 245 px en los cuatro casos. La tira de categorías conserva su desplazamiento propio.

Se detectó un problema real en los tres encabezados de Mi espacio: su contenido requería 205 px dentro de 171 px disponibles. Se corrigió el mínimo automático del texto flexible con min-width: 0 y overflow-wrap: anywhere. Tras la corrección, los tres encabezados midieron 171 px tanto de ancho como de contenido. Los controles visibles inspeccionados de esos estados no mostraron recorte horizontal, aparte de las categorías dentro de su tira desplazable.

## Colores forzados y movimiento reducido

Se emularon forced-colors: active y prefers-reduced-motion: reduce mediante Chrome DevTools, sin modificar preferencias del sistema operativo. Ambas consultas devolvieron true. La captura inspeccionada del catálogo mostró texto blanco sobre negro, límites visibles de controles y la navegación activa distinguible. En el perfil, Guardar perfil tuvo color calculado blanco y fondo negro con forced-color-adjust: auto.

Lighthouse señaló contraste insuficiente para ese botón durante una ejecución con colores forzados, aunque los colores calculados del navegador eran blanco sobre negro. Al retirar la emulación, la auditoría de Mi espacio con el perfil abierto obtuvo 100 en accesibilidad y no señaló fallos de contraste. Esta discrepancia limita la utilidad de esa ejecución automática bajo emulación; no se considera una validación del modo de alto contraste de Windows.

El zoom se restauró al 100 %, se retiró el estilo temporal y se cerró la página de pruebas. La rutina vacía «Revisión de accesibilidad» se creó únicamente en el almacenamiento del perfil local del navegador de pruebas. No se guardaron perfiles ni sesiones, ni se modificaron rutinas publicadas. Pasaron nuevamente las 58 pruebas y la compilación TypeScript/Vite.

## Flujos de rutinas y asistente

La continuación del 9 de diciembre recorrió una rutina temporal poblada: selección de ejercicio en la biblioteca, añadir mediante botón, crear un grupo de lunes y trasladar Sentadilla mediante Destino → Mover. El grupo y los contadores se actualizaron y el foco pasó al encabezado del destino. Esta alternativa permite organizar sin depender de arrastrar y soltar; no se probó el gesto de arrastre con dispositivos físicos.

Se buscaron propuestas con «Glúteos sin equipo» y «Core principiante», se marcaron resultados y se creó un grupo en una rutina. Se detectó que ocultar el formulario tras confirmar dejaba el foco en BODY. Ahora se enfoca el mensaje de confirmación. Se volvió a ejecutar el flujo y el foco permaneció en «Grupo creado. Puedes revisar y ajustar tus ejercicios en Rutinas».

En el diseñador local se generó una propuesta de core, se subió Dead bug, se quitó y se guardó el plan. Reordenar y quitar también perdían el foco al reconstruir las filas. Ahora se enfoca el nombre del ejercicio que ocupa el destino; si no quedan filas, se enfoca Nombre del plan. La sustitución usa la misma restauración. Se verificó Dead bug tras subirlo y Plancha tras quitarlo. Guardar lleva el foco al resultado de confirmación. No se enviaron búsquedas a un proveedor remoto.

## Registro de sesiones

Se seleccionó una sesión de la rutina de prueba. Confirmar sin marcar ejercicios mostró el error esperado. El mensaje estaba originalmente lejos del formulario, en el resumen superior; ahora el registro tiene un estado local enfocable. Se comprobó el foco en el error y después en «Entrenamiento registrado» al marcar Sentadilla y confirmar. El progreso mostró un día de actividad.

## Importación y recuperación de errores

Se seleccionó un JSON mal formado mediante el selector nativo de macOS. El respaldo mostró «El archivo no contiene un JSON válido», sin vista previa ni modificación de datos. El campo ahora tiene aria-invalid y aria-describedby hacia el límite de tamaño y el estado. Elegir después un respaldo válido vacío retiró aria-invalid, abrió la vista previa y enfocó backup-preview-title. Cancelar enfocó backup-file y confirmó que los datos no cambiaron.

La importación de perfil y sesiones también rechazó el JSON mal formado. Su error ahora se muestra junto al selector y está asociado mediante aria-describedby; el campo queda marcado como inválido. Las ramas de tamaño y lectura conservan su validación; la carga sobredimensionada no se repitió en la interfaz durante este recorrido, aunque está cubierta por las pruebas de validación existentes del respaldo.

La extensión de Chrome no permitió cargar archivos locales mediante su API por su configuración. Se usó el selector nativo, sin cambiar permisos de la extensión.

## Detalle, teclado y adaptación de estos flujos

En el diálogo de Sentadilla se comprobaron el foco inicial en Cerrar, Tab hacia favoritos, el salto desde el último enlace al primer control, Escape y devolución del foco al disparador. Añadir a mi rutina enfocó target-routine y permitió completar la adición desde el formulario inferior.

Se repitió la prueba de espaciado con interlineado 1.5, letras .12em, palabras .16em y párrafos 2em. A 320 × 256 px CSS, los resultados del asistente, la propuesta y el diálogo mantuvieron su ancho; la rutina poblada mostró «Repeticiones» con 74 px de contenido en 62 px disponibles. Se añadió overflow-wrap: anywhere a sus etiquetas y se verificó que ya no desbordaban. El diálogo midió 300 px de ancho y contenido. El selector enfocado mediante Añadir quedó entre 114 y 158 px verticales, dentro de los 256 px visibles.

Además se comprobó zoom nativo de Chrome al 400 %, confirmado en la barra del navegador: viewport 480 × 225 px CSS, scrollWidth de página 476 px en Mi espacio, Rutinas y resultados del Asistente. El diálogo midió 476 px de ancho y contenido; su selector enfocado quedó entre 98 y 142 px verticales. Estas pruebas de zoom real son distintas de la comprobación adicional de reflujo a 320 × 256 px.

Se restauró el zoom previo del sitio (75 %), se eliminó la hoja temporal, se confirmó letter-spacing normal tras recargar y se cerró la pestaña. Las dos rutinas creadas para esta revisión se retiraron. Queda un registro ficticio de sesión asociado a «Prueba accesible temporal» únicamente en el origen local 127.0.0.1:5186 del navegador de pruebas; no representa actividad real. No se alteró la aplicación publicada. Se ejecutaron nuevamente 58 pruebas, compilación TypeScript/Vite y git diff --check, sin fallos.

## Alto contraste del sistema en la Mac disponible

El 9 de diciembre de 2026 se abrió Configuración del Sistema → Accesibilidad → Pantalla en macOS 26.7.3. El estado inicial de Aumentar contraste y Reducir transparencia era desactivado. Se activó únicamente Aumentar contraste; macOS activó también Reducir transparencia de forma dependiente.

En Chrome, sin emulación ni cambio de viewport, prefers-contrast: more devolvió true y forced-colors: active devolvió false. Se revisó el catálogo local en 127.0.0.1:5186 y se comprobó lo siguiente:

- La casilla Pecho seleccionó su región frontal y mostró tres resultados. La casilla, el indicador de categoría y el texto «Grupos seleccionados. Pecho» permitieron reconocer el estado además del color.
- Se cambió a Vista posterior mediante Enter.
- Se abrió el detalle de Flexiones con Enter. Cerrar detalle recibió el foco y tuvo contorno calculado solid. Escape cerró el diálogo y devolvió el foco a Ver detalle.
- La búsqueda Core principiante en el asistente mostró dos coincidencias y su mensaje de estado.
- La captura inspeccionada mostró texto y controles visibles, límites del mapa, casillas y selección. El viewport real del navegador en esta prueba fue 2560 px CSS, con scrollWidth de 2540 px.

No se observó un fallo adicional en ese recorrido. Se desactivó Aumentar contraste al terminar y se verificó que Reducir transparencia también quedó desactivado, como al inicio. La página volvió a informar prefers-contrast: more = false. Se cerró la pestaña temporal. No se utilizó VoiceOver ni se modificó su configuración.

Esta comprobación usa el ajuste real de macOS; no valida los temas de contraste de Windows. La prueba anterior de forced-colors en Chrome continúa identificada como emulación.

## Dispositivos físicos: disponibilidad y prueba pendiente

Se comprobó la aplicación en el entorno de escritorio de la Mac disponible. No se ejecutaron pruebas táctiles en un móvil físico. El inventario USB no devolvió nombres de iPhone, iPad, Android, Pixel o Samsung. La utilidad xctrace no está disponible y adb no está instalado. Esto describe las limitaciones de acceso de esta sesión, no demuestra que no existan otros dispositivos por Wi-Fi. No se instalaron herramientas ni se cambiaron permisos.

Para completar la validación móvil, registrar dispositivo, versión del sistema, navegador, versión de FitFinder y resultado de estos pasos. La versión abierta debe incluir los cambios locales revisados; la publicación anterior puede no contenerlos.

| Paso en hardware real | Resultado esperado | iOS / Safari | Android / Chrome |
| --- | --- | --- | --- |
| Abrir catálogo y girar el dispositivo | Sin contenido cortado, barra inferior utilizable | Pendiente | Pendiente |
| Ampliar texto y usar zoom del navegador | Textos y controles accesibles, sin bloquear la ampliación | Pendiente | Pendiente |
| Abrir teclado en búsqueda y escribir | Campo y resultados alcanzables al cerrar el teclado | Pendiente | Pendiente |
| Seleccionar mapa y casillas, cambiar orientación | Selección equivalente y resultados sincronizados | Pendiente | Pendiente |
| Abrir detalle, recorrer hasta Añadir y cerrar | Se puede desplazar el contenido y cerrar el diálogo | Pendiente | Pendiente |
| Crear rutina y grupo y añadir mediante botones | Funciona sin exigir arrastrar | Pendiente | Pendiente |
| Generar propuesta y editar valores | Teclado adecuado y controles visibles | Pendiente | Pendiente |
| Enviar registro inválido y después válido de prueba | Error local visible y confirmación distinguible | Pendiente | Pendiente |
| Elegir archivo inválido y cancelar un respaldo válido | Explicación junto al selector, sin importación involuntaria | Pendiente | Pendiente |

En un equipo Windows real con tema de contraste activo, comprobar también texto, foco, botones seleccionados, casillas nativas, regiones del SVG, diálogo y errores de archivo. Registrar el tema y navegador usados. Esa prueba sigue pendiente por falta de acceso a Windows; no se sustituye por el ajuste de macOS ni por un viewport móvil.

## Prueba en iPhone físico mediante Duplicación del iPhone

La usuaria habilitó Duplicación del iPhone en la Mac y se accedió al dispositivo real mediante com.apple.ScreenContinuity. Se abrió Safari en una pestaña nueva y se probó https://fit-finder-coral.vercel.app/. No se leyó el modelo ni la versión de iOS; no se atribuye esta prueba a un modelo concreto. La captura de duplicación mide 708 × 1562 px y no debe interpretarse como el viewport CSS de Safari.

Esta prueba corresponde a la versión publicada. En el catálogo observado no estaba la sección del mapa muscular que sí existe en el código local; por ello no verifica el mapa ni las últimas correcciones locales de foco o importación en el teléfono.

### Búsqueda, detalle y rutina

- Explorar ejercicios llevó al catálogo. Escribir Sentadilla mostró un ejercicio disponible.
- Ver ejercicio abrió el diálogo; el botón Cerrar mostró un contorno de foco visible.
- Añadir a mi rutina desplazó el diálogo al formulario inferior y abrió el selector nativo de rutina.
- Se escribió «Prueba iPhone accesibilidad» en el nombre, se conservó la prescripción de 3 series y 12 repeticiones y se confirmó Agregar a mi rutina. Se mostró «Ejercicio agregado a tu rutina».
- Ver mis rutinas abrió la sección correspondiente. Crear grupo desplegó Día y Nombre del grupo; no se guardó un grupo en esta prueba.
- Se retiró únicamente la rutina temporal mediante Eliminar rutina → Sí, eliminar. Se comprobó el estado vacío de rutinas después de retirarla. No se registraron sesiones ni perfiles en el iPhone.

La entrada se hizo desde la Mac a través de la duplicación. Se observó la barra de accesorios de edición de iOS, pero no el teclado virtual completo. No se considera validado su comportamiento con el teclado táctil físico del teléfono abierto. El desplazamiento mediante la duplicación tuvo respuestas diferidas y se usó también Buscar en la página de Safari para alcanzar controles; esto no acredita un fallo del desplazamiento táctil de la web.

### Zoom del navegador y defecto encontrado

En el control nativo Page Zoom de Safari se pulsó dos veces A grande y después dos veces A pequeña para restaurar el tamaño previo. Los textos y la navegación de Rutinas se redistribuyeron. El control observado no mostró porcentaje; no se afirma que esta ampliación fuera del 200 % ni 400 %.

Al enfocar Nombre de la nueva rutina, Safari amplió automáticamente el contenido y la cabecera del diálogo quedó parcialmente fuera de vista. Esa ampliación persistió al pasar a Rutinas hasta usar Page Zoom. Se preparó una corrección local: a anchos de hasta 900 px, los inputs de texto/número, select y textarea de #app tienen un tamaño mínimo de 16 px (o 1rem si fuera mayor). No se añade user-scalable=no ni maximum-scale y se conserva el zoom manual.

En la verificación local de Chrome a 320 px CSS, target-routine, target-group, new-routine-name, add-sets y add-reps calcularon 16 px. El diálogo tuvo 300 px tanto de ancho como de contenido; el meta viewport siguió siendo width=device-width, initial-scale=1.0. Las 58 pruebas y la compilación TypeScript/Vite pasaron. La corrección aún debe publicarse y volver a comprobarse en el mismo iPhone: la medición local no demuestra por sí sola la desaparición del autozoom en Safari.

### Contraste real de iOS

Se abrió Increase Contrast desde la búsqueda del iPhone. El estado inicial era desactivado; Differentiate Without Color y On/Off Labels ya estaban activados y se conservaron. Se activó únicamente Increase Contrast, se confirmó su interruptor activo y se volvió a Safari.

Con ese ajuste real se inspeccionaron el estado vacío de Rutinas, la navegación inferior y el Asistente. Core principiante produjo un mensaje visible de dos coincidencias. Los textos, campos, contornos y navegación siguieron visibles en el recorrido observado. No se midieron ratios fotométricos de pantalla ni se equipara esta opción a los temas de contraste de Windows.

Al terminar se desactivó Increase Contrast y se comprobó el interruptor apagado, con los demás ajustes intactos. La rutina temporal se había retirado y el zoom de página se había devuelto al tamaño anterior. VoiceOver no se utilizó.

### Pendiente después de este recorrido físico

- Publicar la versión con mapa, correcciones previas y campos móviles de 16 px; repetir el foco del campo que provocó autozoom y el mapa en este iPhone.
- Probar rotación y gestos de pinza directamente en el teléfono, teclado virtual completo y selección de archivos con el selector de iOS.
- Completar registro de sesiones, propuestas editables e importación con errores en la versión actualizada del iPhone.
- Android físico y temas de contraste de Windows siguen sin acceso en esta sesión.

## Publicación de las correcciones

El 9 de diciembre de 2026 se publicó el commit 963abe79eeb4e23a7b9dfd1604754d79be86ade6 mediante GitHub Desktop, después de que el push por CLI recibiera HTTP 403. Vercel confirmó Production Ready para ese commit y el despliegue JDZvJ2unRfRLtwTsbmnJpqmw34Zd. En https://fit-finder-coral.vercel.app/ se comprobó la presencia de .muscle-map y de los recursos index-YroE37YS.js e index-Cj7RzXsN.css, coincidentes con la compilación local que pasó 58 pruebas.

Al reconectar Duplicación del iPhone, el sistema solicitó desbloquear físicamente el dispositivo y después dejarlo bloqueado. La usuaria completó ambos pasos y se pudo repetir el recorrido físico siguiente sobre la versión publicada.

### Mapa muscular en el iPhone actualizado

Se recargó Safari en fit-finder-coral.vercel.app y se comprobó la aparición de Explora desde el mapa muscular. Al abrirlo, la silueta frontal y sus dos botones de orientación quedaron visibles.

1. Se pulsó una región de Pecho directamente en el SVG. Las dos regiones se iluminaron y la categoría Pecho quedó seleccionada.
2. Se cambió a Vista posterior, conservando Pecho seleccionado.
3. Se pulsó una región de Glúteos en el SVG posterior. Se iluminaron ambas regiones y se añadió Glúteos a las categorías seleccionadas.
4. Las casillas Pecho y Glúteos se mostraron marcadas. Se marcó Espalda mediante su casilla y la silueta posterior resaltó también la región de espalda.
5. El estado mostró «Grupos seleccionados. Pecho, Glúteos, Espalda» y el catálogo indicó nueve ejercicios disponibles.
6. Limpiar filtros retiró las marcas y llevó el foco a la búsqueda. Al cerrar el desplegable se confirmó Todos seleccionado y veinte ejercicios disponibles.

### Repetición del campo que provocaba autozoom

Se abrió Sentadilla desde Ver ejercicio y se pulsó Añadir a mi rutina. El formulario inferior y el selector nativo siguieron accesibles. Después de cerrar el selector se enfocó Nombre de la nueva rutina y se escribió «Prueba de zoom».

En esta repetición no se observó el aumento automático de escala anterior: el ancho del formulario y el texto circundante permanecieron estables y la cabecera completa, incluido Cerrar, permaneció visible. Se cerró el diálogo desde su botón mientras el nombre estaba enfocado; el foco regresó a Ver ejercicio y el catálogo conservó su escala, sin recorte lateral residual. No se pulsó Agregar a mi rutina: el texto no se guardó y no se crearon rutinas ni sesiones durante esta repetición.

Estos resultados corresponden al iPhone físico controlado mediante Duplicación del iPhone, en Safari y con el ajuste ya desplegado. No se activó VoiceOver, no se cambiaron las preferencias de contraste ni el zoom manual del teléfono en este recorrido. No sustituyen las pruebas pendientes con gestos de pinza, teclado virtual completo, Android o temas de contraste de Windows.

## Teclado virtual, rotación y pinza: continuación guiada

Se inspeccionaron los controles de Duplicación del iPhone. El menú Visualización ofrece Inicio, Selector de apps, Spotlight y tamaños de la ventana; no se encontró un control de rotación. La interfaz de automatización disponible tampoco expone un gesto multitáctil de pinza. Se propuso una comprobación directa en el teléfono para distinguir el teclado virtual de la entrada desde la Mac.

La usuaria pidió omitir la prueba del teclado virtual. Queda registrada como no realizada por decisión de la usuaria, sin atribuirle un resultado satisfactorio. La usuaria pidió posteriormente omitir también rotación y zoom con pinza. Las tres pruebas quedan omitidas por su decisión y no se consideran aprobadas. No se utilizó VoiceOver.

## Alcance pendiente

Esta entrega completa una revisión técnica y manual de teclado, marcado, árbol accesible, contraste y adaptación del mapa. No constituye una certificación global WCAG 2.2 AA.

Se completó el recorrido descrito con Aumentar contraste real de macOS. Se realizó el recorrido parcial en iPhone físico descrito arriba. El mapa y el ajuste del autozoom se repitieron satisfactoriamente con la versión publicada. Siguen pendientes los escenarios móviles no recorridos, Android físico y un tema de contraste real de Windows. El recorrido cubre los flujos locales enumerados arriba, sin pretender cubrir exhaustivamente todas las combinaciones de datos, validaciones o proveedores remotos. No se ejecutó axe de forma independiente; se utilizó Lighthouse sin incorporar nuevas dependencias al proyecto. VoiceOver permanece excluido por indicación de la usuaria.

El dibujo es un mapa esquemático por grupos. Una colección con precisión anatómica clínica requiere revisión profesional y recursos adecuados antes de presentar el mapa con ese alcance.

## Archivos

- src/data/muscle-map.ts define silueta y regiones de las dos orientaciones.
- src/components/muscle-map.ts implementa controles, teclado y sincronización.
- src/main.ts integra el filtro, corrige el salto de navegación y adapta los encabezados.
- Los componentes de rutinas, biblioteca lateral, asistente y seguimiento utilizan encabezados nativos coherentes.
- src/styles/premium.css incluye las regiones, foco, controles equivalentes y adaptación.
- tests/muscle-map.test.mjs verifica el contrato del mapa.
