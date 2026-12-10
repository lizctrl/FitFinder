# FitFinder Design System 2.0

Dirección: **Intelligent Fitness**, con energía Athletic Performance y ritmo editorial Premium Wellness. Conserva grafito/lima, Manrope/DM Sans, anatomía propia y el wordmark FitFinder. El objetivo es que buscar, organizar y registrar se sientan parte del mismo producto.

## Fundamentos

`src/styles/tokens.css` es la fuente de colores semánticos, tipografía, espaciados, radios, duración y dimensiones globales. `premium.css` define primitivas y composiciones compartidas; `progress.css` y `body.css` conservan estilos propios de visualización. `main.css` mantiene la base histórica de componentes; no se afirma haber eliminado toda su cascada.

| Familia | Decisión |
| --- | --- |
| Marca | Monograma FF original en lima, coherente con la marca FF lateral; wordmark conservado |
| Fondo/superficies | `--color-bg`, sidebar, surface, field y raised; superficies abiertas por defecto |
| Acción | Lima `#bdfb45`; oscuro sobre lima para CTA; contornos y texto para secundarias |
| Información | Texto `#f5f7fa`, secundario `#a5adbb`, warning existente; sin semánticas fisiológicas nuevas |
| Datos | `--color-data-0..4` compartidos entre atlas/calendario; cian para período comparado y grid discreto |
| Imágenes | Papel claro `--color-illustration` y tinta propia; se conservan ejercicios completos y variantes WebP |
| Tipografía | `--type-display`, title, section, number, body, caption; números tabulares para registro y estadísticas |
| Espaciado | Escala 4/8/12/16/20/24/32/40/48 y `--space-section` responsive |
| Forma | Radios 8/12/20 px; sombra reservada al diálogo modal |
| Controles | Primitiva de 48 px; números del registro 52 px y 20 px de fuente; fuente de campos ≥16 px en móvil |
| Movimiento | 150/220 ms; feedback funcional, sin animaciones de datos inventadas; respeta movimiento reducido |

## Componentes y estados

- **Botones:** una acción primaria por contexto, secundarias discretas, foco visible, deshabilitados reconocibles. El registro conserva confirmación explícita, cancelación y deshacer.
- **Inputs y selects:** mismo fondo, borde y altura; apariencia del select controlada para evitar que WebKit lo reduzca a 23 px. Flecha consistente y teclado nativo. `inputMode` decimal/numeric en los campos de registro.
- **Chips/segmentos:** categorías para explorar; modos del atlas como pestañas visuales con botones `aria-pressed`; períodos y orientación con menor peso. No se altera su semántica accesible.
- **Tarjetas:** las ilustraciones siguen en superficies claras; las métricas y gráficos usan espacios abiertos/divisores. Una rutina conserva su contenedor de plan, sus grupos no acumulan otra caja pesada.
- **Navegación:** cinco destinos existentes; inferior en móvil y lateral en escritorio. Estado actual, nombres y rutas conservados. Agenda, registro, atlas y Progress tienen accesos contextuales.
- **Diálogo/panel inferior:** diálogo nativo existente, sombra modal y foco/retorno conservados. No se incorporó un segundo sistema modal.
- **Gráficos:** unidades, leyendas, controles de exploración y tablas equivalentes intactos. Comparación distinguida por color y texto; nunca se depende solo del color.
- **Feedback y vacíos:** mensajes existentes junto a la acción y regiones de estado; los ceros no se sustituyen por datos de demostración. El contenido de QA no se carga en producción.
- **Tooltip/ayuda:** se mantiene la ayuda textual y el detalle accesible existente. No se añadieron tooltips que dependan solo del hover.

## Consolidación y responsive

Se consolidaron nueve familias de estilos históricos: categorías, summary del asistente, alternador de vistas, acceso al espacio, añadir a rutina, bordes de controles, papel de ilustraciones, pintura heredada del atlas y estilos globales que residían en Progress. La escala de datos y el select son primitivas compartidas; las imágenes de la paleta y del asistente ocupan una sola celda de grid mediante su `picture`.

Biblioteca: una columna hasta 480 px, dos en tablet, tres en escritorio y cuatro en pantallas amplias. Los `sizes` de las imágenes se adaptan a esa composición. Los layouts de tablet/escritorio conservan paneles y espacio de lectura; el ancho máximo evita estirar el contenido en 1920 px.

Se verificaron 320/360/390/430/768/1024/1440/1920 px en ambos motores. Los controles principales conservan blancos táctiles amplios; el footer de confirmación del registro no flota sobre inputs ni sobre la navegación inferior.

## Contraste, recursos e identidad

Pares calculados: texto/fondo **18:1**, secundario/superficie **7,73:1**, oscuro/acento **15,68:1**, acento/soft **11,32:1**, borde/campo **3,67:1**, borde/superficie **3,50:1**. Las pruebas de contraste existentes pasan. No equivale a certificación WCAG integral.

Favicon y recurso reutilizable `public/app-icon.svg` originales. No se añadió instalación PWA ni una pantalla de carga artificial. El estilo editorial utiliza las ilustraciones propias existentes; no se incorporaron fotografías ajenas ni ejercicios de stock con técnica no verificada. Licencias y procedencia se documentan en [el benchmark](SIGNATURE-BENCHMARK.md).
