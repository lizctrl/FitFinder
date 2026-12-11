# MR-S3 — Tipografía local, privacidad y continuidad visual

Fecha: 2026-12-11. Implementación y validación locales, sin publicar.

## Problema seleccionado

La auditoría de seguridad/privacidad señalaba el CSS remoto de Google Fonts como dependencia automática de un tercero. Además, la descarga offline no incluía esas fuentes: la identidad tipográfica dependía de la conexión o del caché HTTP del navegador. Esta etapa reduce una dependencia de toda la experiencia sin añadir otra funcionalidad aislada ni alterar datos.

## Cambio

Se mantienen DM Sans para texto y Manrope para títulos, en WOFF2 variable, con los pesos intermedios utilizados por el diseño y los subconjuntos Unicode de su distribución oficial. Ocho archivos locales suman 129.436 bytes. `font-display: swap` mantiene visible el texto y el fallback de sistema sigue disponible si el archivo no carga. No se cambió el contenido, la paleta, la prescripción ni los esquemas de almacenamiento.

El build valida firmas, SHA-256, tamaños, licencias y un presupuesto de colección de 150 KB. Los nombres incluyen hash. No descarga fuentes durante compilación. Fuentes, procedencia y licencias entran en la lista offline con integridad y versión; se conservan la activación opcional, las guardas de sesión activa y los límites existentes de actualización.

La CSP preparada para Vercel y usada en preview restringe ahora `font-src` al propio origen y elimina Google del origen de estilos. Se conserva el permiso de estilos inline existente para la app. La cabecera efectiva de producción solo podrá verificarse tras una publicación autorizada.

## Rendimiento y presentación

La primera medición con las fuentes superó 1 MB en móvil. Se corrigieron tamaños declarados de ilustraciones contenidas: la portada móvil pinta el dibujo a un máximo aproximado de 300 px CSS y las tarjetas a 320 px. Ahora el navegador elige una variante acorde al dibujo, sin cambiar los originales ni reducir el tamaño visible. Las seis mediciones finales aprobaron con 660.305 bytes móviles y 580.021 bytes de escritorio; son resultados de laboratorio, no una promesa sobre redes o equipos reales.

Se mantienen los límites de JS inicial 50 KB gzip, CSS 22 KB gzip y descarga inicial 1 MB. El CSS queda muy próximo al límite y debe vigilarse antes de añadir estilos globales. No se ampliaron presupuestos anteriores.

## Licencias y procedencia

Distribución oficial y condiciones: [DM Sans](https://github.com/google/fonts/blob/main/ofl/dmsans/OFL.txt) y [Manrope](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt), SIL Open Font License 1.1. Se conservan binarios sin modificar, copyright y textos completos en `public/fonts/`; metadata por archivo en `sources.json`. No se atribuye respaldo o certificación del producto a sus autores.

## Aceptación y límites

- Fuentes reales cargadas con pesos intermedios y acentos, sin solicitudes externas en la navegación de referencia.
- Nueva apertura sin conexión usa los WOFF2 desde Service Worker; caché incluye ocho binarios y licencias.
- Si falla la carga de fuentes, la primera sesión sigue siendo legible y se puede guardar usando fallback.
- Datos de rutinas, favoritos e historial permanecen sin modificaciones al consultar o descargar recursos.
- No sustituye revisión de privacidad integral, auditoría de accesibilidad, validación física o revisión fitness profesional.
- Prueba guiada con la usuaria pendiente. Sin VoiceOver, publicación, contratación ni nueva dependencia npm.

[Resultados, archivos y capturas](local-fonts/VALIDATION.md).
