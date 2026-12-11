# Plan de desarrollo

## 1. Explorar — implementada

Archivos: configuración raíz, `src/types/exercise.ts`, `src/data/exercises.ts`, `src/filter-exercises.ts`, `src/components/filters.ts`, `src/components/exercise-card.ts`, `src/main.ts`, `src/styles/main.css` y recursos en `public/`.

Aprendizaje: tipos de unión, funciones puras, composición de componentes DOM y eventos. Los tres filtros se combinan mediante AND. El estado está en los controles; el renderizado deriva de ese estado y no modifica el catálogo original. Consulta el README para las pruebas manuales.

## 2. Detalle — implementada

Creado `src/components/exercise-detail.ts`; tarjetas, composición y estilos adaptados. Un diálogo nativo muestra todos los datos en un panel lateral de escritorio y uno inferior en móvil. Incluye Escape, foco inicial, modalidad nativa, devolución del foco, cierre por botón y fondo. Verificado con teclado y en 375 px. Auditoría con lector de pantalla pendiente. Consulta el README para la explicación y pruebas.

## 3. Favoritos — implementada

Añadidos `src/services/storage.ts`, `src/state/favorites.ts`, `src/components/favorite-button.ts` y la vista Favoritos, integrada en `src/main.ts`. IDs persistidos en `fitfinder.favorites.v1`, validación de datos y avisos ante errores. Tarjetas y detalle permiten guardar/quitar. Verificadas recarga, filtros y teclado en navegador; nueve pruebas automatizadas de almacenamiento en `tests/favorites.test.mjs`. Consulta el README para la explicación y pruebas.

## 4. Rutinas — implementada; publicación pendiente

Añadidos modelo, estado y componentes de rutinas. Permite crear desde la vista o el detalle, añadir ejercicios sin duplicados, guardar series/repeticiones, quitar ejercicios, renombrar y eliminar con confirmación. Persistencia versionada y validada. Paleta adaptada a negro, oliva y lima según la referencia del usuario. Trece pruebas automatizadas; flujo de recarga y responsive verificado en navegador. Auditoría con lector de pantalla y publicación en GitHub/Vercel pendientes.

Cada etapa se entrega y explica por separado. Continuar solo después de la confirmación del usuario.

## 5. Preparación de publicación — implementada

Añadidas configuración de GitHub Actions, configuración de Vercel, versión de Node y pruebas del catálogo. Las 16 pruebas y la compilación pasan localmente. El primer commit ya fue creado por el usuario; las mejoras posteriores y el despliegue siguen pendientes. Pasos concretos en `docs/PUBLICACION.md`. La ejecución remota del workflow no se ha verificado.

## 6. Legibilidad y edición — implementada

Conservación de borradores al reconstruir las rutinas, formularios con nombre accesible, mensajes locales y texto/controles ampliados. Filtros y tarjetas en una columna para móviles pequeños. Pruebas de navegador a 320, 768 y 1280 px, 16 pruebas automatizadas y compilación correctas. Explicación y reproducción en `docs/ETAPA-6.md`. Vercel queda aplazado a petición del usuario.

## 7. Organización de rutinas — implementada

Ejercicios numerados, controles accesibles para subir/bajar, persistencia del orden, protección de límites y conservación de borradores. Diecinueve pruebas y compilación correctas; teclado y móvil verificados en navegador. Explicación en `docs/ETAPA-7.md`. Vercel continúa aplazado.

## 8. Respaldo de datos — implementada

Descarga JSON versionada de favoritos/rutinas, importación validada con resumen y confirmación, combinación aditiva sin duplicados y errores de almacenamiento comunicados. Veinticuatro pruebas automatizadas y compilación correctas. Explicación en `docs/ETAPA-8.md`. Vercel continúa aplazado.

## 9. Duplicación de rutinas — implementada

Copias independientes con ID nuevo, nombres consecutivos y prescripciones guardadas. Persistencia, navegación por teclado y diseño móvil verificados. Veintisiete pruebas y compilación correctas. Explicación en `docs/ETAPA-9.md`. Vercel sigue aplazado.

## 10. Recuperación de rutinas — implementada

Deshacer la última eliminación durante la sesión de página, con restauración de ID, posición y configuración guardada. Teclado, foco, persistencia y móvil verificados. Treinta pruebas y compilación correctas. Explicación en `docs/ETAPA-10.md`. Vercel sigue aplazado.

## 11. Cierre de portafolio — implementada

README consolidado, explicaciones históricas conservadas, guía de demostración y estado de publicación corregido. Treinta pruebas, compilación y flujo principal de producción local verificados. Detalles y límites en `docs/ETAPA-11.md`. Funciones de la primera versión completas; accesibilidad integral y Vercel pendientes.

## 12. Teclado y estructura accesible — implementada

Atajo con modificador, límites de foco del diálogo, descripción asociada y títulos de vista. Revisión de etiquetas y cuatro combinaciones principales de contraste. Treinta y dos pruebas y compilación correctas. Detalles, fuentes y pruebas pendientes en `docs/ETAPA-12.md`. No equivale a una auditoría WCAG completa.

## Publicación — verificada

El propietario publicó https://fit-finder-coral.vercel.app/. Verificados catálogo, búsqueda, detalle, favoritos, rutinas y recarga en el sitio público; móvil a 375 px sin desbordamiento. Se retiraron solo los datos creados para QA. README y guía de presentación actualizados con la URL.

## 13. Presentación del enlace — preparada localmente

Imagen de vista previa, Open Graph, URL canónica, robots y sitemap. Compilación, metadatos y recursos de `dist` verificados. Explicación en `docs/ETAPA-13.md`. Commit, despliegue y comprobación de las tarjetas en plataformas públicas pendientes.

## 14. Verificación de metadatos públicos — completada

Commit `62724c0` sincronizado con la referencia local de origin/main. Verificados en el navegador del sitio publicado: URL canónica, título e imagen Open Graph, robots.txt, sitemap e imagen JPEG de 1200 × 630. Sin cambios en datos del usuario. La tarjeta de cada plataforma social sigue sin verificarse. Registro en `docs/ETAPA-14.md`.

## Optimización de recursos — publicada y verificada

Después del mapa muscular y de cerrar el alcance de accesibilidad, se generaron 80 variantes WebP de las veinte ilustraciones. La colección de máxima resolución pasa de 30,59 MB a 1,33 MB; los originales se conservan para PDF y fallback. Integración en todas las superficies visuales, 60 pruebas y compilación verificadas. Evidencia, límites y regeneración en [RECURSOS.md](redesign/RECURSOS.md). Publicación verificada en Vercel mediante el commit c9d5294; mediciones reales de rendimiento pendientes.

## Flujos E2E — publicados y verificados en CI

Ocho flujos en Chromium y WebKit móvil emulado: 16 ejecuciones aprobadas, además de 60 pruebas existentes y compilación. Los contextos y el origen de pruebas están aislados de los datos personales. Workflow publicado con artefactos de diagnóstico; ejecución remota #10 aprobada para el commit 29341ac. Detalles en [E2E.md](quality/E2E.md). No se realizaron las pruebas físicas de teclado virtual, rotación ni pinza omitidas por la usuaria.

## Presupuestos de recursos — publicados

Control del JS y CSS iniciales, chunks dinámicos y colección WebP, con límites que hacen fallar la validación si se exceden. Incluye dependencias estáticas del manifiesto de Vite y prueba de rechazos. Las 61 pruebas, compilación y presupuesto pasan localmente. Publicado el commit 1bc1e4d y verificado su despliegue listo en Vercel; Ejecutor fijado en Ubuntu 24.04 mediante b275ae6 después de una descarga lenta en Ubuntu 26.04; CI #12 aprobado en 1 minuto y 54 segundos y b275ae6 listo en Vercel. Ejecución #11 reemplazada y cancelada. No equivale a medir Core Web Vitals ni al iPhone físico. Detalles en [RENDIMIENTO.md](quality/RENDIMIENTO.md).

## Carga en navegador — publicada y verificada

Seis cargas aisladas en Chromium, tres en escritorio y tres en móvil emulado. Registra LCP, CLS inicial y recursos; comprueba WebP, ausencia de PNG y PDF al inicio y límite de 1 MB de recursos locales observados. Las seis cargas y la compilación pasan. Publicado el commit 16cc2bd; CI #13 aprobado, informe remoto disponible y despliegue listo en Vercel. Condiciones y límites en [CARGA-LAB.md](quality/CARGA-LAB.md).

## Agenda mensual — publicada y verificada

Fechas opcionales por grupo, agenda por mes con acceso al grupo, reprogramación y retirada de fecha. Compatibilidad con rutinas existentes, respaldos y plantillas; fecha en el PDF revisado visualmente. Las fechas civiles evitan desplazamientos por zona horaria. Detalles y alcance en [AGENDA-MENSUAL.md](AGENDA-MENSUAL.md). Publicado 588a056; CI #14 aprobado y agenda visible en Vercel.

## Mi espacio conectado con la agenda — publicado y verificado

El panel de hoy y la semana actual respetan las fechas de cada grupo; los planes sin fecha se identifican como semanales. El selector de entrenamiento muestra la fecha planificada sin cambiar la fecha real del registro. Pruebas de semanas, cambios de año, años bisiestos e integración en ambos navegadores. Detalles en [PLANIFICACION-SEMANAL.md](PLANIFICACION-SEMANAL.md). Publicado b94493f, CI #15 aprobado y despliegue listo y comprobado en Vercel.

## Historial por ejercicio — publicado y verificado

Filtro por ejercicio, tabla de fechas y prescripciones completas, diez registros por página y acceso a registros anteriores. Compatible con sesiones guardadas e importadas, sin cambiar almacenamiento. Se validaron 68 pruebas, 22 recorridos E2E, seis cargas de laboratorio, compilación y presupuestos. Detalles y límites en [HISTORIAL-EJERCICIOS.md](HISTORIAL-EJERCICIOS.md). Publicado 4f4c4e8, CI #16 aprobado y versión lista en Vercel.

## Corrección de registros — publicada y verificada

Edición de series, repeticiones y carga por ejercicio, cancelación y deshacer la última corrección durante la visita. Conserva el resto de la sesión y valida antes de persistir. Detalles en [CORRECCION-REGISTROS.md](CORRECCION-REGISTROS.md). Publicado 0b2bf72; CI #17 aprobado y versión lista en Vercel.

## FitFinder Progress — publicado y verificado

Centro visual integrado en Mi espacio, con períodos compartidos, carga por ejercicio, volumen semanal, comparación anterior, distribución muscular, calendario completo por ventanas, marcas, frecuencia y constancia. Solo usa sesiones realizadas; recalcula tras corregir y deshacer. Benchmark de seis aplicaciones documentado, diseño grafito/lima y gráficos ligeros con controles y tablas accesibles. 79 pruebas, 38 recorridos E2E, seis cargas, compilación y presupuestos verificados. Capturas reales y límites en [FITFINDER-PROGRESS.md](FITFINDER-PROGRESS.md). Publicado `b7b857e`; CI #18 aprobado y Vercel Ready/Current verificado en el dominio principal.


## Registro con contexto — publicado y verificado

En el formulario existente de Mi espacio, cada ejercicio muestra su último registro anterior a la fecha elegida y permite consultar hasta tres sesiones, copiar sus valores y deshacer la copia. No marca ejercicios ni guarda automáticamente; las rutinas permanecen intactas. La referencia se actualiza tras corregir/deshacer registros sin sobrescribir borradores. 83 pruebas de lógica, 44 recorridos E2E, seis cargas, compilación y presupuestos aprobados. [Detalles y capturas](REGISTRO-CONTEXTO.md). Publicado `687e7da`; CI #19 aprobado, Vercel Ready y seis comprobaciones en producción correctas.


## FitFinder Body Intelligence — publicado y verificado

Atlas SVG original frontal/posterior, tres modos (explorar, actividad y distribución), ventanas temporales y fechas personalizadas. Analítica regional coherente con Progress y actualizada tras corregir/deshacer; navegación hacia biblioteca, detalle, historial, asistente y constructor. Sin datos ficticios, secundarios inventados ni recuperación fisiológica. 91 pruebas, 54 recorridos E2E, seis cargas, compilación y presupuestos aprobados. [Entrega, archivos, capturas y límites](BODY-INTELLIGENCE.md), [benchmark de siete marcas](BODY-BENCHMARK.md). Publicado `baa1e76`; CI #20 aprobado, Vercel Ready y diez flujos de producción correctos.


## FitFinder Signature Experience — publicado

Refinamiento integral sin nuevas funciones: dirección Intelligent Fitness con energía deportiva y ritmo editorial, monograma/favicons originales, DS2 centralizado, jerarquía diaria y registro prioritarios, biblioteca legible, atlas/gráficos abiertos y controles consistentes. Tres rondas visuales, 216 capturas antes/intermedias/finales y matriz de ocho anchos en ambos motores. 91 pruebas, 58 E2E, seis cargas, compilación y presupuestos aprobados. [Entrega](SIGNATURE-EXPERIENCE.md), [benchmark](SIGNATURE-BENCHMARK.md), [Design System](SIGNATURE-DESIGN-SYSTEM.md), [galería](SIGNATURE-GALLERY.md). Publicado `f5b0451`, CI #21 aprobado, Vercel Ready y veinte pruebas de producción correctas.


## Respaldo integral — publicado

Formato v2 que reúne favoritos, rutinas/grupos/agenda, perfil y sesiones. Vista previa de nuevas sesiones, repetidas y diferencias; conserva correcciones y perfil existentes. Compatible con archivos v1, validación completa y límites antes de escribir, cancelación y advertencias ante fallos de persistencia. 95 pruebas, 70 E2E y seis cargas aprobadas; compilación y presupuestos correctos. [Entrega, capturas y límites](RESPALDO-INTEGRAL.md). Publicado `442b9bd`: CI #22 aprobado, Vercel Ready y doce pruebas de producción correctas.


## FitFinder Live Workout — publicado y verificado

Entrenamiento preparado/en curso/pausado/interrumpido/completado/cancelado, series variables con calentamiento/efectiva, kg/lb, esfuerzo y notas, relojes por referencias temporales, recuperación y respaldo independiente del borrador. Inicio desde grupos/agenda/Mi espacio o selección manual, gestión dinámica e instrucciones/historial/mapa. Resumen exacto integrado con Progress, Body, historial y agenda, corrección/deshacer conservados. 117 pruebas, 86 E2E y seis cargas aprobadas; compilación y presupuestos correctos. [Entrega y arquitectura](LIVE-WORKOUT.md), [benchmark](LIVE-WORKOUT-BENCHMARK.md), [galería](LIVE-WORKOUT-GALLERY.md). Publicado en `08e8bdf` junto con las dos etapas siguientes. Offline Ready añade recarga sin red tras preparación; los avisos de fondo no están garantizados.


## FitFinder Offline Ready — publicado y verificado

Preparación opcional de 93 recursos estáticos (2,5 MB), apertura/recarga y recuperación de Live Workout sin red, biblioteca e ilustraciones, agenda, Mi espacio, Body y Progress. Verificación y reparación de descargas, eliminación que conserva datos personales y actualizaciones explícitas bloqueadas con sesiones activas o varias pestañas. Manifiesto web y configuración del worker, sin dependencias nuevas. 123 pruebas, 94 E2E, seis cargas, compilación y presupuestos aprobados. [Entrega, arquitectura, capturas y límites](OFFLINE-READY.md). Publicado junto con Live Workout y Corrección por serie en `08e8bdf`. La compilación publicada incluye 96 recursos estáticos. PDF y proveedor de IA necesitan red; no se afirman instalación nativa, pruebas físicas ni alarmas de fondo garantizadas.


## Corrección por serie — publicada y verificada

Editor individual para registros detallados: repeticiones, kg/lb sin pérdida de precisión al cambiar unidad, calentamiento/efectiva, RPE/RIR y notas. Añadir/quitar con confirmación, guardar explícito, cancelar y deshacer completo; conserva metadatos y otros ejercicios y recalcula Progress/Body. Guardas para borradores obsoletos y cambios consecutivos desde otras pestañas; respaldo accesible de cambios en memoria ante cuota bloqueada. Incluido en la descarga offline. 128 pruebas, 106 E2E y seis cargas aprobadas, compilación y presupuestos correctos. [Entrega y capturas](CORRECCION-POR-SERIE.md). Publicado junto con Live Workout y Offline Ready en `08e8bdf`: GitHub Actions #23 aprobado, Vercel Production Ready y 44/44 pruebas de producción aprobadas. [Acta](releases/2026-12-10-production.json).


## Repetir un entrenamiento — publicado y verificado

Revisión y preparación explícita desde el historial, búsqueda por nombre/ejercicio/fecha y paginación de veinte sesiones. Conserva series variables y cargas exactas; reinicia esfuerzo/notas, relojes y estado de realización. No reemplaza borradores activos ni altera el original; rechaza vistas previas obsoletas y cambios consecutivos de otra pestaña. Compatible con registros agregados y uso sin red tras descargar la app. 132 pruebas, 112 E2E y seis cargas aprobadas; seis recorridos específicos repetidos tras el ajuste visual final. [Entrega y capturas](REPETIR-ENTRENAMIENTO.md). Publicado en `04a27f9`: CI #24 aprobado, Vercel Ready y 22/22 pruebas de producción aprobadas. [Acta](releases/repeat-production.json).


## Diario de entrenamientos — publicado y verificado

Consulta de sesiones completas en Mi espacio, búsqueda sin acentos y fechas inclusivas, páginas de diez tarjetas y detalle de series/notas construido al abrir. Totales exactos con las funciones existentes, acceso al registro preciso del editor con corrección/deshacer y selección de sesión para revisar antes de repetir; protección del entrenamiento activo. Incluido en la descarga offline. 136 pruebas, 120 E2E y seis cargas aprobadas, cuatro capturas y comprobación con mil sesiones. [Entrega y límites](DIARIO-ENTRENAMIENTOS.md). Publicado en `1a8bb9d`: CI #25 aprobado, Vercel Ready y 14/14 pruebas de producción aprobadas. [Acta](releases/diary-production.json).


## Corregir datos de sesión — publicado y verificado

Nombre, fecha realizada, duración y notas desde el diario, con guardado explícito, cancelación y deshacer de la última corrección de la visita. Conserva series, cargas, origen y otros registros; mantiene segundos exactos al no cambiar minutos. Recalcula la actividad y se integra con respaldo y repetición. Rechaza editores/deshacer obsoletos y cambios consecutivos de otras pestañas; respaldo accesible ante fallos de persistencia. 141 pruebas, 130 E2E y seis cargas aprobadas; cuatro capturas, teclado/320 px/alto contraste y uso offline. [Entrega y límites](DATOS-DE-SESION.md). Publicado en `89c9e38`: CI #26 aprobado, Vercel Ready y 18/18 pruebas de producción aprobadas. [Acta](releases/session-edit-production.json).


## Comparar sesiones — publicado y verificado

Comparación explícita de dos entrenamientos desde el diario, búsqueda y veinte opciones por página. Tarjetas de volumen y tablas de totales/ejercicios con diferencias B − A; ausencia diferenciada de cero y avisos sobre agregados y calentamientos. Se actualiza tras corregir/deshacer y funciona sin red después de preparar la descarga. Sin escrituras ni nuevas dependencias. 146 pruebas, 138 E2E y seis cargas aprobadas; ocho recorridos específicos finales y cuatro capturas. [Entrega y límites](COMPARAR-SESIONES.md). Publicado en `d7f8062`: CI #27 aprobado, Vercel Ready y 18/18 pruebas de producción aprobadas. [Acta](releases/comparison-production.json).


## Market Readiness MR1 — etapa local

Nueva dirección integral: [diagnóstico comercial](MARKET-READINESS.md), [estrategia](PRODUCT-STRATEGY.md) y [roadmap maestro vigente](MASTER-ROADMAP.md). Se conservan estas entregas como archivo histórico. Protección uniforme del perfil/historial ante pestañas obsoletas, comunicación local y recuperación; benchmark de once referencias, riesgos, diseño, IA, beta y negocio. 151 pruebas de unidad, 154 E2E sin retries y seis cargas aprobadas; compilación, presupuestos, auditoría npm y revisión visual correctos. Capturas y límites en Market Readiness. No publicado; sin contratación ni costos externos.


## MR2 — Integridad y portabilidad recuperables — local

[Entrega y límites](DATA-PORTABILITY.md): snapshots en rutinas/favoritos, restauración confirmada mediante journal duradero, reintento y recuperación tras recarga sin red, originales ante corrupción y multipart para historiales grandes. Conserva datos y respaldos v1/v2. 165 pruebas de unidad, 166 E2E sin retries, dos verificaciones enfocadas de doce recorridos y seis cargas aprobadas. Compilación, presupuestos y revisión visual correctos. Sin publicación. Resultados finales y capturas en la entrega; concurrencia estricta entre procesos y cuota física no se declaran resueltas.


## MR2.1 — Edición protegida entre pestañas — local

[Entrega y pruebas](WRITE-ACCESS.md): una editora nativa con Web Locks, lectoras con consulta y respaldo, espera cancelable, traspaso sin recarga automática y rechazo de snapshots antiguos. Integra Live, perfil/historial, rutinas, favoritos, asistente, journal y uso offline. 175 pruebas de unidad, 184 E2E sin retries y seis cargas aprobadas; compilación, presupuestos y revisión visual correctos. Sin publicación; transición desde versiones antiguas y límites de datos explícitos.
