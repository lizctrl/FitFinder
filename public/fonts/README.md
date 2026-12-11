# Tipografías locales de FitFinder

DM Sans y Manrope, descargadas el 2026-12-11 desde la distribución oficial de Google Fonts. Binarios WOFF2 sin modificar. `sources.json` registra URL, familia, subconjunto, tamaño y SHA-256 de cada archivo; los nombres incluyen una huella para evitar reutilizar una versión antigua.

- DM Sans: normal, pesos variables 400–700, latin y latin-ext.
- Manrope: normal, pesos variables 400–800, latin, latin-ext, cirílico/cirílico extendido, griego y vietnamita.
- Se conservan los rangos Unicode recibidos del CSS oficial; el navegador solicita solo los subconjuntos necesarios.
- Licencias y copyright completos en `dmsans-OFL.txt` y `manrope-OFL.txt`. Mantenerlos al redistribuir. Referencias oficiales: [DM Sans](https://github.com/google/fonts/tree/main/ofl/dmsans) y [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope).

No se solicitan fuentes externas al ejecutar o compilar FitFinder. El build comprueba firmas WOFF2, hashes, tamaños, licencias y presupuesto. No editar los binarios en sitio: una actualización debe conservar procedencia, licencia, metadata y CSS, generar nombres nuevos y volver a validar visualmente y offline. No se añadieron dependencias npm.
