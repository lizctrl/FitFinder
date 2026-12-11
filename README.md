# FitFinder

## Preparación comercial

La estrategia vigente y la siguiente prioridad se concentran en [Market Readiness](docs/MARKET-READINESS.md) y [Master Roadmap](docs/MASTER-ROADMAP.md). Las etapas anteriores conservan su evidencia histórica; no significan aceptación comercial. Las etapas locales MR1 y [MR2 — portabilidad recuperable](docs/DATA-PORTABILITY.md) refuerzan guardado y respaldo; todavía no están publicadas. [MR2.1 — Edición entre pestañas](docs/WRITE-ACCESS.md) añade una editora nativa y consulta/respaldo desde las demás, también local y sin publicar.

**[Ver FitFinder publicado](https://fit-finder-coral.vercel.app/)**

Descubre ejercicios y construye rutinas a tu medida. Aplicación de portafolio desarrollada con **TypeScript y Vite**, sin framework de UI, con almacenamiento local y pasarela de IA opcional en servidor. Las cuentas y la sincronización permanecen pendientes.

![Catálogo FitFinder en negro y verde lima](docs/etapa-6-legibilidad.png)

## Funciones

- Catálogo local de 20 ejercicios con búsqueda tolerante a tildes, categorías y filtros combinables.
- Detalle con músculos, equipamiento e instrucciones; panel adaptable con navegación por teclado.
- Favoritos persistentes y vista con búsqueda y filtros.
- Rutinas editables con series, repeticiones, orden de ejercicios y duplicación independiente. Agenda mensual local con fecha opcional por grupo.
- Confirmación al eliminar y recuperación de la última rutina eliminada durante la sesión.
- Exportación e importación de respaldos JSON, con validación, resumen y confirmación aditiva.
- Estados vacíos, validación de formularios y avisos si el navegador no puede guardar datos.

## Evolución del producto

La vista **Mi espacio** reúne perfil opcional, agenda semanal, propuestas editables, plantillas y sesiones realizadas con progreso registrado. Los entrenamientos incluyen pausas y duración estimada. La búsqueda conceptual y el generador local funcionan sin proveedor.

Para usar IA generativa, configura una pasarela compatible con Chat Completions siguiendo la [guía de configuración](docs/IA-CONFIGURACION.md). Las claves pertenecen al servidor. El proveedor permanece desactivado hasta completar su configuración y autorización.


El asistente local permite buscar ejercicios con términos como “glúteos sin equipo”, revisar las coincidencias y crear un grupo en una rutina con confirmación. El historial de búsquedas es optativo y se guarda únicamente en el navegador. Su motor utiliza reglas del catálogo. Consulta el [diagnóstico, arquitectura y roadmap](docs/EVOLUCION-2026-12.md) para conocer el alcance implementado y los requisitos pendientes de IA generativa.

## Ejecutar localmente

Requiere **Node.js 22** y npm. `.nvmrc` y GitHub Actions utilizan esa versión mayor.

```bash
npm ci
npm run dev
```

Abre la URL que indique Vite. Si utilizas nvm, ejecuta `nvm use` antes de instalar.

| Comando | Resultado |
| --- | --- |
| `npm run dev:ai` | Pasarela local opcional, desactivada sin variables de proveedor |
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm test` | Pruebas de catálogo, filtros, estado, persistencia y respaldos |
| `npm run build` | Comprobación de TypeScript y compilación en `dist/` |
| `npm run test:e2e` | Compilación y recorridos de interfaz en Chromium y WebKit móvil emulado |
| `npm run preview` | Vista local de la última compilación de producción |
| `npm run check:security` | Consulta npm y falla ante alertas moderadas o superiores o auditoría no disponible |

[Control de dependencias](docs/DEPENDENCY-SECURITY.md): incluye desarrollo y no instala correcciones. El paso queda preparado para GitHub Actions y la compilación de Vercel; ejecución remota pendiente de una publicación autorizada.

## Arquitectura

```text
src/
  components/           # Controles, catálogo, detalle, rutinas y respaldos
  data/exercises.ts     # Catálogo local tipado
  types/                # Exercise, filtros, Routine y prescripción
  state/                # Operaciones y validación de favoritos/rutinas
  services/             # Almacenamiento protegido y formato de respaldo
  styles/main.css       # Paleta, componentes y diseño adaptable
  filter-exercises.ts   # Filtrado puro, sin dependencias del DOM
  main.ts               # Composición, navegación y eventos
public/                 # Icono e ilustraciones SVG locales
tests/                  # Runner nativo de Node y módulos TypeScript
```

La interfaz se construye con funciones que crean nodos DOM y reciben callbacks. El estado de rutinas se modifica mediante operaciones explícitas; sus consultas devuelven copias. Los datos del usuario se insertan con `textContent`. El almacenamiento se lee como datos desconocidos y se valida antes de utilizarlo.

La navegación usa `#catalog`, `#favorites` y `#routines`, de modo que no necesita reglas de reescritura en el servidor. Los datos se guardan bajo claves versionadas de localStorage.

## Diseño y accesibilidad

El mapa muscular interactivo incorpora vistas frontal y posterior, selección por regiones y casillas equivalentes con teclado. Comparte el filtro de los siete grupos del catálogo. Consulta el [informe del mapa y la revisión de accesibilidad](docs/redesign/MAPA-ACCESIBILIDAD.md) para ver las pruebas, capturas y limitaciones del esquema.


El rediseño premium conserva el acento lima sobre una base grafito, con navegación lateral en escritorio e inferior en móvil, categorías visuales, selección múltiple y vistas de cuadrícula y lista. Consulta el [benchmark](docs/redesign/BENCHMARK.md) y el [informe visual con capturas de antes y después](docs/redesign/RESULTADOS.md).


Paleta de grafito `#0C0E12`, superficies `#161A20` y lima `#BDFB45`, centralizada en tokens CSS. Tipografías DM Sans y Manrope mediante Google Fonts, con alternativa de sistema. Iconos Lucide y 20 ilustraciones anatómicas originales: una por ejercicio, en grises con músculos destacados en rojo. Se muestran completas sobre fondo blanco, en tarjetas y detalle; las planchas presentan dos ángulos de una postura estática. Los SVG genéricos anteriores se conservan como archivos históricos, pero ya no se usan en el catálogo. Consulta los [archivos y prompts de la colección](docs/ILUSTRACIONES-ANATOMICAS.md).

La interfaz incorpora etiquetas, foco visible, controles con nombres accesibles, estados anunciados y respeto a `prefers-reduced-motion`. El buscador ofrece Ctrl+K o Comando+K y la pestaña identifica la vista activa. El diálogo nativo bloquea la interacción con el fondo, se cierra con Escape y devuelve el foco al disparador. Se han revisado tamaños móviles y escritorio, pero **no se ha realizado una auditoría WCAG completa ni con lector de pantalla**.

Las ilustraciones tienen variantes WebP responsive para reducir las descargas; los PNG originales se conservan para el PDF y como alternativa de formato. Consulta la [etapa de optimización de recursos](docs/redesign/RECURSOS.md), publicada y verificada.

## Persistencia y límites

Los favoritos y rutinas pertenecen al navegador y al origen: no se sincronizan entre dispositivos, pestañas o dominios. Un respaldo JSON permite trasladarlos manualmente. La importación conserva los datos existentes y omite rutinas idénticas; admite hasta 1 MB y 100 rutinas por archivo.

Los formularios separan valores guardados y borradores. Guardar persiste nombres y prescripciones; reordenar, duplicar o exportar no guarda automáticamente esos borradores. El historial para deshacer una eliminación se mantiene solo hasta recargar o cerrar la página.

Si localStorage falla, la sesión continúa en memoria y muestra un aviso. En una importación las colecciones se escriben por separado; puede guardarse una y fallar la otra. El mensaje distingue ese resultado de un guardado completo.

## Pruebas y despliegue

Los 128 casos automatizados comprueban catálogo, filtros, persistencia simulada, datos dañados, límites, orden, copias, recuperación y respaldos. Las pruebas no alteran el almacenamiento real del navegador. La suite E2E añade cincuenta y tres flujos de interfaz ejecutados en Chromium de escritorio y WebKit móvil emulado (106 ejecuciones). Comprueba mapa, foco, favoritos, rutinas, PDF, asistente, respaldos y sesiones. Consulta [ejecución, cobertura y límites](docs/quality/E2E.md). Las pruebas físicas omitidas no se consideran sustituidas por la emulación.

La configuración de GitHub Actions usa Node 22, ejecuta `npm ci`, `npm test` e instala los navegadores para `npm run test:e2e`, que incluye la compilación. Guarda informe y trazas cuando falla. La ampliación E2E pasó en la [ejecución remota #10](https://github.com/lizctrl/FitFinder/actions/runs/48394878873). El control `npm run check:resources` verifica los [presupuestos de recursos](docs/quality/RENDIMIENTO.md) después de compilar; se publicó en `1bc1e4d`, con el ejecutor fijado en `b275ae6` y [CI #12 aprobado](https://github.com/lizctrl/FitFinder/actions/runs/48396753132). `npm run test:performance` añade seis cargas en Chromium con [mediciones y límites de laboratorio](docs/quality/CARGA-LAB.md), publicadas en `16cc2bd` y aprobadas en CI #13. La [agenda mensual](docs/AGENDA-MENSUAL.md) con fechas opcionales por grupo y fecha en el PDF se publicó en `588a056`, con CI #14 aprobado. La conexión de [Mi espacio con las fechas reales de la agenda](docs/PLANIFICACION-SEMANAL.md) está publicada en `b94493f`, con CI #15 aprobado. El [historial por ejercicio](docs/HISTORIAL-EJERCICIOS.md) está publicado en `4f4c4e8`, con CI #16 aprobado. La [corrección de registros y deshacer](docs/CORRECCION-REGISTROS.md) se publicó en `0b2bf72`, con CI #17 y Vercel verificados. [FitFinder Progress](docs/FITFINDER-PROGRESS.md) está publicado en `b7b857e`, con CI #18 aprobado y Vercel Production Ready/Current comprobado. [Registro con contexto](docs/REGISTRO-CONTEXTO.md) está publicado en `687e7da`, CI #19 y Vercel verificados, con seis comprobaciones de producción aprobadas. [Body Intelligence](docs/BODY-INTELLIGENCE.md) se publicó en `baa1e76`, con CI #20, Vercel y diez flujos de producción verificados. [Signature Experience](docs/SIGNATURE-EXPERIENCE.md) se publicó en `f5b0451`, con CI #21, Vercel y veinte pruebas de producción aprobadas. [Respaldo integral](docs/RESPALDO-INTEGRAL.md) se publicó en `442b9bd`: CI #22, Vercel y doce pruebas de producción aprobadas. [Live Workout](docs/LIVE-WORKOUT.md) queda validado localmente: sesiones activas, series individuales, unidades, relojes persistentes, recuperación y resumen integrado con el historial y la analítica. Publicado junto con las siguientes etapas en `08e8bdf`. [Offline Ready](docs/OFFLINE-READY.md) añade preparación opcional de las pantallas e ilustraciones para recargar sin red, reparación de descargas y actualización protegida durante sesiones; publicado en la misma entrega. [Corrección por serie](docs/CORRECCION-POR-SERIE.md) completa el historial detallado con edición individual, kg/lb, esfuerzo/notas, cancelar/deshacer, protección ante cambios de otra pestaña y respaldo de cambios en memoria; publicada y verificada con 44/44 pruebas de producción entre las tres etapas. [Acta](docs/releases/2026-12-10-production.json). [Repetir un entrenamiento](docs/REPETIR-ENTRENAMIENTO.md) está publicado en `04a27f9`: CI #24, Vercel y 22 pruebas de producción aprobadas. [Diario de entrenamientos](docs/DIARIO-ENTRENAMIENTOS.md) está publicado en `1a8bb9d`: CI #25, Vercel y 14 pruebas de producción aprobadas. [Corregir datos de sesión](docs/DATOS-DE-SESION.md) está publicado en `89c9e38`: CI #26, Vercel y 18 pruebas de producción aprobadas. [Comparar sesiones](docs/COMPARAR-SESIONES.md) queda listo localmente: dos entrenamientos, diferencias de totales y ejercicios, actualización tras corregir/deshacer y uso offline; 146 pruebas y 138 E2E aprobadas. Publicación pendiente. Vercel está configurado para instalar, probar y compilar, con salida `dist`. El modo local no necesita variables de entorno. La pasarela opcional requiere la configuración descrita en docs/IA-CONFIGURACION.md.

**Publicado en Vercel:** [fit-finder-coral.vercel.app](https://fit-finder-coral.vercel.app/). Se verificaron catálogo, búsqueda, detalle, favoritos, creación de rutinas y persistencia tras recargar. Consulta la [guía de publicación](docs/PUBLICACION.md).

## Documentación

- [Presentación del proyecto y demostración de 90 segundos](docs/PORTAFOLIO.md).
- [Índice de etapas y entregas](docs/ETAPAS.md) y [revisión de producción local](docs/ETAPA-11.md).
- [Explicaciones iniciales de arquitectura, modelos y flujos](docs/DESARROLLO.md).
- [Borradores y legibilidad](docs/ETAPA-6.md), [orden](docs/ETAPA-7.md), [respaldos](docs/ETAPA-8.md), [duplicación](docs/ETAPA-9.md) y [recuperación](docs/ETAPA-10.md).

Consulta la [revisión de teclado, estructura y contraste](docs/ETAPA-12.md) para los cambios y límites de la revisión de accesibilidad.

## Presentación del enlace

Publicados y verificados: metadatos Open Graph, imagen de portada de 1200 × 630, URL canónica, robots y sitemap. La presentación concreta de la tarjeta en cada red social no se ha comprobado. Consulta [la implementación](docs/ETAPA-13.md) y [la verificación pública](docs/ETAPA-14.md).
