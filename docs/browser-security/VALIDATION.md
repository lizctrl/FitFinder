# MR-S1 · Validación de cabeceras del navegador

11 de diciembre de 2026. [Política, fuentes y límites](../BROWSER-SECURITY.md). Configuración preparada localmente, sin publicación.

## Resultados

| Comprobación | Resultado |
| --- | --- |
| Unitarias | 239/239 |
| Regresión completa con la política activa | 318/318, Chromium escritorio y WebKit móvil emulado; 2,7 min, sin reintentos |
| Casos nuevos de cabeceras/bloqueos/offline | 6/6, incluidos en la regresión |
| Rendimiento | 6/6 |
| TypeScript, Vite, paquete offline | Correctos |
| JS inicial gzip | 49.958 / 50.000 bytes |
| CSS inicial gzip | 21.467 / 22.000 bytes |
| Paquete offline | 106 recursos, 2.582.178 bytes, versión `3a88d28898b3561a` |
| Paquete de revisión humana | Vigente; las 140 áreas profesionales permanecen pendientes |

LCP mediano: 108 ms escritorio y 72 ms móvil emulado, CLS 0 en las seis muestras. Laboratorio en localhost; sin equivalencia con redes o teléfonos físicos de usuarios. No cambian los bytes del bundle inicial: la política se entrega por cabeceras.

## Evidencia funcional y de bloqueo

- Las pruebas leen la cabecera CSP de una respuesta HTTP real y la comparan con `vercel.json`; el preview toma las mismas cabeceras de ese archivo.
- Un script inline sintético no ejecuta su marcador y produce una infracción CSP de script. Una conexión a un dominio `.invalid` produce bloqueo `connect-src`; no se utilizan datos personales ni un proveedor externo real.
- Un anfitrión de prueba intenta cargar la app en un iframe del mismo origen. Tras el evento de carga del marco se comprueba que `#app` no se ha renderizado.
- Después de preparar offline se desconecta la red y se recarga. La respuesta almacenada conserva CSP y el recorrido de Mi espacio, catálogo, ficha y rutinas no genera infracciones CSP. El collector solo existe en el contexto aislado de la prueba, no en el producto.
- La regresión general se ejecuta bajo esas cabeceras y conserva los flujos existentes, incluidos descarga de PDF, respaldos, Live, corrección, recuperación, gráficos y offline.
- El test del generador offline confirma que un cambio de cabeceras cambia la versión, aunque los archivos sean iguales. Las versiones anteriores requieren recibir y aplicar la actualización explícita; no se modifican retroactivamente.

La primera comprobación offline intentó leer cabeceras al cambiar solo el hash, que no genera una respuesta de navegación. Se corrigió para hacer una recarga real sin red, conservando la comprobación de cabecera de la respuesta almacenada. No se relajó la política para hacer pasar ese test.

[Cabeceras HTTP capturadas del preview local](headers-local.txt). Esa evidencia no es una lectura del dominio de producción ni acredita la combinación final de cabeceras del CDN y las funciones de Vercel.

## Revisión visual y capturas reales

Navegador integrado en origen local aislado `http://127.0.0.1:5215`, con la política activa. Se abrió la ficha de Plancha, se comprobó el cierre con Escape y se preparó la descarga estática. Se revisó el panel offline en escritorio y a 320 × 760 px; se restauró el tamaño al terminar. La descarga informó 106 archivos y la versión nueva.

No se crearon sesiones personales ni se visitó la copia de la prueba guiada pendiente. Las capturas muestran compatibilidad visual; los bloqueos de seguridad se prueban mediante cabeceras y recorridos, no por la apariencia de la pantalla.

![Ficha con la política activa](detail-desktop.jpg)

![Descarga offline con la versión nueva](offline-desktop.jpg)

![Panel offline a 320 px](offline-mobile.jpg)

## Archivos modificados

- `vercel.json`: cabeceras generales; controles de workers conservados.
- `vite.config.mjs`: usa las mismas cabeceras en preview para pruebas e inspección local.
- `scripts/build-offline.mjs`, `tests/offline.test.mjs`: huella de cabeceras en la versión offline y comprobación de actualización.
- `tests/security-headers.test.mjs`, `e2e/security-headers.spec.ts`: política compartida, bloqueos reales, marco y recarga offline.
- `docs/MASTER-ROADMAP.md`, `MARKET-READINESS.md`, `SECURITY-PRIVACY.md`, `BROWSER-SECURITY.md` y esta carpeta: diagnóstico, alcance y evidencia.

## Límites y pendientes

Sin cambios de esquemas, catálogo, rutinas, historial o respaldos. Sin migraciones, servicios de reportes, telemetría, dependencias nuevas, llamadas de IA real, push o publicación. La excepción de estilos inline sigue siendo deuda técnica; no existe excepción equivalente para JavaScript. El soporte de Permissions-Policy depende del navegador; no se hicieron pruebas físicas nuevas ni VoiceOver. La prueba guiada sigue pendiente por petición de la usuaria, sin métricas humanas inventadas.

S6 queda mitigado localmente. Las cabeceras efectivas en producción, su interacción con CDN/funciones y la transición desde una descarga publicada anterior deben verificarse cuando se autorice un despliegue. No equivale a auditoría de seguridad completa, protección frente a cualquier XSS ni certificación legal/comercial.
